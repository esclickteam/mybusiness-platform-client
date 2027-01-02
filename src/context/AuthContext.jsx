import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import API, { setAuthToken } from "../api";
async function openSocket(...args) {
  const { default: createSocket } = await import("../socket");
  return createSocket(...args);
}
import {
  getValidAccessToken,
  refreshAccessTokenOnce,
  refreshSessionOnce,
  peekCompletedRefresh,
  isAccessTokenExpired,
  isHardRefreshFailure,
  isTransientRefreshFailure,
  shouldAttemptRefresh,
  clearRefreshDead,
  isRefreshDead,
  markRefreshDead,
  abortAuthRefreshPipeline,
} from "../utils/tokenRefresh";
import { writeSessionHint, clearSessionHint } from "../utils/sessionHint";
import { getApiErrorMessage } from "../utils/apiErrorMessage";
import { messageForLoginFailure } from "../utils/loginFailureMessage";
import {
  bindSessionInvalidationListeners,
  clearPersistedAuthState,
  isSessionInvalidated,
  resetSessionInvalidationGuard,
} from "../utils/sessionInvalidation";
import {
  beginCredentialShutdown,
  bindCredentialShutdown,
  finishCredentialShutdown,
  openCredentialSession,
} from "../utils/sessionGate";
import { clearAdminActiveBusinessId } from "../utils/adminTenant";
import { applyBizuplyWorkspaceOverlay } from "../utils/bizuplyWorkspace";
import { isGuidedDemoEntryPath, isRegisterPath } from "../lib/localePathCore.mjs";
import {
  DEMO_DROPPED_FOR_AUTH_KEY,
  discardGuidedDemoAuth,
  isGuidedDemoToken,
} from "../guidedDemo/sessionStore";
import {
  applyManagedSessionToUser,
  clearManagedBusinessContext,
  setManagedBusinessContext,
} from "../lib/partnerManagedContext";
import { decodeJwtPayload } from "../lib/decodeJwtPayload";
import {
  clearLastDashboardRoute,
  resolveBusinessDashboardPath,
} from "../utils/dashboardRoutePersistence";
import { consumePendingNotificationUrl } from "../utils/notificationNavigation";
import {
  alignRedirectBusinessId,
  consumePostLoginRedirect,
  peekPostLoginRedirect,
  rememberPostLoginRedirect,
  resolvePostLoginDestination,
  sanitizeInternalRedirect,
  clearPostLoginRedirect,
  isCompatibleRedirect,
} from "../utils/safeInternalRedirect";
import { isAllowedPluginBillingReturn } from "../utils/pluginBillingReturn";
import {
  businessNoAccessPath,
  isWhatsAppApiPortalDashboardPath,
  isWhatsAppApiPortalUser,
  isLoginPath,
  loginPathForBrowser,
  rememberLoginProduct,
  WHATSAPP_API_LOGIN_PATH,
} from "../utils/whatsappApiPortal";
import BizuplyLoader from "../components/ui/BizuplyLoader";
import { isPublicCustomerSiteHost } from "../utils/publicSiteHost";
import { isBizuplyTravelHost } from "../lib/travelHost.mjs";
import { isBizuplyWhatsAppHost } from "../lib/whatsappHost.mjs";
import { isMarketingHomePath } from "../lib/homeSessionRedirect.mjs";
import { syncLanguageOnLogin } from "../i18n/persistLanguage";
import i18n from "../i18n/i18n";
import { clearPushEnabledPreferenceCache } from "../utils/pushPreference";

