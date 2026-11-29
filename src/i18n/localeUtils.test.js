import { describe, it, expect, afterEach, beforeEach } from "vitest";
import {
  DEFAULT_LANGUAGE,
  FALLBACK_LANGUAGE,
  LANGUAGE_COOKIE,
  MANUAL_LANG_FLAG,
  applyLanguageFromUrl,
  appLocalePath,
  explicitEnglishAliasPage,
  explicitLanguageFromUrl,
  coerceSupportedLanguage,
  getHtmlLang,
  getIntlLocale,
  getManualLanguageChoice,
  getTextDirection,
  isHebrewLanguage,
  isRtlLanguage,
  languageFromCountry,
  languageFromUrl,
  normalizeLanguage,
  resolvePreferredLanguage,
  setSessionLanguageOverride,
} from "./localeUtils";
import { detectLanguageFromNavigator, languageFromBrowserLocale } from "./languages";

describe("locale direction helpers", () => {
  it("treats Hebrew and Arabic as RTL", () => {
    expect(getTextDirection("he")).toBe("rtl");
    expect(getTextDirection("ar")).toBe("rtl");
    expect(getHtmlLang("he")).toBe("he");
    expect(getHtmlLang("ar")).toBe("ar");
    expect(isRtlLanguage("he")).toBe(true);
    expect(isRtlLanguage("ar")).toBe(true);
    expect(isHebrewLanguage("he")).toBe(true);
  });

  it("treats English, Spanish and Brazilian Portuguese as LTR", () => {
    expect(getTextDirection("en")).toBe("ltr");
    expect(getTextDirection("es")).toBe("ltr");
    expect(getTextDirection("pt-BR")).toBe("ltr");
    expect(getHtmlLang("pt-BR")).toBe("pt-BR");
    expect(getIntlLocale("pt-BR")).toBe("pt-BR");
    expect(isRtlLanguage("en")).toBe(false);
  });
});

describe("language normalization", () => {
  it("falls back to English when empty", () => {
    expect(DEFAULT_LANGUAGE).toBe("en");
    expect(FALLBACK_LANGUAGE).toBe("en");
    expect(coerceSupportedLanguage("")).toBe("en");
    expect(normalizeLanguage("")).toBeNull();
  });

  it("preserves Brazilian Portuguese and rejects generic Portuguese", () => {
    expect(normalizeLanguage("pt-BR")).toBe("pt-BR");
    expect(normalizeLanguage("pt-br")).toBe("pt-BR");
    expect(normalizeLanguage("pt_BR")).toBe("pt-BR");
    expect(normalizeLanguage("pt")).toBeNull();
    expect(normalizeLanguage("pt-PT")).toBeNull();
    expect(coerceSupportedLanguage("pt-PT")).toBe("en");
  });

  it("maps browser locale prefixes", () => {
    expect(languageFromBrowserLocale("es-MX")).toBe("es");
    expect(languageFromBrowserLocale("he-IL")).toBe("he");
    expect(languageFromBrowserLocale("ar-AE")).toBe("ar");
    expect(languageFromBrowserLocale("en-US")).toBe("en");
    expect(languageFromBrowserLocale("fr-FR")).toBeNull();
  });
});

describe("country language mapping", () => {
  it("maps first-visit countries", () => {
    expect(languageFromCountry("IL")).toBe("he");
    expect(languageFromCountry("BR")).toBe("pt-BR");
    expect(languageFromCountry("AE")).toBe("ar");
    expect(languageFromCountry("MX")).toBe("es");
    expect(languageFromCountry("ES")).toBe("es");
    expect(languageFromCountry("US")).toBe("en");
    expect(languageFromCountry("GB")).toBe("en");
    expect(languageFromCountry("IE")).toBe("en");
    expect(languageFromCountry("Israel")).toBe("he");
    expect(languageFromCountry("United States")).toBe("en");
    expect(languageFromCountry("United Kingdom")).toBe("en");
    expect(languageFromCountry("DE")).toBeNull();
    expect(languageFromCountry("")).toBeNull();
    expect(languageFromCountry("XX")).toBeNull();
  });
});

describe("priority resolution", () => {
  beforeEach(() => {
    localStorage.clear();
    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.split("=")[0].trim();
      if (name) document.cookie = `${name}=; Path=/; Max-Age=0`;
    });
  });

  it("prefers an explicit local selection over geo and browser", () => {
    setSessionLanguageOverride("es");
    expect(getManualLanguageChoice()).toBe("es");
    expect(
      resolvePreferredLanguage({
        accountLanguage: null,
        allowBrowser: true,
      })
    ).toBe("es");
  });

  it("prefers a manual choice over the account language and the business country", () => {
    setSessionLanguageOverride("he");
    expect(
      resolvePreferredLanguage({
        accountLanguage: "ar",
        businessCountry: "US",
        allowBrowser: true,
      })
    ).toBe("he");
  });

  it("uses the business country when nobody chose a language", () => {
    expect(resolvePreferredLanguage({ businessCountry: "IL", allowBrowser: true })).toBe("he");
    expect(resolvePreferredLanguage({ businessCountry: "United States", allowBrowser: true })).toBe("en");
    expect(resolvePreferredLanguage({ businessCountry: "United Kingdom", allowBrowser: true })).toBe("en");
    expect(resolvePreferredLanguage({ businessCountry: "DE", hasBusiness: true, allowBrowser: true })).toBe("en");
  });

  it("ignores a visitor geo cookie when resolving language", () => {
    document.cookie = "bizuply_geo_lang=he; Path=/";
    expect(resolvePreferredLanguage({ allowBrowser: false })).toBe("en");
  });
});

