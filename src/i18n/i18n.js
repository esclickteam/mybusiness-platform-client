import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import clubEn from "./locales/club/en.json";
import clubHe from "./locales/club/he.json";
import clubEs from "./locales/club/es.json";
import clubPtBR from "./locales/club/pt-BR.json";
import clubAr from "./locales/club/ar.json";
import { saasMarketCopy } from "./saasMarketplace";
import { withWhatsappPerformance } from "./whatsappPerformanceCopy";
import { withMetaCostCopy } from "./metaCostCopy";
import {
  FALLBACK_LANGUAGE,
  applyDocumentLocale,
  applyLanguageFromUrl,
  explicitEnglishAliasPage,
  explicitLanguageFromUrl,
  getManualLanguageChoice,
  resolvePreferredLanguage,
} from "./localeUtils";
import { isAdminRoutePath, splitMarketingLocale } from "../lib/localePathCore.mjs";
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

const CLUB = { en: clubEn, he: clubHe, es: clubEs, "pt-BR": clubPtBR, ar: clubAr };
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

function packLocale(code, messages) {
  return withMetaCostCopy(
    withWhatsappPerformance(
      { ...messages, club: CLUB[code] || clubEn, saasMarket: saasMarketCopy[code] || saasMarketCopy.en },
      code
    ),
    code
  );
}

function supportedLocale(code) {
  return CLUB[code] ? code : FALLBACK_LANGUAGE;
}

export async function ensureLocale(code) {
  const language = supportedLocale(code);
  if (fullLocales.has(language)) return language;
  const upgrading = partialLocales.has(language);
  const messages = await importFullLocale(language);
  i18n.addResourceBundle(language, "translation", packLocale(language, messages), true, true);
  fullLocales.add(language);
  partialLocales.add(language);
  if (upgrading && i18n.language === language) i18n.emit("languageChanged", language);
  return language;
}

export async function ensureMarketingLocale(code) {
  const language = supportedLocale(code);
  if (fullLocales.has(language) || partialLocales.has(language)) return language;
  const messages = await importMarketingLocale(language);
  i18n.addResourceBundle(language, "translation", packLocale(language, messages), true, true);
  partialLocales.add(language);
  return language;
}

function scheduleFullLocale(language) {
  if (typeof window === "undefined" || fullLocales.has(language)) return;
  const run = () => { void ensureLocale(language); };
  window.addEventListener("pointerdown", run, { once: true, capture: true });
  const start = () => {
    if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 2500 });
    else window.setTimeout(run, 1200);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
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
});

{
  const demoLocale = readGuidedDemoLocaleLock();
  if (demoLocale && i18n.language !== demoLocale) void i18n.changeLanguage(demoLocale);
  else applyDocumentLocale(i18n.language);
}

export async function bootstrapI18n() {
  if (import.meta.env.MODE === "test") {
    await Promise.all(["en", "he", "es", "pt-BR", "ar"].map((code) => ensureLocale(code)));
  } else if (isMarketingHomepage()) {
    await ensureMarketingLocale(initialLanguage);
    scheduleFullLocale(initialLanguage);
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
