import crawl from "./publicScannerCrawl.json" with { type: "json" };
import { marketingLocaleMeta, splitMarketingLocale } from "./localePathCore.mjs";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function isPublicScannerPath(pathname) {
  return splitMarketingLocale(pathname).path === "/seo-scanner";
}

export function publicScannerCopy(pathname) {
  if (!isPublicScannerPath(pathname)) return null;
  const { locale, path } = splitMarketingLocale(pathname);
  const copy = crawl[locale] || crawl.en;
  return { locale, path, ...copy, title: `${copy.product} | Bizuply`, description: copy.marketLead };
}

export function publicScannerPrerender(pathname) {
  const copy = publicScannerCopy(pathname);
  if (!copy) return null;
  const language = marketingLocaleMeta(copy.locale);
  const cards = ["what", "how", "report", "seo", "geo", "aeo"]
    .map((key) => `<h2>${escapeHtml(copy[key])}</h2><p>${escapeHtml(copy[`${key}Body`])}</p>`)
    .join("");
  return {
    lang: language.htmlLang,
    dir: language.dir,
    inner: `<h1>${escapeHtml(copy.marketTitle)}</h1><p>${escapeHtml(copy.marketLead)}</p><p>${escapeHtml(copy.url)}</p><p>${escapeHtml(copy.scanCta)}</p>${cards}<h2>${escapeHtml(copy.limits)}</h2><p>${escapeHtml(copy.limitsBody)}</p>`,
  };
}
