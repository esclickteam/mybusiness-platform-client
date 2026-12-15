import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import {
  FALLBACK_LANGUAGE,
  applyDocumentLocale,
  applyLanguageFromUrl,
  explicitEnglishAliasPage,
  explicitLanguageFromUrl,
  getManualLanguageChoice,
  resolvePreferredLanguage,
} from "./localeUtils";
import { isAdminRoutePath, isAppRoutePath, splitMarketingLocale } from "../lib/localePathCore.mjs";
import { isBizuplyTravelHost } from "../lib/travelHost.mjs";
import { isBizuplyWhatsAppHost } from "../lib/whatsappHost.mjs";
import { SUPPORTED_LANGUAGES } from "./languages";
import { readGuidedDemoLocaleLock } from "../guidedDemo/sessionStore";

const browserGeoDetector = {
  name: "browserGeo",
  lookup() {
    return bootLanguage();
  },
};

function bootLanguage() {
  if (typeof window === "undefined") return FALLBACK_LANGUAGE;
  const demoLocale = readGuidedDemoLocaleLock();
  if (demoLocale) return demoLocale;

  if (isBizuplyTravelHost(window.location.hostname)) return "en";
  if (isAdminRoutePath(window.location.pathname)) return "he";

  const fromUrl = applyLanguageFromUrl();
  if (fromUrl) return fromUrl;

  if (isBizuplyWhatsAppHost(window.location.hostname)) {
    return resolvePreferredLanguage({ allowBrowser: false });
  }

  return resolvePreferredLanguage({ allowBrowser: true });
}

const languageDetector = new LanguageDetector();
languageDetector.addDetector(browserGeoDetector);

const SUPPORTED = new Set(["en", "he", "es", "pt-BR", "ar"]);
const fullLocales = new Set();
const partialLocales = new Set();

function isMarketingHomepage() {
  if (typeof window === "undefined") return false;
  return splitMarketingLocale(window.location.pathname).path === "/";
}

async function importFullLocale(code) {
  switch (code) {
    case "he":
      return (await import("./locales/he.json")).default;
    case "es":
      return (await import("./locales/es.json")).default;
    case "pt-BR":
      return (await import("./locales/pt-BR.json")).default;
    case "ar":
      return (await import("./locales/ar.json")).default;
    default:
      return (await import("./locales/en.json")).default;
  }
}

async function importMarketingLocale(code) {
  switch (code) {
    case "he":
      return (await import("./locales/marketing/he.json")).default;
    case "es":
      return (await import("./locales/marketing/es.json")).default;
    case "pt-BR":
      return (await import("./locales/marketing/pt-BR.json")).default;
    case "ar":
      return (await import("./locales/marketing/ar.json")).default;
    default:
      return (await import("./locales/marketing/en.json")).default;
  }
}

async function packFullLocale(code, messages) {
  const extras = await import("./localeDashboardExtras");
  return extras.packDashboardLocale(code, messages);
}

function supportedLocale(code) {
  return SUPPORTED.has(code) ? code : FALLBACK_LANGUAGE;
}

export async function ensureLocale(code) {
  const language = supportedLocale(code);
  if (fullLocales.has(language)) return language;
  const upgrading = partialLocales.has(language);
  const messages = await importFullLocale(language);
  i18n.addResourceBundle(language, "translation", await packFullLocale(language, messages), true, true);
  fullLocales.add(language);
  partialLocales.add(language);
  if (upgrading && i18n.language === language) i18n.emit("languageChanged", language);
  return language;
}

export async function ensureMarketingLocale(code) {
  const language = supportedLocale(code);
  if (fullLocales.has(language) || partialLocales.has(language)) return language;
  const messages = await importMarketingLocale(language);
  i18n.addResourceBundle(language, "translation", messages, true, true);
  partialLocales.add(language);
  return language;
}

export function routeUsesMarketingCopy(pathname) {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  if (isBizuplyTravelHost(host) || isBizuplyWhatsAppHost(host)) return false;
  const current = pathname || window.location.pathname;
  if (isAppRoutePath(current)) return false;
  // The slim marketing pack covers the homepage. Privacy, terms, about,
  // contact, pricing, and solutions still live in the full dictionary.
  // Loading that pack only when one of those pages opens keeps the homepage
  // small without showing raw translation keys.
  return splitMarketingLocale(current).path === "/";
}

