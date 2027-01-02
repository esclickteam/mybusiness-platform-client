/** Business-interface modules removed for every business and the internal workspace. */
export const RETIRED_BUSINESS_NAV_KEYS = new Set([
  "businessNav.collaborations",
  "businessNav.editBusinessPage",
  "businessNav.viewPublicProfile",
  "businessNav.bizuplyAdvisor",
  "businessNav.buildWebsite",
]);

export function isRetiredBusinessNavKey(labelKey: string) {
  return RETIRED_BUSINESS_NAV_KEYS.has(labelKey);
}

/** Direct URLs for collaborations, the business-page editor, and the public profile. */
export function isRetiredBusinessPath(pathname: string) {
  const path = String(pathname || "").split("?")[0];
  if (/^\/business\/[^/]+\/dashboard\/(?:collab|build|edit|BizUply)(?:\/|$)/.test(path)) return true;
  if (/^\/business\/[^/]+$/.test(path)) return true;
  if (/^\/business-profile\/[^/]+$/.test(path)) return true;
  if (/^\/business\/collaborations(?:\/|$)/.test(path)) return true;
  return false;
}

const RETIRED_ONLY =
  /שיתופי?\s*פעולה|שיתופים|collaborations?|colaboraciones|colaborações|التعاون|עמוד עסק(?!י)|business page|página de negocio|página empresarial|public profile|פרופיל הציבורי|perfil público|الملف العام/i;

const WEBSITE_WORD = /אתר|website|sitio web|site|موقع/i;

export function isRetiredBusinessPricingLine(text: string) {
  const value = String(text || "");
  if (!RETIRED_ONLY.test(value)) return false;
  if (WEBSITE_WORD.test(value) && !/שיתופ|collaborat|colaborac|تعاون|פרופיל הציבורי|public profile/i.test(value)) {
    return false;
  }
  if (/whatsapp|crm|תורים|אוטומצי|appointment|automat|cita|agendament/i.test(value)) return false;
  return true;
}

export function stripRetiredBusinessCopy(text: string) {
  return String(text || "")
    .replace(/שיתופי פעולה/g, "")
    .replace(/שיתופים/g, "")
    .replace(/collaborations?/gi, "")
    .replace(/colaborações/gi, "")
    .replace(/colaboraciones/gi, "")
    .replace(/التعاون/g, "")
    .replace(/\s+,/g, ",")
    .replace(/,\s*,/g, ",")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+ו־/g, " ו־")
    .replace(/\s+ו-/g, " ו-")
    .trim();
}
