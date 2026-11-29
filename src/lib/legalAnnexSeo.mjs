/**
 * Public legal annex documents. These pages already exist in the app.
 * The marketing edge must serve them, and an unknown slug must stay a 404.
 */

import en from "../legal-annex/en.json" with { type: "json" };
import he from "../legal-annex/he.json" with { type: "json" };
import es from "../legal-annex/es.json" with { type: "json" };
import pt from "../legal-annex/pt-BR.json" with { type: "json" };
import ar from "../legal-annex/ar.json" with { type: "json" };
import registry from "../legal-annex/subprocessors.registry.json" with { type: "json" };
import { registryDisplay } from "../legal-annex/registryDisplay.ts";
import { marketingLocaleMeta, splitMarketingLocale } from "./localePathCore.mjs";

const packs = { en, he, es, "pt-BR": pt, ar };

export const LEGAL_ANNEX_IDS = ["partner", "dpa", "subprocessors", "transfers", "use", "ai", "subscriptions"];
export const LEGAL_ANNEX_PATHS = LEGAL_ANNEX_IDS.map((id) => `/legal/${id}`);

export function legalAnnexId(pathname) {
  const { path } = splitMarketingLocale(pathname);
  const match = /^\/legal\/([a-z]+)$/.exec(path);
  if (!match || !LEGAL_ANNEX_IDS.includes(match[1])) return "";
  return match[1];
}

function metaDescription(paragraph) {
  const text = String(paragraph || "").replace(/\s+/g, " ").trim();
  const dot = text.indexOf(". ");
  const sentence = dot > 0 ? text.slice(0, dot + 1) : text;
  if (sentence.length <= 180) return sentence;
  const cut = sentence.slice(0, 157);
  const space = cut.lastIndexOf(" ");
  return `${(space > 80 ? cut.slice(0, space) : cut).trimEnd()}...`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function legalAnnexCopy(pathname) {
  const id = legalAnnexId(pathname);
  if (!id) return null;
  const { locale, path } = splitMarketingLocale(pathname);
  const entry = (packs[locale] || packs.en).docs[id];
  if (!entry) return null;
  return {
    id,
    locale,
    path,
    title: entry.title,
    paragraphs: entry.paragraphs,
    description: metaDescription(entry.paragraphs[0]),
  };
}

export function legalAnnexPrerender(pathname) {
  const copy = legalAnnexCopy(pathname);
  if (!copy) return null;
  const meta = marketingLocaleMeta(copy.locale);
  const paragraphs = copy.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("");
  let table = "";
  if (copy.id === "subprocessors") {
    const rows = registry.rows.map((row) => {
      const shown = registryDisplay(copy.locale, row);
      return `<tr><th>${escapeHtml(row.provider)}</th><td><p>${escapeHtml(shown.service)}</p><p>${escapeHtml(shown.status)}</p><p>${escapeHtml(shown.region)}</p><p><a href="${escapeHtml(row.dpa)}">${escapeHtml(row.dpa)}</a></p></td></tr>`;
    }).join("");
    table = `<table><caption>${escapeHtml(registry.checkedOn)}</caption><tbody>${rows}</tbody></table>`;
  }
  return {
    lang: meta.htmlLang,
    dir: meta.dir,
    inner: `<h1>${escapeHtml(copy.title)}</h1>${paragraphs}${table}`,
  };
}
