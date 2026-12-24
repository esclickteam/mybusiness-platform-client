/**
 * Safe post-login redirect helpers.
 * Blocks open redirects; allows only same-origin internal paths.
 */

import {
  isWhatsAppApiPortalDashboardPath,
  isWhatsAppApiPortalPathAllowed,
  isWhatsAppApiPortalUser,
  resolveMultiProductHome,
  whatsappApiPortalBillingPath,
  whatsappApiPortalHome,
} from "./whatsappApiPortal.js";
import { isPurchaseMarketingPath } from "./subscriptionAccess.js";

export const POST_LOGIN_REDIRECT_KEY = "postLoginRedirect";

const BASE = "https://bizuply.com";

/**
 * @param {unknown} raw
 * @returns {string | null} pathname+search+hash or null if unsafe
 */
export function sanitizeInternalRedirect(raw) {
  if (raw == null) return null;
  let value = String(raw).trim();
  if (!value) return null;

  // Decode once when the value is still percent-encoded.
  if (/%[0-9A-Fa-f]{2}/.test(value)) {
    try {
      value = decodeURIComponent(value);
    } catch {
      return null;
    }
  }

  value = value.trim();
  if (!value.startsWith("/")) return null;
  if (value.startsWith("//")) return null;
  if (value.includes("\\")) return null;
  if (value.includes("@")) return null;
  // Reject scheme-relative / absolute URLs smuggled as path
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) return null;

  try {
    const parsed = new URL(value, BASE);
    if (parsed.origin !== BASE) return null;
    if (parsed.username || parsed.password) return null;
    const out = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    if (!out.startsWith("/") || out.startsWith("//")) return null;
    return out;
  } catch {
    return null;
  }
}

/**
 * Keep email deep-links on the authenticated user's business.
 * @param {string} path
 * @param {string | null | undefined} businessId
 */
