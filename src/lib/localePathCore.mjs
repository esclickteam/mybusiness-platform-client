/**
 * Locale URL helpers with no page-content imports.
 * The homepage entry must stay free of the guide and activity catalogs.
 */

export const MARKETING_LOCALE_PREFIXES = [
  { url: "pt-br", locale: "pt-BR", dir: "ltr", htmlLang: "pt-BR", og: "pt_BR" },
  { url: "he", locale: "he", dir: "rtl", htmlLang: "he", og: "he_IL" },
  { url: "es", locale: "es", dir: "ltr", htmlLang: "es", og: "es_ES" },
  { url: "ar", locale: "ar", dir: "rtl", htmlLang: "ar", og: "ar" },
];

export function marketingLocaleMeta(locale) {
  return MARKETING_LOCALE_PREFIXES.find((entry) => entry.locale === locale) || {
    url: "",
    locale: "en",
    dir: "ltr",
    htmlLang: "en",
    og: "en_US",
  };
}

/** First path segment of the signed-in product. A /he prefix on these is routing, not a new language choice. */
const APP_ROUTE_SEGMENTS = new Set([
  "business",
  "admin",
  "staff",
  "client",
  "partner",
  "login",
  "register",
  "dashboard",
  "embed",
  "marketer",
  "checkout",
  "guided-demo",
  "demo",
  "change-password",
  "offer",
  "api",
  "auth",
  "partner-materials",
  "onboarding",
]);

/** Public entry for one guided-demo invitation. Must not be treated as the signed-in dashboard. */
export function isGuidedDemoEntryPath(pathname) {
  const { path } = splitMarketingLocale(pathname);
  return /^\/demo\/[^/]+\/?$/.test(path);
}

/** Sales and self-serve signup. Must never reopen a leftover guided-demo session. */
export function isRegisterPath(pathname) {
  const { path } = splitMarketingLocale(pathname);
  return path === "/register" || path.startsWith("/register/");
}

export function isAppRoutePath(pathname) {
  const { path } = splitMarketingLocale(pathname);
  const first = String(path || "/").split("/")[1] || "";
  return APP_ROUTE_SEGMENTS.has(first.toLowerCase());
}

/** Admin stays Hebrew and RTL. Its URL is not a business-language choice. */
export function isAdminRoutePath(pathname) {
  const { path } = splitMarketingLocale(pathname);
  const first = String(path || "/").split("/")[1] || "";
  return first.toLowerCase() === "admin";
}

export function splitMarketingLocale(pathname) {
  const clean = String(pathname || "/").split(/[?#]/)[0] || "/";
  const path = clean.length > 1 && clean.endsWith("/") ? clean.slice(0, -1) : clean;
  for (const entry of MARKETING_LOCALE_PREFIXES) {
    const prefix = `/${entry.url}`;
    if (path === prefix || path.startsWith(`${prefix}/`)) {
      const rest = path.slice(prefix.length) || "/";
      return { locale: entry.locale, path: rest.startsWith("/") ? rest : `/${rest}` };
    }
  }
  return { locale: "en", path: path || "/" };
}

export function localeUrlPrefix(locale) {
  const found = MARKETING_LOCALE_PREFIXES.find((entry) => entry.locale === locale);
  return found ? `/${found.url}` : "";
}

export function withMarketingLocale(path, locale) {
  const { path: bare } = splitMarketingLocale(path);
  const prefix = localeUrlPrefix(locale);
  if (!prefix) return bare || "/";
  return bare === "/" ? prefix : `${prefix}${bare}`;
}

export function marketingLocaleBasename(pathname) {
  return localeUrlPrefix(splitMarketingLocale(pathname).locale);
}

/** The router basename hides /he, /es, /pt-br, and /ar. The browser address still has them. */
export function browserMarketingPath(routerPathname = "/") {
  const browserPath = globalThis.window?.location?.pathname;
  if (browserPath) return browserPath;
  return routerPathname || "/";
}

export function hebrewPublicUrl(path) {
  return path === "/" ? "https://bizuply.com/he" : `https://bizuply.com/he${path}`;
}

export function normalizeMarketingLocale(locale) {
  const raw = String(locale || "en").toLowerCase();
  if (raw.startsWith("pt")) return "pt-BR";
  if (raw.startsWith("he")) return "he";
  if (raw.startsWith("es")) return "es";
  if (raw.startsWith("ar")) return "ar";
  return "en";
}

/** A prefixed public URL wins. A bare path keeps the language the app already selected. */
export function activeMarketingLocale(i18nLanguage = "en") {
  const browserPath = globalThis.window?.location?.pathname || "";
  const fromPath = browserPath ? splitMarketingLocale(browserPath).locale : "en";
  if (fromPath !== "en") return fromPath;
  return normalizeMarketingLocale(i18nLanguage);
}

const LOCALE_FROM_TAG = [
  ["pt", "pt-BR"],
  ["he", "he"],
  ["es", "es"],
  ["ar", "ar"],
  ["en", "en"],
];

export function localeFromLanguageTag(tag) {
  const raw = String(tag || "").trim().toLowerCase();
  for (const [prefix, locale] of LOCALE_FROM_TAG) {
    if (raw === prefix || raw.startsWith(`${prefix}-`)) return locale;
  }
  return null;
}

export function readRequestCookie(cookieHeader, name) {
  const source = String(cookieHeader || "");
  const needle = `${name}=`;
  for (const part of source.split(";")) {
    const item = part.trim();
    if (!item.startsWith(needle)) continue;
    try {
      return decodeURIComponent(item.slice(needle.length));
    } catch {
      return item.slice(needle.length);
    }
  }
  return "";
}

export function localeFromAcceptLanguage(header) {
  const ranked = String(header || "")
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const qParam = params.find((item) => item.trim().startsWith("q="));
      const q = qParam ? Number(qParam.trim().slice(2)) : 1;
      return { tag, q: Number.isFinite(q) ? q : 0, index };
    })
    .filter((item) => item.tag)
    .sort((a, b) => b.q - a.q || a.index - b.index);
  for (const item of ranked) {
    const locale = localeFromLanguageTag(item.tag);
    if (locale) return locale;
  }
  return null;
}

