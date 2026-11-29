import axios from "axios";
import {
  getValidAccessToken,
  isAccessTokenExpired,
  isHardRefreshFailure,
  isRefreshDead,
  registerAuthHeaderSetter,
  refreshAccessTokenOnce,
  shouldAttemptRefresh,
} from "./utils/tokenRefresh";
import {
  handleSessionInvalidated,
  isSessionInvalidAuthCode,
  isSessionInvalidated,
  registerAuthRetryAbort,
} from "./utils/sessionInvalidation";
import { getAdminActiveBusinessId, getBusinessIdFromPath } from "./utils/adminTenant";
import { shouldAttachManagedBusinessHeader } from "./lib/partnerManagedContext";

import { browserHostname, resolveApiBaseUrl } from "./apiBaseUrl";
import { previewProductionBlockReason } from "./previewProductionGuard";
import {
  isCredentialSessionOpen,
  requestBlockedBySession,
  sessionAbortSignal,
} from "./utils/sessionGate";

const allowProductionOnThisPreview =
  import.meta.env.VITE_THIS_PREVIEW_USES_PRODUCTION_API === "1";

const BASE_URL = resolveApiBaseUrl({
  envApiUrl: import.meta.env.VITE_API_URL,
  mode: import.meta.env.MODE,
  hostname: browserHostname(),
  allowProductionOnThisPreview,
});

const API = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 20000,
  headers: {
    Accept: "application/json",
  },
});

// Main function to set the Authorization header
const setAuthToken = (token) => {
  if (token) {
    API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete API.defaults.headers.common["Authorization"];
  }
};

registerAuthHeaderSetter(setAuthToken);

// Set token when the module is loaded
setAuthToken(localStorage.getItem("token"));

// Auth endpoints that must not trigger a recursive refresh retry
const isRefreshEndpoint = (url = "") => {
  return String(url).endsWith("/auth/refresh-token");
};

const isLoginOrRegisterEndpoint = (url = "") => {
  return [
    "/auth/login",
    "/auth/register",
    "/auth/staff-login",
    "/auth/logout",
  ].some((endpoint) => String(url).endsWith(endpoint));
};

// Variables for tracking token refresh and registering callbacks
let isRefreshing = false;
let refreshSubscribers = [];

function onRefreshed(token) {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
}

function addRefreshSubscriber(callback) {
  refreshSubscribers.push(callback);
}

function cancelPendingAuthRetries() {
  onRefreshed(null);
  refreshSubscribers = [];
  isRefreshing = false;
}

registerAuthRetryAbort(cancelPendingAuthRetries);

function rejectWithApiMessage(response, { silent = false } = {}) {
  const contentType = response.headers["content-type"] || "";
  let message;

  if (!contentType.includes("application/json")) {
    message =
      typeof response.data === "string"
        ? response.data
        : JSON.stringify(response.data);
  } else {
    message =
      response.data?.error ||
      response.data?.message ||
      (typeof response.data === "string"
        ? response.data
        : JSON.stringify(response.data));
  }

  const isExpectedRefreshMiss =
    response.status === 401 &&
    (response.data?.code === "NO_REFRESH_TOKEN" ||
      response.data?.message === "No refresh token" ||
      message === "No refresh token" ||
      message === "NO_REFRESH_TOKEN");

  if (!silent && !isExpectedRefreshMiss) {
    console.error(`API Error ${response.status}:`, message);
  }
  const err = new Error(message);
  err.code = response.data?.code;
  err.status = response.status;
  err.fields = response.data?.fields;
  err.response = response;
  return Promise.reject(err);
}