function isMarketingHomeBootPath(pathname) {
  if (isMarketingHomePath(pathname)) return true;
  const path = String(pathname || "").split(/[?#]/)[0];
  return path === "/home-preview" || path.endsWith("/home-preview");
}

/* ===========================
   🧩 Normalize User
=========================== */
function normalizeUser(user) {
  if (!user) return null;

  const now = new Date();

  /* ============================
     🔐 Subscription (paid)
  ============================ */
  let computedIsValid = false;
  if (user.subscriptionStart && user.subscriptionEnd) {
    computedIsValid = new Date(user.subscriptionEnd) > now;
  }

  const isPendingActivation = user.status === "pending_activation";

  /* ============================
     ⏳ Trial
  ============================ */
  const TRIAL_DAYS = 14;

  let trialEndsAt = user.trialEndsAt ? new Date(user.trialEndsAt) : null;

  if (
    !trialEndsAt &&
    user.subscriptionPlan === "trial" &&
    user.trialStartedAt
  ) {
    const start = new Date(user.trialStartedAt);
    trialEndsAt = new Date(start);
    trialEndsAt.setDate(start.getDate() + TRIAL_DAYS);
  }

  const DAY = 1000 * 60 * 60 * 24;

  const diffMs =
    user.subscriptionPlan === "trial" && trialEndsAt
      ? trialEndsAt.getTime() - now.getTime()
      : 0;

  const trialDaysLeft = diffMs > 0 ? Math.floor(diffMs / DAY) + 1 : 0;
  const isTrialEndingToday = diffMs > 0 && diffMs < DAY;
  const isTrialActive = Boolean(trialEndsAt && trialEndsAt > now);

  /* ============================
     🎁 Early Bird (48h)
  ============================ */
  const earlyBirdExpiresAt = user.earlyBirdExpiresAt
    ? new Date(user.earlyBirdExpiresAt)
    : null;

  const isEarlyBirdActive = Boolean(
    earlyBirdExpiresAt &&
      earlyBirdExpiresAt > now &&
      user?.earlyBirdUsed !== true
  );

  const hasPaid =
    user?.paymentStatus === "paid" || user?.paymentStatus === "active";

  return applyBizuplyWorkspaceOverlay({
    ...user,

    trialEndsAt,
    trialDaysLeft,
    isTrialEndingToday,
    paymentStatus: user.paymentStatus,
    isTrialActive,
    isEarlyBirdActive,

    earlyBirdHoursLeft: isEarlyBirdActive
      ? Math.ceil(
          (earlyBirdExpiresAt.getTime() - now.getTime()) /
            (1000 * 60 * 60)
        )
      : 0,

    hasPaid,
    subscriptionCancelled: Boolean(user?.subscriptionCancelled),

    isSubscriptionValid:
      typeof user?.isSubscriptionValid === "boolean"
        ? user.isSubscriptionValid
        : computedIsValid,

    subscriptionStatus:
      user.subscriptionStatus || user.status || user.subscriptionPlan || "free",

    hasAccess: isTrialActive || hasPaid || isPendingActivation,
  });
}

/* ===========================
   🔓 Public routes
=========================== */
function isEmbedRoute(pathname) {
  return String(pathname || "").startsWith("/embed/");
}

function isPublicRoute(pathname) {
  if (isEmbedRoute(pathname)) return true;

  const publicRoutes = [
    "/",
    "/login",
    WHATSAPP_API_LOGIN_PATH,
    "/register",
    "/pricing",
    "/features",
    "/solutions",
    "/how-it-works",
    "/about",
    "/contact",
    "/privacy",
    "/privacy-policy",
    "/terms",
    "/accessibility",
    // Hidden private offers (e.g. /offer/crm) are viewable without login.
    "/offer",
    "/demo",
  ];

  return publicRoutes.some((route) => {
    if (route === "/") return pathname === "/";
    return pathname === route || pathname.startsWith(`${route}/`);
  });
}

/** Only protected product areas bounce to login when a session cannot be restored. */
function shouldSendToLogin(pathname) {
  const path = String(pathname || "");
  return (
    path.startsWith("/admin") ||
    path.startsWith("/business/") ||
    path.startsWith("/dashboard") ||
    path.startsWith("/staff") ||
    path.startsWith("/marketer") ||
    path.startsWith("/partner/dashboard")
  );
}

/** Routes where an authenticated business must stay to finish payment/signup. */
function isCheckoutContinuationPath(pathname) {
  const path = String(pathname || "");
  return (
    path === "/pricing" ||
    path.startsWith("/pricing/") ||
    path === "/checkout" ||
    path.startsWith("/checkout/") ||
    path === "/register" ||
    path.startsWith("/register/")
  );
}

/* ===========================
   🧹 Clear local auth only
=========================== */
function clearLocalAuth({ clearDashboardRoute = false } = {}) {
  clearPersistedAuthState({ clearDashboardRoute });
}

async function tryRefreshWithRetries(maxAttempts = 3) {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      return { token: await refreshAccessTokenOnce(), hard: false, transient: false };
    } catch (err) {
      if (isHardRefreshFailure(err)) {
        return { token: null, hard: true, transient: false };
      }
      if (attempt < maxAttempts - 1) {
        await new Promise((resolve) =>
          setTimeout(resolve, 1000 * (attempt + 1))
        );
        continue;
      }
      return {
        token: null,
        hard: false,
        transient: isTransientRefreshFailure(err) || !isHardRefreshFailure(err),
      };
    }
  }
  return { token: null, hard: false, transient: true };
}

/* ===========================
   🔁 Token refresh (single flight) — shared with api.js
=========================== */
export async function singleFlightRefresh() {
  return refreshAccessTokenOnce();
}

