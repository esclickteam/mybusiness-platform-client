import axios from "axios";
import jwtDecode from "jwt-decode";
import { browserHostname, resolveApiBaseUrl } from "../apiBaseUrl";
import { hasSessionHint } from "./sessionHint";
import { isCredentialSessionOpen } from "./sessionGate";

const BASE_URL = resolveApiBaseUrl({
  envApiUrl: import.meta.env.VITE_API_URL,
  mode: import.meta.env.MODE,
  hostname: browserHostname(),
});

const REFRESH_DEAD_KEY = "bizuply:refreshDead";

let ongoingRefresh = null;
let lastRefreshUser = null;
let authHeaderSetter = null;
/** Bumped to discard in-flight refresh results after session invalidation. */
let refreshGeneration = 0;

/**
 * Lets api.js register setAuthToken without a circular import.
 */
export function registerAuthHeaderSetter(setter) {
  authHeaderSetter = setter;
}

function applyAccessToken(accessToken) {
  if (!accessToken) return;
  localStorage.setItem("token", accessToken);
  clearRefreshDead();
  if (typeof authHeaderSetter === "function") {
    authHeaderSetter(accessToken);
  }
}

export function isAccessTokenExpired(token, { skewMs = 0 } = {}) {
  if (!token) return true;

  try {
    const { exp } = jwtDecode(token);
    return Date.now() >= exp * 1000 - skewMs;
  } catch {
    return true;
  }
}

/**
 * Network, timeout, and temporary server failures must not log the user out.
 * Only a definitive auth rejection (missing/revoked refresh cookie) is hard.
 */
export function isTransientRefreshFailure(err) {
  if (!err || isHardRefreshFailure(err)) return false;
  const status = Number(err.status || err.response?.status || 0);
  const code = String(err.code || err.response?.data?.code || "");
  if (
    code === "REFRESH_UNAVAILABLE" ||
    code === "NETWORK_ERROR" ||
    code === "NETWORK_TIMEOUT" ||
    code === "ECONNABORTED" ||
    code === "ETIMEDOUT" ||
    code === "ERR_NETWORK"
  ) {
    return true;
  }
  if (status === 408 || status === 429 || status >= 500) return true;
  if (!err.response && !status) {
    return /network|timeout|failed to fetch|econn|unavailable/i.test(
      String(err.message || "")
    );
  }
  return false;
}

export function isHardRefreshFailure(err) {
  const code = err?.code || err?.response?.data?.code;
  const message = err?.message || err?.response?.data?.message || "";

  if (
    code === "NO_REFRESH_TOKEN" ||
    code === "REFRESH_TOKEN_NOT_FOUND" ||
    code === "REFRESH_TOKEN_INVALID" ||
    code === "SESSION_REVOKED" ||
    code === "AUTH_VERSION_MISMATCH"
  ) {
    return true;
  }
  if (message === "NO_REFRESH_TOKEN" || message === "REFRESH_REVOKED") return true;
  if (message === "No refresh token") return true;
  if (message === "SESSION_REVOKED" || message === "AUTH_VERSION_MISMATCH") {
    return true;
  }
  return false;
}

/**
 * Abort any in-flight refresh and prevent applying a late success.
 * Used by atomic session-invalid logout.
 */
export function abortAuthRefreshPipeline() {
  refreshGeneration += 1;
  ongoingRefresh = null;
  clearAccessToken();
}

/** True when a prior refresh already proved there is no usable session cookie. */
export function isRefreshDead() {
  try {
    return sessionStorage.getItem(REFRESH_DEAD_KEY) === "1";
  } catch {
    return false;
  }
}

export function markRefreshDead() {
  try {
    sessionStorage.setItem(REFRESH_DEAD_KEY, "1");
  } catch {
    // ignore
  }
}

export function clearRefreshDead() {
  try {
    sessionStorage.removeItem(REFRESH_DEAD_KEY);
  } catch {
    // ignore
  }
}

/**
 * Stripe Checkout return flags on the manage/plugins URL.
 * Safe recovery signal: only attempt cookie refresh when these are present.
 */
export function isBillingReturnSearch(
  search = typeof window !== "undefined" ? window.location.search : ""
) {
  try {
    const params = new URLSearchParams(search || "");
    const portal = params.get("portalBilling");
    const plugin = params.get("pluginBilling");
    return (
      portal === "success" ||
      portal === "cancel" ||
      plugin === "success" ||
      plugin === "cancel"
    );
  } catch {
    return false;
  }
}

/**
 * Only call /auth/refresh-token when something suggests a session may exist.
 * Anonymous first visits must not hit the endpoint (browser logs every 401 in red).
 */
export function shouldAttemptRefresh() {
  if (isRefreshDead()) return false;
  // Lazy import avoided — session gate is checked by api.js via isSessionInvalidated().
  // Keep this function free of a circular dependency on sessionInvalidation.
  if (localStorage.getItem("impersonatedBy")) return false;
  try {
    const token = localStorage.getItem("token") || "";
    if (token) {
      const payload = JSON.parse(atob(token.split(".")[1] || ""));
      if (payload?.isGuidedDemo || payload?.guidedDemoSessionId) return false;
    }
  } catch {
    /* ignore */
  }
  if (typeof sessionStorage !== "undefined" && sessionStorage.getItem("guidedDemo.active") === "1") {
    return false;
  }
  if (localStorage.getItem("token")) return true;
  if (localStorage.getItem("businessDetails")) return true;
  // HttpOnly refresh cookie is invisible. The hint is set at login and shared
  // across www/apex, so a return visit can restore the session without a
  // localStorage access token.
  if (hasSessionHint()) return true;
  // Returning from Stripe: access token may be gone/expired; try httpOnly cookie.
  if (typeof window !== "undefined" && isBillingReturnSearch(window.location.search)) {
    return true;
  }
  // Google or Microsoft just set the refresh cookie. Restore the session before
  // the login form can paint again.
  if (
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("oauth") === "success"
  ) {
    return true;
  }
  return false;
}