export async function ensureRouteLocale(code, pathname) {
  const path = pathname || (typeof window !== "undefined" ? window.location.pathname : "/");
  if (routeUsesMarketingCopy(path)) return ensureMarketingLocale(code);
  return ensureLocale(code);
}

/** Homepage can render from the slim marketing pack. Legal pages need the full dictionary. */
export function routeLocaleReady(code, pathname) {
  const language = supportedLocale(code);
  const path = pathname || (typeof window !== "undefined" ? window.location.pathname : "/");
  if (routeUsesMarketingCopy(path)) {
    return fullLocales.has(language) || partialLocales.has(language);
  }
  return fullLocales.has(language);
}

const initialLanguage = bootLanguage();

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources: {},
    lng: initialLanguage,

    fallbackLng: FALLBACK_LANGUAGE,
    supportedLngs: [...SUPPORTED_LANGUAGES],
    nonExplicitSupportedLngs: false,

    interpolation: {
      escapeValue: false,
    },

    detection: {
      order: ["browserGeo"],
      caches: [],
    },

    // Keep pt-BR as a regional locale instead of collapsing to "pt".
    load: "currentOnly",
    cleanCode: false,

    // Guided-demo QA: surface missing keys instead of silently looking like English.
    missingKeyHandler: (lngs, _ns, key) => {
      if (typeof window === "undefined") return;
      try {
        if (sessionStorage.getItem("guidedDemo.active") !== "1") return;
      } catch {
        return;
      }
      const lng = Array.isArray(lngs) ? lngs[0] : lngs;
      if (!lng || String(lng).startsWith("en")) return;
      // eslint-disable-next-line no-console
      console.warn(`[guided-demo-i18n] missing key ${key} for locale ${lng}`);
    },
  });

i18n.on("languageChanged", (lng) => {
  const demoLocale = readGuidedDemoLocaleLock();
  if (demoLocale && lng !== demoLocale) {
    // eslint-disable-next-line no-console
    console.warn(`[guided-demo-i18n] blocked language change ${lng} → demo locale ${demoLocale}`);
    void i18n.changeLanguage(demoLocale);
    return;
  }
  applyDocumentLocale(lng);
  if (typeof window === "undefined" || !lng || lng === "he") return;
  const path = window.location.pathname || "";
  const needsTemplateCopy = /site-builder|automations|template-preview|website-studio/.test(path);
  if (!needsTemplateCopy) return;
  void import("./templateCopy").then((mod) => mod.ensureTemplateLexicon(lng));
});

{
  const demoLocale = readGuidedDemoLocaleLock();
  if (demoLocale && i18n.language !== demoLocale) void i18n.changeLanguage(demoLocale);
  else applyDocumentLocale(i18n.language);
}

export async function bootstrapI18n() {
  if (import.meta.env.MODE === "test") {
    await Promise.all(["en", "he", "es", "pt-BR", "ar"].map((code) => ensureLocale(code)));
  } else if (isMarketingHomepage() || routeUsesMarketingCopy()) {
    await ensureMarketingLocale(initialLanguage);
  } else {
    await ensureLocale(initialLanguage);
    // Missing keys must resolve to English, never to the raw key. The English
    // bundle is the fallback, so it has to be loaded even when the UI is not.
    if (initialLanguage !== FALLBACK_LANGUAGE) await ensureLocale(FALLBACK_LANGUAGE);
  }
  // Explicit /he|/es|/ar|/pt-br path wins over a stale manual preference so
  // marketing pages like /he/partners do not hydrate as English.
  const explicitEnglish = typeof window !== "undefined" && explicitEnglishAliasPage();
  const fromUrl = explicitEnglish || typeof window === "undefined" ? null : explicitLanguageFromUrl();
  const manual = explicitEnglish || typeof window === "undefined" ? null : getManualLanguageChoice();
  const target = fromUrl || manual || initialLanguage;
  if (i18n.language !== target) await i18n.changeLanguage(target);
}

export const i18nReady = bootstrapI18n();

export default i18n;
