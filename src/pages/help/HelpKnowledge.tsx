import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronDown, Search } from "lucide-react";
import { HELP_CHROME } from "./library/chrome";
import { articleSearchText, readArticle } from "./library";
import { HELP_FIGURES, HELP_UPDATED_ISO, helpLocale, type HelpLocale } from "./library/types";
import type { ProductHelpCategory, ProductHelpCategoryId } from "./productHelpAccess";
import "./helpKnowledge.css";

function formatUpdated(locale: HelpLocale) {
  const tag = locale === "pt-BR" ? "pt-BR" : locale;
  return new Intl.DateTimeFormat(tag, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jerusalem",
  }).format(new Date(`${HELP_UPDATED_ISO}T12:00:00+02:00`));
}

export function HelpSidebar({
  categories,
  basePath,
  activeCategory,
  activeGuide,
  locale,
}: {
  categories: ProductHelpCategory[];
  basePath: string;
  activeCategory?: string;
  activeGuide?: string;
  locale: HelpLocale;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(() => typeof window === "undefined" || window.matchMedia("(min-width: 861px)").matches);
  const [openCategory, setOpenCategory] = useState(activeCategory || categories[0]?.id || "");

  return (
    <aside className={`kb-side${open ? "" : " is-collapsed"}`} aria-label={t("helpCenter.title")}>
      <button type="button" className="kb-menu kb-cat" onClick={() => setOpen((value) => !value)}>
        {t("helpCenter.browseByTopic")}
        <ChevronDown size={16} />
      </button>
      <div className="kb-tree">
        {categories.map((category) => {
          const expanded = openCategory === category.id;
          return (
            <div key={category.id}>
              <button
                type="button"
                className={`kb-cat${expanded ? " is-on" : ""}`}
                aria-expanded={expanded}
                onClick={() => setOpenCategory(expanded ? "" : category.id)}
              >
                {t(`helpCenter.product.categories.${category.id}.title`)}
                <ChevronDown size={16} />
              </button>
              {expanded ? (
                <ul className="kb-guides">
                  {category.guides.map((guide) => {
                    const copy = readArticle(locale, category.id, guide.id);
                    return (
                      <li key={guide.id}>
                        <Link
                          className={activeGuide === guide.id && activeCategory === category.id ? "is-on" : ""}
                          to={`${basePath}/${category.id}/${guide.id}`}
                        >
                          {copy?.title || guide.id}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>
    </aside>
  );
}

export function HelpSearch({
  categories,
  basePath,
  locale,
}: {
  categories: ProductHelpCategory[];
  basePath: string;
  locale: HelpLocale;
}) {
  const { t } = useTranslation();
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const suggestions = useMemo(() => {
    const query = term.trim().toLowerCase();
    if (query.length < 1) return [];
    return categories
      .flatMap((category) =>
        category.guides.map((guide) => {
          const copy = readArticle(locale, category.id, guide.id);
          if (!copy) return null;
          const haystack = articleSearchText(copy).toLowerCase();
          if (!query.split(/\s+/).every((part) => haystack.includes(part))) return null;
          return {
            key: `${category.id}/${guide.id}`,
            title: copy.title,
            summary: copy.summary,
            href: `${basePath}/${category.id}/${guide.id}`,
          };
        })
      )
      .filter((item): item is { key: string; title: string; summary: string; href: string } => Boolean(item))
      .slice(0, 8);
  }, [basePath, categories, locale, term]);

  return (
    <div className="kb-search">
      <label className="help-search relative flex items-center border border-[rgba(37,65,245,0.16)] bg-white">
        <Search size={18} className="pointer-events-none absolute end-4 text-slate-400" />
        <input
          value={term}
          onChange={(event) => {
            setTerm(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 180)}
          placeholder={t("helpCenter.searchPlaceholder")}
          aria-label={t("helpCenter.searchAria")}
          className="h-14 w-full bg-transparent pe-12 ps-4 text-sm font-semibold outline-none"
        />
      </label>
      {open && suggestions.length > 0 ? (
        <div className="kb-suggest" role="listbox">
          {suggestions.map((item) => (
            <Link key={item.key} to={item.href} onMouseDown={(event) => event.preventDefault()}>
              <strong>{item.title}</strong>
              <span className="mt-1 block text-sm text-slate-500">{item.summary}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function GuideFeedback({ guideKey, locale }: { guideKey: string; locale: HelpLocale }) {
  const chrome = HELP_CHROME[locale];
  const storageKey = `bizuply-help-feedback:${guideKey}`;
  const [value, setValue] = useState<"yes" | "no" | null>(() => {
    if (typeof window === "undefined") return null;
    const stored = window.localStorage.getItem(storageKey);
    return stored === "yes" || stored === "no" ? stored : null;
  });

  function choose(next: "yes" | "no") {
    window.localStorage.setItem(storageKey, next);
    setValue(next);
  }

  return (
    <div className="kb-feedback" aria-live="polite">
      <p className="m-0 font-black">{chrome.helpful}</p>
      <button type="button" className={value === "yes" ? "is-on" : ""} onClick={() => choose("yes")}>
        {chrome.yes}
      </button>
      <button type="button" className={value === "no" ? "is-on" : ""} onClick={() => choose("no")}>
        {chrome.no}
      </button>
      {value ? <span>{chrome.thanks}</span> : null}
    </div>
  );
}

export function HelpArticleBody({
  categories,
  categoryId,
  guideId,
  basePath,
}: {
  categories: ProductHelpCategory[];
  categoryId: string;
  guideId: string;
  basePath: string;
}) {
  const { t, i18n } = useTranslation();
  const locale = helpLocale(i18n.language);
  const chrome = HELP_CHROME[locale];
  const copy = readArticle(locale, categoryId, guideId);
  const category = categories.find((item) => item.id === categoryId);
  const index = category?.guides.findIndex((guide) => guide.id === guideId) ?? -1;
  const previous = index > 0 ? category?.guides[index - 1] : undefined;
  const next = index >= 0 && category && index < category.guides.length - 1 ? category.guides[index + 1] : undefined;
  const figure = HELP_FIGURES[categoryId as ProductHelpCategoryId]?.[locale === "he" || locale === "ar" ? "he" : "en"];

  if (!copy || !category) return null;

  const related = copy.related
    .map((id) => {
      const [relatedCategory, relatedGuide] = id.includes("/") ? id.split("/") : [categoryId, id];
      const visible = categories.some((item) => item.id === relatedCategory && item.guides.some((guide) => guide.id === relatedGuide));
      const relatedCopy = visible ? readArticle(locale, relatedCategory, relatedGuide) : null;
      if (!relatedCopy) return null;
      return { href: `${basePath}/${relatedCategory}/${relatedGuide}`, title: relatedCopy.title, summary: relatedCopy.summary };
    })
    .filter((item): item is { href: string; title: string; summary: string } => Boolean(item));

  const sections = [
    ["purpose", chrome.purpose],
    ["before", chrome.before],
    ["steps", chrome.steps],
    ["settings", chrome.settings],
    ["example", chrome.example],
    ["tips", chrome.tips],
    ["mistakes", chrome.mistakes],
    ["faq", chrome.faq],
  ] as const;
  const [top, right, bottom, left] = (figure?.mark || "0 0 0 0").split(" ");

  return (
    <article className="kb-article">
      <nav aria-label={t("helpCenter.title")} className="mb-4 text-sm text-slate-500">
        <Link to={basePath}>{t("helpCenter.title")}</Link>
        <span aria-hidden="true"> / </span>
        <Link to={`${basePath}/${category.id}`}>{t(`helpCenter.product.categories.${category.id}.title`)}</Link>
        <span aria-hidden="true"> / </span>
        <span>{copy.title}</span>
      </nav>
      <p className="kb-kicker">{t(`helpCenter.product.categories.${category.id}.title`)}</p>
      <h1>{copy.title}</h1>
      <p className="kb-meta">
        {chrome.updated}{" "}
        <time dateTime={HELP_UPDATED_ISO}>{formatUpdated(locale)}</time>
      </p>
      <p>{copy.summary}</p>
      <div className="kb-body">
        <div>
          <h2 id="purpose">{chrome.purpose}</h2>
          <p>{copy.purpose}</p>
          <h2 id="before">{chrome.before}</h2>
          <ul className="kb-list">
            {copy.before.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h2 id="steps">{chrome.steps}</h2>
          <ol className="kb-steps">
            {copy.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {figure ? (
            <figure className="kb-figure">
              <div className="kb-shot">
                <img src={figure.src} alt={chrome.figure} className={`crop-${figure.crop}`} />
                <span className="kb-mark" style={{ top, right, bottom, left }} />
              </div>
              <figcaption>
                {chrome.figure}. {chrome.demoNote}
              </figcaption>
            </figure>
          ) : null}
          <h2 id="settings">{chrome.settings}</h2>
          <ul className="kb-list">
            {copy.settings.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h2 id="example">{chrome.example}</h2>
          <p>{copy.example}</p>
          <div className="kb-callout" id="tips">
            <strong>{chrome.tips}</strong>
            {copy.tip}
          </div>
          <div className="kb-callout warn" id="mistakes">
            <strong>{chrome.mistakes}</strong>
            {copy.warning}
          </div>
          <h2 id="faq">{chrome.faq}</h2>
          <div className="kb-faq">
            {copy.faq.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
          {related.length > 0 ? (
            <section className="kb-related" aria-label={chrome.related}>
              <h2>{chrome.related}</h2>
              {related.map((item) => (
                <Link key={item.href} to={item.href}>
                  <strong>{item.title}</strong>
                  <span className="mt-1 block text-sm text-slate-500">{item.summary}</span>
                </Link>
              ))}
            </section>
          ) : null}
          <nav className="kb-pager" aria-label={chrome.guides}>
            {previous ? (
              <Link to={`${basePath}/${category.id}/${previous.id}`}>
                <span className="text-xs font-black text-[#2541f5]">{chrome.previous}</span>
                <strong className="mt-1 block">{readArticle(locale, category.id, previous.id)?.title}</strong>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={`${basePath}/${category.id}/${next.id}`}>
                <span className="text-xs font-black text-[#2541f5]">{chrome.next}</span>
                <strong className="mt-1 block">{readArticle(locale, category.id, next.id)?.title}</strong>
              </Link>
            ) : null}
          </nav>
          <GuideFeedback key={`${category.id}/${guideId}`} guideKey={`${category.id}/${guideId}`} locale={locale} />
        </div>
        <nav className="kb-toc" aria-label={chrome.toc}>
          <strong>{chrome.toc}</strong>
          {sections.map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </article>
  );
}