/* ===========================
   ⚙ Context
=========================== */
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [socket, setSocket] = useState(null);
  const [token, setToken] = useState(() => {
    if (typeof window !== "undefined" && isRegisterPath(window.location.pathname)) {
      discardGuidedDemoAuth();
    }
    return localStorage.getItem("token");
  });

  const [user, setUser] = useState(() => {
    try {
      if (typeof window !== "undefined" && isRegisterPath(window.location.pathname)) {
        discardGuidedDemoAuth();
      }
      const saved = localStorage.getItem("businessDetails");
      return saved ? normalizeUser(JSON.parse(saved)) : null;
    } catch {
      localStorage.removeItem("businessDetails");
      return null;
    }
  });

  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    if (user && !localStorage.getItem("impersonatedBy")) rememberLoginProduct(user);
  }, [user]);

  const loginPath = loginPathForBrowser;

  /* ===========================
     👤 Refresh user
  =========================== */
  const refreshUser = async (force = false) => {
    const loadMe = async () => {
      const { data } = await API.get(
        `/auth/me${force ? "?forceRefresh=1" : ""}`,
        {
          withCredentials: true,
        }
      );

      const normalized = applyManagedSessionToUser(normalizeUser(data));
      setUser(normalized);
      localStorage.setItem("businessDetails", JSON.stringify(normalized));
      syncLanguageOnLogin(normalized);
      return normalized;
    };

    try {
      return await loadMe();
    } catch (err) {
      // Access JWT may be expired while refresh cookie is still valid
      try {
        const newToken = await getValidAccessToken();
        if (!newToken) {
          console.error("Failed to refresh user — no valid token", err);
          return null;
        }

        setToken(newToken);
        return await loadMe();
      } catch (retryErr) {
        console.error("Failed to refresh user", retryErr);
        return null;
      }
    }
  };

  /* ===========================
     🔐 Login with token
  =========================== */
  const loginWithToken = (
    userFromServer,
    accessToken,
    { skipRedirect = false, rememberMe = true } = {}
  ) => {
    openCredentialSession();
    try {
      queryClient.clear();
    } catch {
      /* cache clear must not block a new session */
    }
    resetSessionInvalidationGuard();
    clearRefreshDead();
    writeSessionHint(rememberMe !== false);
    localStorage.setItem("token", accessToken);
    setAuthToken(accessToken);
    setToken(accessToken);

    let normalizedUser = normalizeUser(userFromServer);
    setUser(normalizedUser);
    localStorage.setItem("businessDetails", JSON.stringify(normalizedUser));
    syncLanguageOnLogin(normalizedUser);

    try {
      const payload = decodeJwtPayload(accessToken) || {};

      if (payload.impersonatedBy && payload.impersonatorRole !== "partner") {
        localStorage.setItem("impersonatedBy", String(payload.impersonatedBy));
        if (payload.impersonatorRole) {
          localStorage.setItem("impersonatorRole", String(payload.impersonatorRole));
        } else if (userFromServer?.impersonatorRole) {
          localStorage.setItem(
            "impersonatorRole",
            userFromServer.impersonatorRole
          );
        }
      } else {
        localStorage.removeItem("impersonatedBy");
        localStorage.removeItem("impersonatorRole");
        clearAdminActiveBusinessId();
      }

      const managedBusinessId =
        userFromServer?.managedBusinessId ||
        payload.managedBusinessId ||
        null;
      const managedBusinessName =
        userFromServer?.managedBusinessName ||
        payload.managedBusinessName ||
        null;
      const partnerName =
        userFromServer?.partnerName || payload.partnerName || null;
      setManagedBusinessContext({
        managedBusinessId,
        managedBusinessName,
        partnerName,
      });
      if (managedBusinessId) {
        normalizedUser = applyManagedSessionToUser({
          ...normalizedUser,
          role: "partner",
          managedBusinessId,
          managedBusinessName,
          partnerName,
          businessId: userFromServer?.businessId || managedBusinessId,
        });
        setUser(normalizedUser);
        localStorage.setItem("businessDetails", JSON.stringify(normalizedUser));
      } else if (normalizedUser.role === "partner") {
        clearManagedBusinessContext();
      }
    } catch {
      localStorage.removeItem("impersonatedBy");
      localStorage.removeItem("impersonatorRole");
    }

    const isImpersonating = Boolean(localStorage.getItem("impersonatedBy"));
    const isPartnerManaged = Boolean(
      normalizedUser.managedBusinessId ||
        localStorage.getItem("managedBusinessId")
    );

    if (skipRedirect || isImpersonating) return;

    if (normalizedUser.role === "marketer") {
      navigate("/marketer/dashboard", { replace: true });
      return;
    }

    if (normalizedUser.role === "partner") {
      if (isPartnerManaged) return;
      navigate("/partner/dashboard", { replace: true });
      return;
    }

    if (normalizedUser.role === "business" && normalizedUser.businessId) {
      clearLastDashboardRoute(normalizedUser.businessId);
      navigate(
        resolvePostLoginDestination({
          role: normalizedUser.role,
          businessId: normalizedUser.businessId,
          hasAccess: normalizedUser.hasAccess,
          accountKind: normalizedUser.accountKind,
          enabledModules: normalizedUser.enabledModules,
          subscriptionPlan: normalizedUser.subscriptionPlan,
        }),
        { replace: true }
      );
      return;
    }

    if (normalizedUser.role === "admin") {
      navigate("/admin/dashboard", { replace: true });
      return;
    }

    navigate("/dashboard", { replace: true });
  };

  /* ===========================
     🔐 Login
  =========================== */
  const login = async (email, password, { skipRedirect = false, rememberMe = true } = {}) => {
    // Do not flip the global `loading` boot flag here — App.jsx treats that as
    // "unmount the whole tree", which drops /login mid-submit and hides errors.
    openCredentialSession();
    try {
      queryClient.clear();
    } catch {
      /* cache clear must not block a new session */
    }
    setError(null);

    try {
      const persistent = rememberMe !== false;
      const { data } = await API.post(
        "/auth/login",
        { email: email.trim().toLowerCase(), password, rememberMe: persistent },
        { withCredentials: true }
      );

      const { accessToken, user: loggedInUser, redirectUrl } = data;

      resetSessionInvalidationGuard();
      clearRefreshDead();
      writeSessionHint(persistent);
      localStorage.removeItem("impersonatedBy");
      localStorage.removeItem("impersonatorRole");
      clearManagedBusinessContext();
      clearAdminActiveBusinessId();
      localStorage.setItem("token", accessToken);
      setAuthToken(accessToken);
      setToken(accessToken);

      const normalizedUser = normalizeUser(loggedInUser);
      if (
        normalizedUser.role === "partner" &&
        !loggedInUser?.managedBusinessId
      ) {
        // Leftover managed-business localStorage must not overlay a fresh
        // partner session and skip /partner/dashboard.
        clearManagedBusinessContext();
      }
      setUser(normalizedUser);
      localStorage.setItem("businessDetails", JSON.stringify(normalizedUser));
      syncLanguageOnLogin(normalizedUser);
      // Heal sticky logout/boot loading so ProtectedRoute can mount immediately.
      setLoading(false);

      document.body.style.background =
        "linear-gradient(to bottom, #f6f7fb, #e8ebf8)";

      refreshUser(true)
        .then((freshUser) => {
          if (freshUser) {
            localStorage.setItem("businessDetails", JSON.stringify(freshUser));
            setUser(freshUser);
          }
        })
        .catch(() => {});

      const urlRedirect = sanitizeInternalRedirect(
        new URLSearchParams(window.location.search).get("redirect")
      );
      const storedRedirect = peekPostLoginRedirect();
      if (
        urlRedirect &&
        isCompatibleRedirect(normalizedUser.role, urlRedirect)
      ) {
        rememberPostLoginRedirect(urlRedirect);
      } else if (
        !isCompatibleRedirect(normalizedUser.role, storedRedirect)
      ) {
        clearPostLoginRedirect();
      }

      const destination = resolvePostLoginDestination({
        role: normalizedUser.role,
        businessId: normalizedUser.businessId,
        hasAccess: normalizedUser.hasAccess,
        accountKind: normalizedUser.accountKind,
        enabledModules: normalizedUser.enabledModules,
        subscriptionPlan: normalizedUser.subscriptionPlan,
        queryRedirect: urlRedirect,
        storedRedirect: peekPostLoginRedirect() || storedRedirect,
      });

      // Login.tsx owns navigation when skipRedirect=true so auth bootstrap
      // cannot race and overwrite a deep-link CTA with the generic dashboard.
      if (!skipRedirect) {
        const isImpersonating = Boolean(localStorage.getItem("impersonatedBy"));

        if (normalizedUser.role === "admin" && !isImpersonating && !urlRedirect) {
          navigate("/admin/dashboard", { replace: true });
          return { user: normalizedUser, redirectUrl: "/admin/dashboard" };
        }

        if (
          normalizedUser.role === "marketer" &&
          !isImpersonating &&
          !urlRedirect
        ) {
          navigate("/marketer/dashboard", { replace: true });
          return { user: normalizedUser, redirectUrl: "/marketer/dashboard" };
        }

        if (
          normalizedUser.role === "partner" &&
          !isImpersonating &&
          !urlRedirect
        ) {
          navigate("/partner/dashboard", { replace: true });
          return { user: normalizedUser, redirectUrl: "/partner/dashboard" };
        }

        if (
          normalizedUser.role === "business" &&
          (normalizedUser.mustChangePassword || normalizedUser.isTempPassword)
        ) {
          navigate("/change-password", { replace: true });
          return { user: normalizedUser, redirectUrl: "/change-password" };
        }

        consumePostLoginRedirect();
        if (normalizedUser.role === "business" && normalizedUser.businessId) {
          clearLastDashboardRoute(normalizedUser.businessId);
        }
        navigate(destination, { replace: true });
        return { user: normalizedUser, redirectUrl: destination };
      }

      return {
        user: normalizedUser,
        redirectUrl: redirectUrl || destination || null,
      };
    } catch (err) {
      setError(messageForLoginFailure(err, (key) => i18n.t(key)));

      throw err;
    }
  };

  /* ===========================
     🧑‍💼 Staff login
  =========================== */
  const staffLogin = async (username, password) => {
    openCredentialSession();
    try {
      queryClient.clear();
    } catch {
      /* cache clear must not block a new session */
    }
    setLoading(true);
    setError(null);

    try {
      const { data } = await API.post(
        "/auth/staff-login",
        { username: username.trim(), password },
        { withCredentials: true }
      );

      const { accessToken, user: staffUser } = data;

      resetSessionInvalidationGuard();
      clearRefreshDead();
      writeSessionHint(true);
      localStorage.removeItem("impersonatedBy");
      localStorage.removeItem("impersonatorRole");
      clearManagedBusinessContext();
      clearAdminActiveBusinessId();
      localStorage.setItem("token", accessToken);
      setAuthToken(accessToken);
      setToken(accessToken);

      const normalized = normalizeUser(staffUser);
      setUser(normalized);
      localStorage.setItem("businessDetails", JSON.stringify(normalized));
      syncLanguageOnLogin(normalized);

      refreshUser(true).catch(() => {});
      setLoading(false);

      return normalized;
    } catch (err) {
      setError(i18n.t("login.errors.staffCredentials"));
      setLoading(false);
      throw err;
    }
  };

  /* ===========================
     🤝 Affiliate login
  =========================== */
  const affiliateLogin = async () => {
    const error = new Error("Affiliate access requires the account password.");
    setError(error.message);
    throw error;
  };

  /* ===========================
     🚪 Logout
  =========================== */
  const logout = async ({ callServer = true, redirect = true } = {}) => {
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      // Tear down Telnyx/Twilio softphone while the credential is still valid.
      try {
        const { disconnectSoftphoneVoip } = await import(
          "../components/AdminSoftphone"
        );
        disconnectSoftphoneVoip();
      } catch {
        /* softphone module optional */
      }

      beginCredentialShutdown();
      try {
        abortAuthRefreshPipeline();
      } catch (err) {
        console.warn("abortAuthRefreshPipeline failed:", err?.message || err);
      }
      try {
        markRefreshDead();
      } catch (err) {
        console.warn("markRefreshDead failed:", err?.message || err);
      }

      if (callServer) {
        try {
          await API.post("/auth/logout", {}, { withCredentials: true });
        } catch (err) {
          console.warn("Logout server call failed:", err?.message || err);
        }
      }

      // Explicit logout → next login lands on role home, not a stale deep-link
      try {
        clearLocalAuth({ clearDashboardRoute: true });
      } catch (err) {
        console.warn("clearLocalAuth failed:", err?.message || err);
      }

      try {
        clearPostLoginRedirect();
        sessionStorage.setItem("bizuplyExplicitLogout", "1");
      } catch (err) {
        console.warn("clearPostLoginRedirect failed:", err?.message || err);
      }

      // Secondary cleanup — must never abort logout / leave loading stuck.
      try {
        clearPushEnabledPreferenceCache();
      } catch (err) {
        console.warn(
          "clearPushEnabledPreferenceCache failed:",
          err?.message || err
        );
      }

      try {
        await queryClient.cancelQueries();
        queryClient.clear();
      } catch (err) {
        console.warn("queryClient.clear failed:", err?.message || err);
      }

      finishCredentialShutdown();

      setToken(null);
      setUser(null);
      setAuthToken(null);

      if (socket) {
        try {
          socket.disconnect();
        } catch {
          /* ignore disconnect errors */
        }
        setSocket(null);
      }
    } finally {
      setLoading(false);

      if (redirect) {
        navigate(loginPath(), { replace: true });
      }
    }
  };

  /* ===========================
     🛑 Session revoked / authVersion mismatch → clear React auth state
  =========================== */
  useEffect(() => {
    return bindSessionInvalidationListeners(() => {
      setToken(null);
      setUser(null);
      setError(null);

      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    });
  }, [socket]);

  useEffect(() => {
    return bindCredentialShutdown(() => {
      setToken(null);
      setUser(null);
      setAuthToken(null);
      setError(null);
      if (socket) {
        try {
          socket.disconnect();
        } catch {
          /* ignore */
        }
        setSocket(null);
      }
      if (shouldSendToLogin(location.pathname)) {
        navigate(loginPath(), { replace: true });
      }
    });
  }, [socket, location.pathname]);

  /* ===========================
     🔥 Initialize
  =========================== */
  useEffect(() => {
    let cancelled = false;

    if (initialized) return;

    // Another tab / interceptor already invalidated the session.
    if (isSessionInvalidated()) {
      clearLocalAuth();
      markRefreshDead();
      setToken(null);
      setUser(null);
      setLoading(false);
      setInitialized(true);
      if (shouldSendToLogin(location.pathname)) {
        navigate(loginPath(), { replace: true });
      }
      return;
    }

    const finishLoggedOut = () => {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }

      setUser(null);
      localStorage.removeItem("businessDetails");
      setLoading(false);
      setInitialized(true);
    };

    const dropDemoOnRegister = () => {
      const onRegister =
        isRegisterPath(location.pathname) ||
        (typeof window !== "undefined" && isRegisterPath(window.location.pathname));
      let droppedFlag = false;
      try {
        droppedFlag = sessionStorage.getItem(DEMO_DROPPED_FOR_AUTH_KEY) === "1";
      } catch {
        droppedFlag = false;
      }
      if (!onRegister && !droppedFlag) return false;
      const { discarded, droppedToken } = discardGuidedDemoAuth();
      try {
        droppedFlag = sessionStorage.getItem(DEMO_DROPPED_FOR_AUTH_KEY) === "1";
      } catch {
        /* keep previous */
      }
      if (!discarded && !droppedFlag) return false;
      if (!droppedToken && !droppedFlag) return false;
      try {
        sessionStorage.removeItem(DEMO_DROPPED_FOR_AUTH_KEY);
      } catch {
        /* ignore */
      }
      clearSessionHint();
      markRefreshDead();
      clearPostLoginRedirect();
      clearLastDashboardRoute();
      setToken(null);
      setUser(null);
      setAuthToken(null);
      void API.post("/auth/logout", {}, { withCredentials: true }).catch(() => undefined);
      return true;
    };

    // Published customer sites (custom domains / sites.*) never need auth.
    // Skip token refresh + /auth/me so the site can paint without Bizuply boot.
    // travel.bizuply.com and whatsapp.bizuply.com are public marketing pages.
    if (
      isPublicCustomerSiteHost() ||
      isBizuplyTravelHost(window.location.hostname) ||
      isBizuplyWhatsAppHost(window.location.hostname)
    ) {
      finishLoggedOut();
      return;
    }

    let sessionTransient = false;

    (async () => {
      setLoading(true);

      if (dropDemoOnRegister()) {
        finishLoggedOut();
        return;
      }

      let activeToken = token;

      // Restore or refresh only when a prior session is likely (avoids 401 spam for guests)
      if (!localStorage.getItem("impersonatedBy") && shouldAttemptRefresh()) {
        const shouldRefresh =
          !activeToken ||
          isAccessTokenExpired(activeToken, { skewMs: 30_000 });

        if (shouldRefresh) {
          try {
            activeToken = await refreshAccessTokenOnce();
            if (activeToken && !cancelled) {
              setToken(activeToken);
            }
          } catch (err) {
            if (isHardRefreshFailure(err)) {
              activeToken = null;
            } else {
              // Network / 5xx: keep the cached session and try again later.
              sessionTransient = true;
            }
          }
        }
      }

      const keepCachedSession = () => {
        if (cancelled) return;
        setLoading(false);
        setInitialized(true);
      };

      if (!activeToken) {
        if (sessionTransient) {
          keepCachedSession();
          return;
        }
        // Cached profile without a usable access/refresh session = zombie login.
        // Clear it instead of rendering a dashboard that 401s on every API call.
        if (shouldAttemptRefresh()) {
          const recovered = await tryRefreshWithRetries();
          if (recovered?.token && !cancelled) {
            activeToken = recovered.token;
            setToken(recovered.token);
          } else if (recovered?.transient) {
            keepCachedSession();
            return;
          } else if (!cancelled) {
            clearLocalAuth();
            markRefreshDead();
            finishLoggedOut();
            return;
          } else {
            return;
          }
        } else {
          if (!cancelled) {
            clearLocalAuth();
            finishLoggedOut();
          }
          return;
        }
      }

      if (!activeToken) {
        if (!cancelled) finishLoggedOut();
        return;
      }

      setAuthToken(activeToken);

      try {
        const isImpersonating = Boolean(localStorage.getItem("impersonatedBy"));
        const oauthReturn =
          typeof window !== "undefined" &&
          new URLSearchParams(window.location.search).get("oauth") === "success";

        // Login finishes the destination, including a selected package checkout.
        // Stay on the signing-in screen until that handoff runs.
        if (oauthReturn && !isImpersonating) {
          const session = peekCompletedRefresh() || (await refreshSessionOnce());
          const profile = session?.user;
          const businessProfileReady =
            profile?.role &&
            (String(profile.role).toLowerCase() !== "business" ||
              (profile.entitlements && typeof profile.entitlements === "object"));
          if (businessProfileReady) {
            const normalized = applyManagedSessionToUser(normalizeUser(profile));
            if (!cancelled) {
              setUser(normalized);
              localStorage.setItem("businessDetails", JSON.stringify(normalized));
              syncLanguageOnLogin(normalized);
            }
          } else {
            await refreshUser();
          }
          return;
        }

        const freshUser = await refreshUser();

        if (!freshUser) {
          const cachedSession = Boolean(
            localStorage.getItem("token") || localStorage.getItem("businessDetails")
          );
          if (!isRefreshDead() && (sessionTransient || cachedSession)) {
            if (!cancelled) {
              setLoading(false);
              setInitialized(true);
            }
            return;
          }
          throw new Error("Missing user");
        }

        syncLanguageOnLogin(freshUser);

        if (cancelled) return;

        // Never redirect away from embed iframes (template/site card previews)
        if (isEmbedRoute(location.pathname)) {
          if (!cancelled) {
            setLoading(false);
            setInitialized(true);
          }
          return;
        }

        // A new /demo/:token link must open its own sandbox. An existing
        // business or admin session must not bounce this URL to the dashboard.
        if (isGuidedDemoEntryPath(location.pathname)) {
          if (!cancelled) {
            setLoading(false);
            setInitialized(true);
          }
          return;
        }

        if (
          isRegisterPath(location.pathname) &&
          (isGuidedDemoToken(activeToken) || freshUser?.isGuidedDemo)
        ) {
          dropDemoOnRegister();
          try {
            localStorage.removeItem("token");
            localStorage.removeItem("businessDetails");
          } catch {
            /* ignore */
          }
          setToken(null);
          setAuthToken(null);
          finishLoggedOut();
          return;
        }

        if (
          freshUser.role === "admin" &&
          !isImpersonating &&
          !location.pathname.startsWith("/admin") &&
          !location.pathname.startsWith("/business/") &&
          !location.pathname.startsWith("/business-profile/") &&
          !location.pathname.startsWith("/partner-materials")
        ) {
          const adminSocket = await openSocket(
            getValidAccessToken,
            null,
            freshUser.businessId
          );
          if (!cancelled) {
            setSocket(adminSocket);
          }
          navigate("/admin/dashboard", { replace: true });
          return;
        }

        if (freshUser.role === "partner" && !isImpersonating) {
          const path = location.pathname;
          const onPartnerArea =
            path === "/partner" ||
            path.startsWith("/partner/") ||
            path.startsWith("/partner-materials");
          const grantedManagedId = String(
            freshUser.managedBusinessId || ""
          ).trim();
          const onGrantedManagedBusiness = Boolean(
            grantedManagedId &&
              path.startsWith(`/business/${grantedManagedId}`)
          );
          // Leftover localStorage managedBusinessId must not keep a partner
          // on public `/` (or any non-partner path) before auth settles.
          if (!onPartnerArea && !onGrantedManagedBusiness) {
            navigate("/partner/dashboard", { replace: true });
            return;
          }
        }

        const newSocket = await openSocket(
          getValidAccessToken,
          null,
          freshUser.managedBusinessId || freshUser.businessId
        );

        if (!cancelled) {
          setSocket(newSocket);
        }

        const justRegistered = sessionStorage.getItem("justRegistered");
        const queryRedirect =
          isLoginPath(location.pathname)
            ? sanitizeInternalRedirect(
                new URLSearchParams(location.search).get("redirect")
              )
            : null;
        if (queryRedirect) {
          rememberPostLoginRedirect(queryRedirect);
        }

        // Prefer an explicit post-login deep link (email CTAs, pricing, etc.)
        // over the generic dashboard hop — including when justRegistered is set.
        const pendingDeepLink =
          peekPostLoginRedirect() ||
          sanitizeInternalRedirect(
            sessionStorage.getItem("postLoginRedirect")
          );

        if (justRegistered) {
          sessionStorage.removeItem("justRegistered");

          // Unpaid staged purchase / checkout-first return must not be
          // overwritten by the legacy "just registered → dashboard" hop.
          if (
            pendingDeepLink === "/pricing" ||
            pendingDeepLink === "/checkout" ||
            isCheckoutContinuationPath(location.pathname)
          ) {
            const dest = consumePostLoginRedirect() || pendingDeepLink;
            if (dest) {
              navigate(dest, { replace: true });
            }
            return;
          }

          if (
            pendingDeepLink &&
            isCompatibleRedirect(freshUser.role, pendingDeepLink)
          ) {
            const dest = alignRedirectBusinessId(
              consumePostLoginRedirect() || pendingDeepLink,
              freshUser.businessId
            );
            if (dest) {
              navigate(dest, { replace: true });
              return;
            }
          }

          if (freshUser.role === "business" && freshUser.businessId) {
            navigate(
              resolvePostLoginDestination({
                role: freshUser.role,
                businessId: freshUser.businessId,
                hasAccess: freshUser.hasAccess,
                accountKind: freshUser.accountKind,
                enabledModules: freshUser.enabledModules,
                subscriptionPlan: freshUser.subscriptionPlan,
              }),
              { replace: true }
            );
          } else {
            navigate("/dashboard", { replace: true });
          }

          return;
        }

        if (pendingDeepLink) {
          if (isCheckoutContinuationPath(location.pathname) || isRegisterPath(location.pathname)) {
            // Stay on register / pricing / checkout. A leftover demo dashboard
            // deep-link must not reopen the sandbox over a sales join URL.
          } else if (!isCompatibleRedirect(freshUser.role, pendingDeepLink)) {
            clearPostLoginRedirect();
          } else {
            const savedRedirect = consumePostLoginRedirect() || pendingDeepLink;
            const isPricing = savedRedirect === "/pricing";
            // A portal page reopened with its own query (e.g. the Lemon checkout
            // return) must keep that query instead of replaying the bare link.
            const alreadyOnPortalPage =
              isWhatsAppApiPortalUser(freshUser) &&
              (alignRedirectBusinessId(savedRedirect, freshUser.businessId) || savedRedirect).split("?")[0] ===
                location.pathname;
            const shouldSkip = (isPricing && freshUser.hasAccess) || alreadyOnPortalPage;

            if (!shouldSkip) {
              navigate(
                alignRedirectBusinessId(savedRedirect, freshUser.businessId) ||
                  savedRedirect,
                { replace: true }
              );
            }

            return;
          }
        }

        if (!isCheckoutContinuationPath(location.pathname) && !isRegisterPath(location.pathname)) {
          const pendingNotificationUrl = consumePendingNotificationUrl();

          if (pendingNotificationUrl) {
            navigate(pendingNotificationUrl, { replace: true });
            return;
          }
        }

        const isMetaCallbackRoute = location.pathname.startsWith(
          "/integrations/meta/callback"
        );

        if (
          freshUser.role === "business" &&
          freshUser.businessId &&
          !isMetaCallbackRoute &&
          !isCheckoutContinuationPath(location.pathname)
        ) {
          if (location.pathname === "/change-password") {
            return;
          }
          if (freshUser.mustChangePassword || freshUser.isTempPassword) {
            navigate("/change-password", { replace: true });
            return;
          }
          if (freshUser.hasAccess) {
            // Already inside the business app (including after a CTA navigate) —
            // never snap back to the generic dashboard.
            if (
              location.pathname.startsWith("/business/") ||
              location.pathname.startsWith("/business-profile/") ||
              location.pathname.includes("/search-visibility") ||
              location.pathname.includes("/seo-scanner") ||
              location.pathname.includes("/products/ai-visibility-scanner")
            ) {
              return;
            }

            if (isLoginPath(location.pathname)) {
              const dest = resolvePostLoginDestination({
                role: freshUser.role,
                businessId: freshUser.businessId,
                hasAccess: freshUser.hasAccess,
                accountKind: freshUser.accountKind,
                enabledModules: freshUser.enabledModules,
                subscriptionPlan: freshUser.subscriptionPlan,
                queryRedirect: sanitizeInternalRedirect(
                  new URLSearchParams(location.search).get("redirect")
                ),
                storedRedirect: peekPostLoginRedirect(),
              });
              consumePostLoginRedirect();
              navigate(dest, { replace: true });
              return;
            }

            navigate(
              freshUser.accountKind === "saas_only"
                ? `/business/${freshUser.businessId}/dashboard/saas`
                : resolveBusinessDashboardPath(freshUser.businessId),
              { replace: true }
            );
          } else if (
            isWhatsAppApiPortalUser(freshUser) &&
            isWhatsAppApiPortalDashboardPath(location.pathname)
          ) {
            return;
          } else if (
            freshUser.accountKind === "saas_only" &&
            freshUser.businessId &&
            location.pathname.startsWith(`/business/${freshUser.businessId}/dashboard/saas`)
          ) {
            return;
          } else if (
            location.pathname === "/" ||
            location.pathname === "/dashboard" ||
            location.pathname.startsWith("/dashboard/") ||
            (location.pathname.startsWith("/business/") &&
              !isAllowedPluginBillingReturn({
                pathname: location.pathname,
                search: location.search,
              }))
          ) {
            navigate(businessNoAccessPath(freshUser), { replace: true });
          }
        }
      } catch (err) {
        console.error("❌ Auth init failed:", err);

        if (!cancelled) {
          const hard = err?.message === "Missing user" || isHardRefreshFailure(err);
          if (hard) {
            clearLocalAuth();
            markRefreshDead();
            setToken(null);
            setUser(null);

            if (socket) {
              socket.disconnect();
              setSocket(null);
            }

            if (shouldSendToLogin(location.pathname) && !isSessionInvalidated()) {
              navigate(loginPath(), { replace: true });
            }
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setInitialized(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, initialized]);

  useEffect(() => {
    if (!initialized || !user || socket) return;
    let cancelled = false;
    (async () => {
      const recovered = await openSocket(
        getValidAccessToken,
        null,
        user.businessId
      );
      if (!cancelled && recovered) setSocket(recovered);
    })();
    return () => {
      cancelled = true;
    };
  }, [initialized, user, socket]);

  /* ===========================
     🔁 Proactive token refresh
  =========================== */
  useEffect(() => {
    if (!initialized || !user) return;
    if (localStorage.getItem("impersonatedBy")) return;

    const CHECK_MS = 60_000;
    const REFRESH_SKEW_MS = 5 * 60_000;

    const timer = setInterval(async () => {
      try {
        if (!shouldAttemptRefresh()) return;

        const current = localStorage.getItem("token");
        if (current && !isAccessTokenExpired(current, { skewMs: REFRESH_SKEW_MS })) {
          return;
        }

        const refreshed = await refreshAccessTokenOnce();
        if (refreshed) {
          setToken(refreshed);
        }
      } catch {
        // Expected when the refresh cookie is missing/expired
      }
    }, CHECK_MS);

    return () => clearInterval(timer);
  }, [initialized, user]);

  /* ===========================
     Toast timeout
  =========================== */
  useEffect(() => {
    if (!successMessage) return;

    const timer = setTimeout(() => setSuccessMessage(null), 4000);

    return () => clearTimeout(timer);
  }, [successMessage]);

  /* ===========================
     Context value
  =========================== */
  const ctx = {
    token,
    user,
    loading,
    initialized,
    error,

    login,
    loginWithToken,
    logout,
    staffLogin,
    affiliateLogin,

    isImpersonating: Boolean(localStorage.getItem("impersonatedBy")),

    fetchWithAuth: async (fn) => {
      try {
        return await fn();
      } catch (err) {
        if ([401, 403].includes(err.response?.status)) {
          try {
            const newToken = await getValidAccessToken({ force: true });
            if (newToken) {
              return await fn();
            }
          } catch (retryErr) {
            console.warn("fetchWithAuth retry failed:", retryErr?.message || retryErr);
          }
          setError(i18n.t("login.errors.permission"));
        }

        throw err;
      }
    },

    refreshAccessToken: getValidAccessToken,
    getValidAccessToken,
    refreshUser,
    socket,
    setUser,
  };

  /* ===========================
     Loader while initializing
  =========================== */
  // Never block published customer sites behind the Bizuply splash.
  // Marketing home must paint content immediately for guests (no Loading splash).
  // When a session is likely, hold blank so we don't flash home before dashboard redirect.
  if (
    loading &&
    !initialized &&
    !isPublicCustomerSiteHost() &&
    !(
      typeof window !== "undefined" &&
      (isBizuplyTravelHost(window.location.hostname) ||
        isBizuplyWhatsAppHost(window.location.hostname))
    )
  ) {
    const bootPath =
      typeof window !== "undefined" ? window.location.pathname : location.pathname;
    const onMarketingHome =
      isMarketingHomePath(bootPath) || isMarketingHomePath(location.pathname);
    const onHomePreview =
      isMarketingHomeBootPath(bootPath) || isMarketingHomeBootPath(location.pathname);
    if (onMarketingHome) {
      // Likely session: hold blank until auth resolves → App Navigate to dashboard.
      // Guests: fall through and paint home immediately.
      if (shouldAttemptRefresh()) return null;
    } else if (!onHomePreview) {
      const oauthReturn =
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("oauth") === "success";
      return (
        <BizuplyLoader
          fullScreen
          label={oauthReturn ? i18n.t("login.oauth.completing") : i18n.t("common.loading")}
        />
      );
    }
  }

  /* ===========================
     Render
  =========================== */
  return (
    <AuthContext.Provider value={ctx}>
      {successMessage && (
        <div className="global-success-toast">{successMessage}</div>
      )}
      {children}
    </AuthContext.Provider>
  );
}

/* ===========================
   Hook
=========================== */
export function useAuth() {
  return useContext(AuthContext);
}