/**
 * First-visit locale for a marketing URL.
 * A saved bizuply_lang cookie wins. Otherwise an unprefixed English URL
 * follows Accept-Language. An explicit /he, /es, /ar, or /pt-br URL stays.
 * Returns a path when the response should redirect, otherwise null.
 */
/** The newest bizuply_lang value. A host-only cookie and a domain cookie can both be sent. */
export function lastLanguageCookie(cookieHeader = "") {
  const values = String(cookieHeader)
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part.startsWith("bizuply_lang="))
    .map((part) => part.slice("bizuply_lang=".length));
  const raw = values.length ? values[values.length - 1] : "";
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/** English has no prefix. /en and /en/... are aliases of the unprefixed URL. */
export function englishAliasPath(pathname) {
  let path = String(pathname || "/").split(/[?#]/)[0] || "/";
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  if (path !== "/en" && !path.startsWith("/en/")) return "";
  let rest = path;
  while (rest === "/en" || rest.startsWith("/en/")) {
    rest = rest === "/en" ? "/" : rest.slice(3) || "/";
    if (!rest.startsWith("/")) rest = `/${rest}`;
  }
  return rest || "/";
}

export function marketingLanguageRedirectPath(pathname, { cookie = "", acceptLanguage = "" } = {}) {
  const path = String(pathname || "/");
  if (englishAliasPath(path)) return null;
  // Admin URLs stay unprefixed. The document boot script removes /he, /es,
  // /ar, and /pt-br from /admin before the app starts. Sending the bare
  // admin URL back to a locale prefix makes those two redirects repeat.
  if (isAdminRoutePath(path)) return null;
  const { locale } = splitMarketingLocale(path);
  // An explicit /he, /es, /pt-br, or /ar link is the visitor's choice.
  // A saved cookie must not send that address to another language.
  if (locale !== "en") return null;
  const saved = localeFromLanguageTag(cookie);
  const desired = saved || localeFromAcceptLanguage(acceptLanguage) || "en";
  if (!desired || desired === locale) return null;
  return withMarketingLocale(pathname, desired);
}

export function marketingPublicUrl(path, locale = "en") {
  const language = normalizeMarketingLocale(locale);
  const { path: bare } = splitMarketingLocale(path);
  if (bare === "/whatsapp-api" && language === "en") {
    return "https://whatsapp.bizuply.com/";
  }
  const prefix = localeUrlPrefix(language);
  if (!prefix) return bare === "/" ? "https://bizuply.com/" : `https://bizuply.com${bare}`;
  return bare === "/" ? `https://bizuply.com${prefix}` : `https://bizuply.com${prefix}${bare}`;
}
