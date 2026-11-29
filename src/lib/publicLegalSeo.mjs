/**
 * Crawlable privacy, terms, and accessibility pages.
 * The packs are the same objects as the locale files, so the edge HTML
 * matches the page a visitor reads. They are kept separate from the full
 * dictionaries so the edge bundle does not load the whole application.
 */

import packs from "./publicLegalPacks.json" with { type: "json" };
import { SCOPE, TERMS_CHAPTER } from "./complianceConsentCopy.ts";
import { LEGAL_ANNEX_PATHS } from "./legalAnnexSeo.mjs";
import { marketingLocaleMeta, marketingPublicUrl, splitMarketingLocale } from "./localePathCore.mjs";

const SKIP_BODY_KEYS = new Set(["metaTitle", "metaDescription", "seoTitle", "seoDesc"]);

export function publicLegalKind(pathname) {
  const { path } = splitMarketingLocale(pathname);
  if (path === "/privacy" || path === "/privacy-policy") return "privacy";
  if (path === "/terms") return "terms";
  if (path === "/accessibility") return "accessibility";
  return "";
}

export function publicLegalCanonicalPath(pathname) {
  const kind = publicLegalKind(pathname);
  if (kind === "privacy") return "/privacy";
  return kind ? `/${kind}` : "";
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function visible(value) {
  return String(value).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

function walk(value, html) {
  if (typeof value === "string") {
    const text = visible(value);
    if (text) html.push(`<p>${escapeHtml(text)}</p>`);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) walk(item, html);
    return;
  }
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    if (SKIP_BODY_KEYS.has(key)) continue;
    if (typeof child === "string" && (key === "title" || key === "h" || /^h\d+$/.test(key))) {
      const text = visible(child);
      if (text) html.push(`<h2>${escapeHtml(text)}</h2>`);
      continue;
    }
    walk(child, html);
  }
}

export function publicLegalMeta(pathname) {
  const kind = publicLegalKind(pathname);
  if (!kind) return null;
  const { locale } = splitMarketingLocale(pathname);
  const pack = (packs[locale] || packs.en)[kind];
  if (!pack) return null;
  const title = pack.metaTitle || pack.seoTitle || pack.title;
  const description = pack.metaDescription || pack.seoDesc || pack.intro || "";
  return {
    kind,
    locale,
    path: publicLegalCanonicalPath(pathname),
    title,
    description,
    crumb: pack.title,
  };
}

export function publicLegalPrerender(pathname) {
  const meta = publicLegalMeta(pathname);
  if (!meta) return null;
  const pack = (packs[meta.locale] || packs.en)[meta.kind];
  const html = [`<h1>${escapeHtml(visible(pack.title))}</h1>`];
  walk(pack, html);
  if (meta.kind === "privacy") {
    const scope = SCOPE[meta.locale] || SCOPE.en;
    const signature = TERMS_CHAPTER[meta.locale]?.blocks?.[10]?.p || TERMS_CHAPTER.en.blocks[10].p;
    html.push(`<h2>Bizuply Compliance AI</h2>`);
    html.push(`<p>${escapeHtml(scope)}</p>`);
    for (const paragraph of signature) html.push(`<p>${escapeHtml(paragraph)}</p>`);
  }
  const links = ["/privacy", "/terms", "/accessibility", ...LEGAL_ANNEX_PATHS]
    .map((href) => {
      const url = marketingPublicUrl(href, meta.locale);
      return `<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>`;
    })
    .join("");
  html.push(`<nav>${links}</nav>`);
  const language = marketingLocaleMeta(meta.locale);
  return { lang: language.htmlLang, dir: language.dir, inner: html.join("") };
}