// Request interceptor
API.interceptors.request.use(
  (config) => {
    if (requestBlockedBySession(config.url)) {
      const err = new Error("SESSION_CLOSED");
      err.code = "SESSION_CLOSED";
      return Promise.reject(err);
    }

    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    } else {
      delete config.headers["Authorization"];
    }

    // Scope tenant by active business route. Backend applies this for admins
    // (and ignores it for users who don't own the business).
    const tenantBusinessId =
      getAdminActiveBusinessId() || getBusinessIdFromPath() || null;
    if (tenantBusinessId) {
      config.headers["X-Business-Id"] = tenantBusinessId;
    } else {
      delete config.headers["X-Business-Id"];
    }

    try {
      const managedBusinessId = allowProductionOnThisPreview
        ? ""
        : localStorage.getItem("managedBusinessId");
      const pagePath =
        typeof window !== "undefined" ? String(window.location?.pathname || "") : "";
      if (
        managedBusinessId &&
        shouldAttachManagedBusinessHeader({
          pagePath,
          requestUrl: config.url,
        })
      ) {
        config.headers["X-Managed-Business-Id"] = managedBusinessId;
      } else {
        delete config.headers["X-Managed-Business-Id"];
      }
    } catch {
      delete config.headers["X-Managed-Business-Id"];
    }

    if (allowProductionOnThisPreview) {
      delete config.headers["X-Managed-Business-Id"];
      const block = previewProductionBlockReason({
        method: config.method,
        url: config.url,
        headers: config.headers,
        token,
      });
      if (block) {
        const err = new Error(
          "This preview is limited to the signed-in test business and cannot send, automate, launch campaigns, or take payment."
        );
        err.code = block;
        return Promise.reject(err);
      }
    }

    // FormData must not be forced to JSON
    if (config.data && !(config.data instanceof FormData)) {
      config.headers["Content-Type"] = "application/json";
    } else {
      delete config.headers["Content-Type"];
    }

    if (!config.signal) config.signal = sessionAbortSignal();

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
API.interceptors.response.use(
  (response) => response,

  async (error) => {
    const { response, config } = error;

    if (!response) {
      if (
        error?.code === "SESSION_CLOSED" ||
        error?.code === "ERR_CANCELED" ||
        error?.name === "CanceledError"
      ) {
        return Promise.reject(error);
      }
      const message = String(error?.message || "");
      const timedOut =
        error?.code === "ECONNABORTED" ||
        error?.code === "ETIMEDOUT" ||
        /timeout of \d+ms/i.test(message);
      console.error(timedOut ? "Network timeout:" : "Network error:", error);
      const err = new Error(timedOut ? "Network timeout" : "Network error");
      err.code = timedOut ? "NETWORK_TIMEOUT" : error?.code || "NETWORK_ERROR";
      err.isTimeout = timedOut;
      err.cause = error;
      return Promise.reject(err);
    }

    const authErrorCode = response.data?.code;

    // Irrevocable session invalidation — atomic logout, never refresh/retry.
    if (
      response.status === 401 &&
      isSessionInvalidAuthCode(authErrorCode)
    ) {
      handleSessionInvalidated({ code: authErrorCode });
      return rejectWithApiMessage(response);
    }

    if (response.status === 401 && isRefreshEndpoint(config?.url)) {
      return rejectWithApiMessage(response, { silent: true });
    }

    // Handle unauthorized ג€” refresh cookie then retry (including /auth/me)
    const shouldTryRefresh =
      response.status === 401 ||
      (response.status === 403 && authErrorCode === "TOKEN_EXPIRED");

    if (
      shouldTryRefresh &&
      config &&
      !isRefreshEndpoint(config.url) &&
      !isLoginOrRegisterEndpoint(config.url) &&
      !config._retry &&
      !isRefreshDead() &&
      !isSessionInvalidated() &&
      isCredentialSessionOpen() &&
      shouldAttemptRefresh()
    ) {
      config._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          addRefreshSubscriber((token) => {
            if (!token) return reject(new Error("Failed to refresh token"));
            if (isSessionInvalidated()) {
              return reject(new Error("SESSION_REVOKED"));
            }
            config.headers["Authorization"] = `Bearer ${token}`;
            resolve(API(config));
          });
        });
      }

      isRefreshing = true;

      try {
        const newToken = await refreshAccessTokenOnce();

        if (newToken && !isSessionInvalidated()) {
          config.headers["Authorization"] = `Bearer ${newToken}`;
          onRefreshed(newToken);
          return API(config);
        }

        throw new Error("No new token");
      } catch (err) {
        onRefreshed(null);

        // Never re-send a non-expired but revoked/mismatched access token.
        if (
          isHardRefreshFailure(err) ||
          isSessionInvalidAuthCode(err?.code) ||
          isSessionInvalidated()
        ) {
          if (isSessionInvalidAuthCode(err?.code)) {
            handleSessionInvalidated({ code: err.code });
          }
          return Promise.reject(err);
        }

        const existing = localStorage.getItem("token");
        if (existing && !isAccessTokenExpired(existing) && !isSessionInvalidated()) {
          config.headers["Authorization"] = `Bearer ${existing}`;
          return API(config);
        }

        if (!isHardRefreshFailure(err)) {
          console.warn("Error refreshing token:", err?.message || err);
        }

        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return rejectWithApiMessage(response);
  }
);

export { setAuthToken, getValidAccessToken };
export default API;