export function alignRedirectBusinessId(path, businessId) {
  const safe = sanitizeInternalRedirect(path);
  if (!safe || !businessId) return safe;
  const match = safe.match(/^\/business\/([^/]+)(\/.*)?$/);
  if (!match) return safe;
  if (String(match[1]) === String(businessId)) return safe;
  // A SaaS tenant id belongs to one owner. Carrying it onto another
  // business opens the previous customer's system.
  const rest = String(match[2] || "").replace(
    /^\/dashboard\/saas\/[^/?#]+(?:\/[^?#]*)?/,
    "/dashboard/saas"
  );
  return `/business/${businessId}${rest}`;
}

export function rememberPostLoginRedirect(raw) {
  const safe = sanitizeInternalRedirect(raw);
  if (!safe) return null;
  try {
    sessionStorage.setItem(POST_LOGIN_REDIRECT_KEY, safe);
  } catch {
    // ignore
  }
  return safe;
}

export function peekPostLoginRedirect() {
  try {
    return sanitizeInternalRedirect(
      sessionStorage.getItem(POST_LOGIN_REDIRECT_KEY)
    );
  } catch {
    return null;
  }
}

export function consumePostLoginRedirect() {
  try {
    const value = sessionStorage.getItem(POST_LOGIN_REDIRECT_KEY);
    sessionStorage.removeItem(POST_LOGIN_REDIRECT_KEY);
    return sanitizeInternalRedirect(value);
  } catch {
    return null;
  }
}

export function clearPostLoginRedirect() {
  try {
    sessionStorage.removeItem(POST_LOGIN_REDIRECT_KEY);
  } catch {
    // ignore
  }
}

/**
 * Resolve where to send the user after a successful login.
 */
export function roleHomePath(role) {
  const normalizedRole = String(role || "").toLowerCase();
  if (normalizedRole === "admin") return "/admin/dashboard";
  if (normalizedRole === "marketer") return "/marketer/dashboard";
  if (normalizedRole === "partner") return "/partner/dashboard";
  if (normalizedRole === "affiliate") return "/affiliate/dashboard";
  if (normalizedRole === "customer") return "/client/dashboard";
  if (normalizedRole === "worker") return "/staff/dashboard";
  if (normalizedRole === "manager") return "/manager/dashboard";
  return null;
}

const ROLE_HOME_PREFIX = {
  admin: "/admin",
  marketer: "/marketer",
  partner: "/partner",
  affiliate: "/affiliate",
  customer: "/client",
  worker: "/staff",
  manager: "/manager",
};

export function isCompatibleRedirect(role, path) {
  const safe = sanitizeInternalRedirect(path);
  if (!safe || safe === "/") return false;
  const normalizedRole = String(role || "").toLowerCase();
  const pathname = safe.split(/[?#]/)[0];
  for (const [owner, prefix] of Object.entries(ROLE_HOME_PREFIX)) {
    if ((pathname === prefix || pathname.startsWith(`${prefix}/`)) && normalizedRole !== owner) {
      return false;
    }
  }
  if (normalizedRole === "partner") {
    // Generic homes from login-from-public-page or stale sessionStorage
    // must never keep a partner on the marketing site / client CRM.
    if (
      safe === "/dashboard" ||
      safe.startsWith("/dashboard/") ||
      safe === "/client/dashboard" ||
      safe.startsWith("/client/dashboard/")
    ) {
      return false;
    }
    return safe === "/partner" || safe.startsWith("/partner/");
  }
  return true;
}

function isGenericAppPath(path) {
  const pathname = String(path || "").split(/[?#]/)[0];
  return (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname.startsWith("/business/")
  );
}

/**
 * @param {{
 *   role?: string | null,
 *   businessId?: string | null,
 *   hasAccess?: boolean,
 *   enabledModules?: string[] | null,
 *   subscriptionPlan?: string | null,
 *   activeProducts?: unknown,
 *   entitlements?: unknown,
 *   accountKind?: string | null,
 *   queryRedirect?: string | null,
 *   storedRedirect?: string | null,
 * }} [input]
 */
export function resolvePostLoginDestination({
  role,
  businessId,
  hasAccess = true,
  enabledModules = null,
  subscriptionPlan = null,
  activeProducts = null,
  entitlements = null,
  accountKind = null,
  queryRedirect = null,
  storedRedirect = null,
} = {}) {
  const normalizedRole = String(role || "").toLowerCase();
  const accessUser = {
    role: normalizedRole,
    subscriptionPlan,
    activeProducts,
    entitlements,
    enabledModules,
    businessId,
  };
  const portalAccount =
    normalizedRole === "business" &&
    Boolean(businessId) &&
    isWhatsAppApiPortalUser(accessUser);

  const preferred =
    sanitizeInternalRedirect(queryRedirect) ||
    sanitizeInternalRedirect(storedRedirect);

  if (preferred && isCompatibleRedirect(role, preferred)) {
    const aligned = alignRedirectBusinessId(preferred, businessId) || preferred;
    if (hasAccess && isPurchaseMarketingPath(aligned)) {
      // Paid platform subscribers must not be sent back to buy another plan.
    } else if (accountKind === "saas_only") {
      const pathname = String(aligned).split(/[?#]/)[0];
      if (pathname.includes("/dashboard/saas")) return aligned;
    } else {
      const keep = !portalAccount
        ? true
        : hasAccess
          ? !isGenericAppPath(aligned) ||
            (aligned.startsWith("/business/") && isWhatsAppApiPortalPathAllowed(aligned))
          : isWhatsAppApiPortalDashboardPath(aligned);
      if (keep) return aligned;
    }
  }

  const roleHome = roleHomePath(normalizedRole);
  if (roleHome) return roleHome;

  if (normalizedRole === "business") {
    if (accountKind === "saas_only" && businessId) {
      return `/business/${businessId}/dashboard/saas`;
    }
    if (portalAccount) {
      return hasAccess ? whatsappApiPortalHome(businessId) : whatsappApiPortalBillingPath(businessId);
    }
    if (!hasAccess) {
      return "/pricing";
    }
    if (!businessId) return "/dashboard";

    // Multi-product / entitlement-driven home (server activeProducts).
    const multiHome = resolveMultiProductHome(accessUser);
    if (multiHome) return multiHome;

    const limited = Array.isArray(enabledModules) ? enabledModules : null;
    const isWebsiteOnly =
      Boolean(limited?.includes("website")) &&
      !limited?.includes("crm") &&
      !limited?.includes("dashboard");
    if (isWebsiteOnly) {
      return `/business/${businessId}/dashboard/website`;
    }
    if (limited?.includes("crm") && !limited?.includes("automations")) {
      return `/business/${businessId}/dashboard/crm`;
    }
    return `/business/${businessId}/dashboard`;
  }

  return "/dashboard";
}
