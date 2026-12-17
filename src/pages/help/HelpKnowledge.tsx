import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { HELP_CHROME } from "./library/chrome";
import { articleSearchText, readArticle } from "./library";
import { helpShot } from "./library/figures";
import { splitHelpText } from "./library/helpBidi";
import { HELP_UPDATED_ISO, helpLocale, type HelpLocale } from "./library/types";
import type { ProductHelpCategory } from "./productHelpAccess";
import "./helpKnowledge.css";

function helpDir(locale: HelpLocale): "rtl" | "ltr" {
  return locale === "he" || locale === "ar" ? "rtl" : "ltr";
}

function HelpInline({ text, isolate }: { text: string; isolate: boolean }) {
  return (
    <>
      {splitHelpText(text, isolate).map((part, index) =>
        part.latin ? (
          <bdi key={`${index}-${part.value}`} dir="ltr">
            {part.value}
          </bdi>
        ) : (
          <React.Fragment key={`${index}-t`}>{part.value}</React.Fragment>
        )
      )}
    </>
  );
}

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
  const [open, setOpen] = useState(() => typeof window === "undefined" || window.matchMedia("(min-width: 701px)").matches);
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
                          <HelpInline text={copy?.title || guide.id} isolate={helpDir(locale) === "rtl"} />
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
          dir={helpDir(locale)}
          onChange={(event) => {
            setTerm(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 180)}
          placeholder={t("helpCenter.searchPlaceholder")}
          aria-label={t("helpCenter.searchAria")}
          className="h-14 w-full bg-transparent pe-12 ps-4 text-start text-sm font-semibold outline-none"
        />
      </label>
      {open && suggestions.length > 0 ? (
        <div className="kb-suggest" role="listbox">
          {suggestions.map((item) => (
            <Link key={item.key} to={item.href} onMouseDown={(event) => event.preventDefault()}>
              <strong>
                <HelpInline text={item.title} isolate={helpDir(locale) === "rtl"} />
              </strong>
              <span className="mt-1 block text-sm text-slate-500">
                <HelpInline text={item.summary} isolate={helpDir(locale) === "rtl"} />
              </span>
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
  const figure = helpShot(locale, categoryId, guideId);
  const dir = helpDir(locale);
  const isolate = dir === "rtl";
  const Sep = dir === "rtl" ? ChevronLeft : ChevronRight;
  const BackIcon = dir === "rtl" ? ChevronRight : ChevronLeft;
  const ForwardIcon = dir === "rtl" ? ChevronLeft : ChevronRight;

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

  return (
    <article className="kb-article" dir={dir} lang={locale}>
      <nav aria-label={t("helpCenter.title")} className="kb-crumb text-sm text-slate-500">
        <Link to={basePath}>{t("helpCenter.title")}</Link>
        <Sep size={14} aria-hidden="true" />
        <Link to={`${basePath}/${category.id}`}>{t(`helpCenter.product.categories.${category.id}.title`)}</Link>
        <Sep size={14} aria-hidden="true" />
        <span>
          <HelpInline text={copy.title} isolate={isolate} />
        </span>
      </nav>
      <p className="kb-kicker">{t(`helpCenter.product.categories.${category.id}.title`)}</p>
      <h1>
        <HelpInline text={copy.title} isolate={isolate} />
      </h1>
      <p className="kb-meta">
        {chrome.updated}{" "}
        <time dateTime={HELP_UPDATED_ISO}>{formatUpdated(locale)}</time>
      </p>
      <p>
        <HelpInline text={copy.summary} isolate={isolate} />
      </p>
      <div className="kb-body">
        <div>
          <h2 id="purpose">{chrome.purpose}</h2>
          <p>
            <HelpInline text={copy.purpose} isolate={isolate} />
          </p>
          <h2 id="before">{chrome.before}</h2>
          <ul className="kb-list">
            {copy.before.map((item) => (
              <li key={item}>
                <HelpInline text={item} isolate={isolate} />
              </li>
            ))}
          </ul>
          <h2 id="steps">{chrome.steps}</h2>
          <ol className="kb-steps">
            {copy.steps.map((step) => (
              <li key={step}>
                <HelpInline text={step} isolate={isolate} />
              </li>
            ))}
          </ol>
          {figure ? (
            <figure className="kb-figure">
              <div className="kb-shot">
                <img src={figure.src} alt={chrome.figure} />
                {figure.mark.width === "18%" && figure.mark.left === "8%" ? null : (
                  <span
                    className="kb-mark"
                    style={{
                      top: figure.mark.top,
                      left: figure.mark.left,
                      width: figure.mark.width,
                      height: figure.mark.height,
                    }}
                  />
                )}
              </div>
              <figcaption>
                {chrome.figure}. {chrome.demoNote}
              </figcaption>
            </figure>
          ) : null}
          <h2 id="settings">{chrome.settings}</h2>
          <ul className="kb-list">
            {copy.settings.map((item) => (
              <li key={item}>
                <HelpInline text={item} isolate={isolate} />
              </li>
            ))}
          </ul>
          <h2 id="example">{chrome.example}</h2>
          <p>
            <HelpInline text={copy.example} isolate={isolate} />
          </p>
          <div className="kb-callout" id="tips">
            <strong>{chrome.tips}</strong>
            <HelpInline text={copy.tip} isolate={isolate} />
          </div>
          <div className="kb-callout warn" id="mistakes">
            <strong>{chrome.mistakes}</strong>
            <HelpInline text={copy.warning} isolate={isolate} />
          </div>
          <h2 id="faq">{chrome.faq}</h2>
          <div className="kb-faq">
            {copy.faq.map((item) => (
              <details key={item.q}>
                <summary>
                  <ChevronDown size={16} aria-hidden="true" />
                  <HelpInline text={item.q} isolate={isolate} />
                </summary>
                <p>
                  <HelpInline text={item.a} isolate={isolate} />
                </p>
              </details>
            ))}
          </div>
          {related.length > 0 ? (
            <section className="kb-related" aria-label={chrome.related}>
              <h2>{chrome.related}</h2>
              {related.map((item) => (
                <Link key={item.href} to={item.href}>
                  <strong>
                    <HelpInline text={item.title} isolate={isolate} />
                  </strong>
                  <span className="mt-1 block text-sm text-slate-500">
                    <HelpInline text={item.summary} isolate={isolate} />
                  </span>
                </Link>
              ))}
            </section>
          ) : null}
          <nav className="kb-pager" aria-label={chrome.guides}>
            {previous ? (
              <Link to={`${basePath}/${category.id}/${previous.id}`}>
                <span className="kb-pager-kicker text-xs font-black text-[#2541f5]">
                  <BackIcon size={16} aria-hidden="true" />
                  {chrome.previous}
                </span>
                <strong className="mt-1 block">
                  <HelpInline text={readArticle(locale, category.id, previous.id)?.title || ""} isolate={isolate} />
                </strong>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={`${basePath}/${category.id}/${next.id}`}>
                <span className="kb-pager-kicker text-xs font-black text-[#2541f5]">
                  {chrome.next}
                  <ForwardIcon size={16} aria-hidden="true" />
                </span>
                <strong className="mt-1 block">
                  <HelpInline text={readArticle(locale, category.id, next.id)?.title || ""} isolate={isolate} />
                </strong>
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