describe("languageFromUrl", () => {
  const originalSearch = window.location.search;

  beforeEach(() => {
    localStorage.clear();
    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.split("=")[0].trim();
      if (name) document.cookie = `${name}=; Path=/; Max-Age=0`;
    });
  });

  afterEach(() => {
    window.history.replaceState({}, "", `/${originalSearch || ""}`);
  });

  it("returns null when lang is missing", () => {
    window.history.replaceState({}, "", "/login");
    expect(languageFromUrl()).toBeNull();
  });

  it("accepts supported locales including pt-BR and ar", () => {
    window.history.replaceState({}, "", "/login?lang=en");
    expect(languageFromUrl()).toBe("en");
    window.history.replaceState({}, "", "/?lang=he");
    expect(languageFromUrl()).toBe("he");
    window.history.replaceState({}, "", "/?lang=pt-BR");
    expect(languageFromUrl()).toBe("pt-BR");
    window.history.replaceState({}, "", "/?lang=ar");
    expect(languageFromUrl()).toBe("ar");
    window.history.replaceState({}, "", "/?lang=es");
    expect(languageFromUrl()).toBe("es");
  });

  it("ignores unsupported lang values", () => {
    window.history.replaceState({}, "", "/?lang=fr");
    expect(languageFromUrl()).toBeNull();
    window.history.replaceState({}, "", "/?lang=pt");
    expect(languageFromUrl()).toBeNull();
  });

  it("does not persist a language when the query is absent", () => {
    window.history.replaceState({}, "", "/login");
    localStorage.removeItem(MANUAL_LANG_FLAG);
    expect(applyLanguageFromUrl()).toBeNull();
    expect(getManualLanguageChoice()).toBeNull();
  });

  it("ignores leftover lang=en and keeps a saved choice", () => {
    setSessionLanguageOverride("he");
    window.history.replaceState({}, "", "/login?lang=en");
    expect(explicitLanguageFromUrl()).toBeNull();
    expect(applyLanguageFromUrl()).toBeNull();
    expect(getManualLanguageChoice()).toBe("he");
    expect(
      resolvePreferredLanguage({
        accountLanguage: "en",
        businessCountry: "US",
        allowBrowser: true,
      })
    ).toBe("he");
  });

  it("treats a non-English lang query as an explicit choice", () => {
    window.history.replaceState({}, "", "/login?lang=he");
    expect(applyLanguageFromUrl()).toBe("he");
    expect(getManualLanguageChoice()).toBe("he");
    expect(resolvePreferredLanguage({ accountLanguage: "en", businessCountry: "US" })).toBe("he");
  });

  it("does not let a /he app prefix overwrite a saved language", () => {
    setSessionLanguageOverride("es");
    window.history.replaceState({}, "", "/he/business/biz/dashboard");
    expect(languageFromUrl()).toBeNull();
    expect(explicitLanguageFromUrl()).toBeNull();
    expect(applyLanguageFromUrl()).toBeNull();
    expect(getManualLanguageChoice()).toBe("es");
    expect(resolvePreferredLanguage({ accountLanguage: "en", businessCountry: "IL" })).toBe("es");
  });

  it("still treats a Hebrew marketing path as a language choice", () => {
    window.history.replaceState({}, "", "/he/pricing");
    expect(languageFromUrl()).toBe("he");
  });

  it("keeps an English alias page in English and leaves the saved choice", () => {
    setSessionLanguageOverride("he");
    window.history.replaceState({}, "", "/pricing");
    sessionStorage.setItem("bizuply_explicit_en", "/pricing");
    expect(explicitEnglishAliasPage()).toBe(true);
    expect(resolvePreferredLanguage({ accountLanguage: "he", businessCountry: "IL" })).toBe("en");
    expect(getManualLanguageChoice()).toBe("he");
  });
});

describe("explicit preference persistence", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("stores the choice in localStorage and a durable cookie", () => {
    setSessionLanguageOverride("pt-BR");
    expect(localStorage.getItem(MANUAL_LANG_FLAG)).toBe("pt-BR");
    expect(document.cookie).toContain(`${LANGUAGE_COOKIE}=pt-BR`);
    expect(getManualLanguageChoice()).toBe("pt-BR");
  });

  it("rewrites an app prefix to the chosen language and leaves marketing paths", () => {
    expect(appLocalePath("/he/business/biz/dashboard", "en")).toBe("/business/biz/dashboard");
    expect(appLocalePath("/business/biz/dashboard/crm", "es")).toBe("/es/business/biz/dashboard/crm");
    expect(appLocalePath("/business/biz/dashboard", "pt-BR")).toBe("/pt-br/business/biz/dashboard");
    expect(appLocalePath("/he/business/biz/dashboard", "ar")).toBe("/ar/business/biz/dashboard");
    expect(appLocalePath("/he/pricing", "en")).toBeNull();
    expect(appLocalePath("/es/admin/users", "es")).toBe("/admin/users");
    expect(appLocalePath("/admin/dashboard", "pt-BR")).toBe("/admin/dashboard");
  });

  it("does not treat a marketing language cookie as a user choice", () => {
    document.cookie = `${LANGUAGE_COOKIE}=he; Path=/`;
    expect(getManualLanguageChoice()).toBeNull();
    expect(resolvePreferredLanguage({ accountLanguage: "es", businessCountry: "IL" })).toBe("es");
  });

  it("does not let geo override an explicit local selection", () => {
    setSessionLanguageOverride("en");
    document.cookie = "bizuply_geo_lang=he; Path=/";
    expect(
      resolvePreferredLanguage({
        accountLanguage: null,
        allowBrowser: true,
      })
    ).toBe("en");
  });
});
