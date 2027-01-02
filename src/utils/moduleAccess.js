/**
 * Module ACL helpers for limited business accounts (e.g. marketer clients).
 * null / empty enabledModules = full access.
 */

/**
 * Temporary hide of the Global Business Club in signed-in navigation.
 * Flip to true after the club design is approved.
 * The route, page, membership data, and APIs stay in place.
 */
export const SHOW_GLOBAL_BUSINESS_CLUB_NAV = false;

/** Support content. Open to every signed-in account, on every plan. */
export const SUPPORT_DASHBOARD_SEGMENTS = new Set([
  "help-center",
  "articles",
  "faq",
  "security",
]);

export const MODULE_ROUTE_PREFIXES = {
  crm: "crm",
  automations: "automations",
  integrations: "integrations",
  "meta-campaigns": "meta-campaigns",
  whatsapp: "whatsapp",
  "social-schedule": "social-schedule",
  collab: "collab",
  BizUply: "BizUply",
  build: "build",
  website: "website",
  billing: "billing",
  dashboard: "dashboard",
};

/** Nav item `to` suffix after `/dashboard/` → module key */
export const NAV_PATH_MODULE_MAP = {
  dashboard: "dashboard",
  crm: "crm",
  automations: "automations",
  // Gmail/integrations belong to the automations module ACL
  integrations: "automations",
  "saas-bridge": "automations",
  whatsapp: "whatsapp",
  "meta-campaigns": "meta-campaigns",
  "social-schedule": "social-schedule",
  collab: "collab",
  BizUply: "BizUply",
  build: "build",
  website: "website",
  billing: "billing",
  saas: "saas",
};

export function normalizeEnabledModules(enabledModules) {
  if (!Array.isArray(enabledModules) || enabledModules.length === 0) {
    return null;
  }
  return enabledModules.map((m) => String(m).trim()).filter(Boolean);
}

export function hasFullModuleAccess(enabledModules) {
  return normalizeEnabledModules(enabledModules) === null;
}

export function isModuleEnabled(enabledModules, moduleKey) {
  const normalized = normalizeEnabledModules(enabledModules);
  if (!normalized) return true;
  return normalized.includes(moduleKey);
}

/** Paid Automations require a Business-plan entitlement. */
export function isAutomationsAccessible(enabledModules, automationsAccessible) {
  if (automationsAccessible === false) return false;
  return isModuleEnabled(enabledModules, "automations");
}

/**
 * Complimentary / sold WhatsApp access: dashboard plus WhatsApp, optionally
 * with Meta campaigns, and no other product modules. Those accounts should
 * not see the club or the rest of the business suite.
 */
export function isWhatsappOnlyPackage(enabledModules) {
  const normalized = normalizeEnabledModules(enabledModules);
  if (!normalized) return false;
  const productModules = normalized.filter(
    (key) => key !== "dashboard" && key !== "help-center" && key !== "billing"
  );
  if (!productModules.includes("whatsapp")) return false;
  return productModules.every(
    (key) => key === "whatsapp" || key === "meta-campaigns"
  );
}

/**
 * Extract first dashboard segment from a path like
 * `/business/:id/dashboard/crm/leads` → `crm`
 */
export function getDashboardModuleFromPath(pathname) {
  const match = String(pathname || "").match(
    /\/business\/[^/]+\/dashboard\/([^/?#]+)/
  );
  return match?.[1] || null;
}

export function isDashboardPathAllowed(
  pathname,
  enabledModules,
  { automationsAccessible, whatsappOnlyWorkspace } = {}
) {
  const segment = getDashboardModuleFromPath(pathname);
  // Guides, FAQs, and the help home are support content, not a paid module.
  // The security scanner is a separate product and stays closed on the
  // Evently 360 WhatsApp workspace.
  if (segment === "security" && whatsappOnlyWorkspace) return false;
  if (segment && SUPPORT_DASHBOARD_SEGMENTS.has(segment)) return true;

  const moduleKey = segment ? NAV_PATH_MODULE_MAP[segment] || segment : null;
  if (
    (moduleKey === "automations") &&
    automationsAccessible === false
  ) {
    return false;
  }

  if (hasFullModuleAccess(enabledModules)) return true;
  if (!segment) return true;

  // Help Center stays reachable for plan-limited business accounts.
  // Business CRM/automations accounts no longer open the club from this workspace.
  // A website-only package can still open the club landing.
  if (segment === "global-club") {
    if (
      isWhatsappOnlyPackage(enabledModules) ||
      isModuleEnabled(enabledModules, "automations")
    ) {
      return false;
    }
    return true;
  }

  // Website building stays closed unless the website module is enabled.
  // A website plan or website add-on still opens AI Studio.
  if (segment === "ai-studio" && isModuleEnabled(enabledModules, "website")) {
    return true;
  }
  if (segment === "saas" || segment === "saas-bridge") {
    return isModuleEnabled(enabledModules, "saas");
  }

  return isModuleEnabled(enabledModules, moduleKey);
}

export function getDefaultDashboardPath(businessId, enabledModules) {
  const base = `/business/${businessId}/dashboard`;
  const normalized = normalizeEnabledModules(enabledModules);

  if (!normalized) return `${base}/dashboard`;

  // Prefer overview after login / bare /dashboard entry.
  if (normalized.includes("dashboard")) return `${base}/dashboard`;
  if (normalized.includes("website") && !normalized.includes("crm")) {
    return `${base}/website`;
  }
  if (normalized.includes("crm")) return `${base}/crm`;
  if (normalized.includes("meta-campaigns")) return `${base}/meta-campaigns/overview`;
  return `${base}/${normalized[0]}`;
}