function throwHardRefreshError(code) {
  const e = new Error(code === "NO_REFRESH_TOKEN" ? "NO_REFRESH_TOKEN" : "REFRESH_REVOKED");
  e.code = code;
  throw e;
}

/**
 * Single-flight refresh via httpOnly cookie.
 * Safe to call from Axios interceptor and AuthContext.
 */
export async function refreshAccessTokenOnce() {
  if (!isCredentialSessionOpen()) {
    throwHardRefreshError("NO_REFRESH_TOKEN");
  }

  const isImpersonating = Boolean(localStorage.getItem("impersonatedBy"));

  if (isImpersonating) {
    throw new Error("Refresh disabled during impersonation");
  }

  if (isRefreshDead()) {
    throwHardRefreshError("NO_REFRESH_TOKEN");
  }

  if (!ongoingRefresh) {
    const generation = refreshGeneration;

    ongoingRefresh = axios
      .post(`${BASE_URL}/auth/refresh-token`, null, {
        withCredentials: true,
      })
      .then((res) => {
        if (generation !== refreshGeneration) {
          throwHardRefreshError("SESSION_REVOKED");
        }

        const { accessToken } = res.data || {};

        if (!accessToken) {
          throw new Error("No new token");
        }

        applyAccessToken(accessToken);
        lastRefreshUser = res.data?.user || null;
        return { accessToken, user: lastRefreshUser };
      })
      .catch((err) => {
        if (generation !== refreshGeneration) {
          throwHardRefreshError("SESSION_REVOKED");
        }

        const status = err.response?.status;
        const code = err.response?.data?.code;
        const message = err.response?.data?.message;

        if (
          status === 401 &&
          (code === "NO_REFRESH_TOKEN" || message === "No refresh token")
        ) {
          markRefreshDead();
          clearAccessToken();
          try {
            localStorage.removeItem("businessDetails");
          } catch {
            /* ignore */
          }
          throwHardRefreshError("NO_REFRESH_TOKEN");
        }

        if (
          status === 401 &&
          (code === "REFRESH_TOKEN_NOT_FOUND" ||
            code === "REFRESH_TOKEN_INVALID" ||
            code === "SESSION_REVOKED" ||
            code === "AUTH_VERSION_MISMATCH")
        ) {
          markRefreshDead();
          clearAccessToken();
          try {
            localStorage.removeItem("businessDetails");
          } catch {
            /* ignore */
          }
          throwHardRefreshError(code || "REFRESH_TOKEN_INVALID");
        }

        throw err;
      })
      .finally(() => {
        if (generation === refreshGeneration) {
          ongoingRefresh = null;
        }
      });
  }

  const result = await ongoingRefresh;
  return result?.accessToken || null;
}

/** Same single-flight refresh, including the server profile returned with the token. */
export async function refreshSessionOnce() {
  const accessToken = await refreshAccessTokenOnce();
  return { accessToken, user: lastRefreshUser };
}

/** Profile from the refresh that already finished on this page, if the access token is still the one it issued. */
export function peekCompletedRefresh() {
  const accessToken =
    typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;
  if (!accessToken || !lastRefreshUser) return null;
  return { accessToken, user: lastRefreshUser };
}

/**
 * Return a usable access token. Only hits the refresh endpoint when needed.
 * Pass `{ force: true }` to always request a new access token (e.g. socket tokenExpired).
 */
export async function getValidAccessToken(options = {}) {
  const force = Boolean(options?.force);
  const token = localStorage.getItem("token");

  // Refresh ~30s early to avoid races with in-flight requests
  if (!force && token && !isAccessTokenExpired(token, { skewMs: 30_000 })) {
    return token;
  }

  // No session signal / known-dead cookie → never hit the network (avoids red 401)
  if (!shouldAttemptRefresh()) {
    return token && !isAccessTokenExpired(token) ? token : null;
  }

  try {
    return await refreshAccessTokenOnce();
  } catch (err) {
    if (localStorage.getItem("impersonatedBy")) {
      return token || null;
    }

    // Hard failures: never hand sockets an expired token (retry storm)
    if (isHardRefreshFailure(err)) {
      return null;
    }

    // Transient failure: reuse cached token only while still valid
    if (token && !isAccessTokenExpired(token)) {
      return token;
    }

    return null;
  }
}

/**
 * Clear access token from storage. Call only from explicit logout / hard refresh miss.
 */
export function clearAccessToken() {
  localStorage.removeItem("token");
  if (typeof authHeaderSetter === "function") {
    authHeaderSetter(null);
  }
}

/**
 * Extend the current Bearer access token without relying on the refresh cookie.
 * Safe before Stripe Checkout redirects on cross-site SPA/API setups.
 */
export async function extendAccessToken() {
  const current = localStorage.getItem("token");
  if (!current) return null;

  const { data } = await axios.post(
    `${BASE_URL}/auth/extend-access`,
    null,
    {
      withCredentials: true,
      headers: { Authorization: `Bearer ${current}` },
    }
  );

  const accessToken = data?.accessToken;
  if (!accessToken) {
    throw new Error("No access token from extend-access");
  }
  applyAccessToken(accessToken);
  return accessToken;
}
