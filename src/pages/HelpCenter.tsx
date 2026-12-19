import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  BookOpen,
  Bot,
  ChevronLeft,
  HelpCircle,
  Mail,
  Globe,
  Megaphone,
  MessageCircle,
  Search,
  Sparkles,
  UsersRound,
  Workflow,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useLocaleDir } from "../hooks/useLocaleDir";
import { HelpSidebar } from "./help/HelpKnowledge";
import { articleSearchText, readArticle } from "./help/library";
import { helpLocale } from "./help/library/types";
import {
  type HelpAccessUser,
  type ProductHelpCategoryId,
  visibleProductHelp,
} from "./help/productHelpAccess";
import "./helpHub.css";
import "./help/helpKnowledge.css";

type AuthUser = {
  businessId?: string | number;
  [key: string]: unknown;
};

type AuthContextValue = {
  user?: AuthUser | null;
};

type ArticleItem = {
  id: string;
  title: string;
  description: string;
  url: string;
  icon: React.ElementType;
  keywords: string[];
  steps: string[];
};

type FaqCategoryItem = {
  id: ProductHelpCategoryId;
  title: string;
  description: string;
  path: string;
  icon: React.ElementType;
  keywords: string[];
};

const CATEGORY_ICONS: Record<ProductHelpCategoryId, React.ElementType> = {
  crm: UsersRound,
  automations: Workflow,
  whatsapp: MessageCircle,
  meta: Megaphone,
  websites: Globe,
};

type QuickAction = {
  label: string;
  query: string;
  icon?: React.ElementType;
};

function normalizeForSearch(text: string) {
  return text
    .toLowerCase()
    .replace(/[\u0591-\u05c7]/g, "")
    .replace(/[\u200f\u200e]/g, "")
    .replace(/[\u05be\u2013\u2014\-_/|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenizeQuery(query: string) {
  return normalizeForSearch(query)
    .split(/\s+/)
    .filter((token) => token.length > 0);
}

function textContainsToken(text: string, token: string) {
  return normalizeForSearch(text).includes(token);
}

function itemMatchesQuery(
  item: { title: string; description?: string; keywords?: string[]; steps?: string[] },
  query: string
) {
  const normalizedQuery = normalizeForSearch(query);
  if (!normalizedQuery) return true;

  const searchableTexts = [
    item.title,
    item.description ?? "",
    ...(item.keywords ?? []),
    ...(item.steps ?? []),
  ];

  const fullMatch = searchableTexts.some((text) =>
    normalizeForSearch(text).includes(normalizedQuery)
  );
  if (fullMatch) return true;

  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return false;

  return tokens.every((token) =>
    searchableTexts.some((text) => textContainsToken(text, token))
  );
}

export default function HelpCenter() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth() as AuthContextValue;
  const { businessId: routeBusinessId } = useParams();
  const dir = useLocaleDir();
  const businessId = user?.businessId || routeBusinessId;
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const basePath = businessId ? `/business/${businessId}/dashboard` : "/";

  const productHelp = useMemo(
    () => visibleProductHelp(user as HelpAccessUser, routeBusinessId ? String(routeBusinessId) : null),
    [routeBusinessId, user]
  );

  const suggestedQueries: QuickAction[] = useMemo(
    () =>
      productHelp.map((category) => ({
        label: t(`helpCenter.product.categories.${category.id}.title`),
        query: t(`helpCenter.product.categories.${category.id}.title`),
        icon: CATEGORY_ICONS[category.id],
      })),
    [productHelp, t]
  );

  const helpLanguage = helpLocale(i18n.language);
  const allGuides: ArticleItem[] = useMemo(
    () =>
      productHelp.flatMap((category) =>
        category.guides.flatMap((guide) => {
          const copy = readArticle(helpLanguage, category.id, guide.id);
          if (!copy) return [];
          return [{
            id: `${category.id}-${guide.id}`,
            title: copy.title,
            description: copy.summary,
            url: `${basePath}/help-center/${category.id}/${guide.id}`,
            icon: CATEGORY_ICONS[category.id],
            keywords: [t(`helpCenter.product.categories.${category.id}.title`), ...copy.keywords],
            steps: copy.steps,
          }];
        })
      ),
    [basePath, helpLanguage, productHelp, t]
  );

  const popularArticles = useMemo(
    () =>
      productHelp
        .map((category) => allGuides.find((guide) => guide.id.startsWith(`${category.id}-`)))
        .filter((guide): guide is ArticleItem => Boolean(guide)),
    [allGuides, productHelp]
  );

  const faqCategories: FaqCategoryItem[] = useMemo(
    () =>
      productHelp.map((category) => ({
        id: category.id,
        title: t(`helpCenter.product.categories.${category.id}.title`),
        description: t(`helpCenter.product.categories.${category.id}.description`),
        path: `${basePath}/help-center/${category.id}`,
        icon: CATEGORY_ICONS[category.id],
        keywords: category.guides.flatMap((guide) => {
          const copy = readArticle(helpLanguage, category.id, guide.id);
          return copy ? articleSearchText(copy).split(/\s+/).slice(0, 12) : [];
        }),
      })),
    [basePath, helpLanguage, productHelp, t]
  );

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const isSearching = normalizedSearch.length > 0;

  const filteredArticles = useMemo(() => {
    if (!normalizedSearch) return popularArticles;
    return allGuides.filter((article) => itemMatchesQuery(article, normalizedSearch));
  }, [allGuides, normalizedSearch, popularArticles]);

  const filteredCategories = useMemo(() => {
    if (!normalizedSearch) return faqCategories;
    return faqCategories.filter((c) => itemMatchesQuery(c, normalizedSearch));
  }, [normalizedSearch, faqCategories]);

  const searchSuggestions = useMemo<{
    articles: ArticleItem[];
    categories: FaqCategoryItem[];
  }>(() => {
    if (!normalizedSearch) {
      return {
        articles: [],
        categories: [],
      };
    }

    const articleHits = allGuides
      .filter((article) => itemMatchesQuery(article, normalizedSearch))
      .slice(0, 3);

    const categoryHits = faqCategories
      .filter((category) => itemMatchesQuery(category, normalizedSearch))
      .slice(0, 3);

    return {
      articles: articleHits,
      categories: categoryHits,
    };
  }, [allGuides, normalizedSearch, faqCategories]);

  const hasSearchResults =
    filteredArticles.length > 0 || filteredCategories.length > 0;

  const openChatWithPrompt = useCallback((prompt: string) => {
    window.dispatchEvent(
      new CustomEvent("bizuply:openSupportChat", {
        detail: { message: prompt },
      })
    );
  }, []);

  const handleSuggestionClick = useCallback((query: string) => {
    setSearchTerm(query);
    setSearchFocused(false);
    searchInputRef.current?.blur();
  }, []);

  const clearSearch = useCallback(() => {
    setSearchTerm("");
    searchInputRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && !searchFocused) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape" && searchFocused) {
        setSearchFocused(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchFocused]);

  const popularCardStyles = [
    "bg-violet-50 text-violet-600",
    "bg-fuchsia-50 text-fuchsia-600",
    "bg-blue-50 text-blue-600",
    "bg-cyan-50 text-cyan-600",
    "bg-emerald-50 text-emerald-600",
    "bg-amber-50 text-amber-600",
  ];

  return (
    <main
      dir={dir}
      lang={helpLanguage}
      className="help-hub min-h-screen bg-[#f4f1fa] px-4 py-5 text-start text-[#21172f] sm:px-6 lg:px-8"
    >
      <div className="kb-layout mx-auto max-w-[1440px]">
        <HelpSidebar
          categories={productHelp}
          basePath={`${basePath}/help-center`}
          locale={helpLanguage}
        />
        <div>
        {/* HERO */}
        <section className="relative overflow-visible border border-[rgba(37, 65, 245,0.16)] border-s-4 border-s-[#2541F5] bg-white px-5 py-6 sm:px-7">
            <div className="relative z-10 w-full text-start">
              <div className="inline-flex items-center gap-2 border border-[rgba(37, 65, 245,0.16)] bg-[#f4f1fa] px-3 py-1.5 text-xs font-black text-[#2541F5]">
                <BookOpen size={15} />
                {t("helpCenter.badge")}
              </div>

              <h1 className="mt-4 text-3xl font-black text-[#21172f] sm:text-4xl">
                {t("helpCenter.title")}
              </h1>

              <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base lg:text-lg">
                {t("helpCenter.subtitle")}
              </p>

              <div className="relative mx-auto mt-7 max-w-3xl">
                <div
                  className={`help-search relative flex items-center overflow-hidden border bg-white transition-all duration-200 ${
                    searchFocused
                      ? "border-violet-300 shadow-[0_0_0_5px_rgba(139,92,246,0.12),0_22px_45px_rgba(109,40,217,0.12)]"
                      : "border-white shadow-[0_14px_34px_rgba(76,29,149,0.10)]"
                  }`}
                >
                  <Search size={22} className="pointer-events-none absolute end-5 text-slate-400" />
                  <input
                    ref={searchInputRef}
                    data-demo-target="help-center-search"
                    type="text"
                    placeholder={t("helpCenter.searchPlaceholder")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                    dir={dir}
                    aria-label={t("helpCenter.searchAria")}
                    autoComplete="off"
                    className="h-[64px] w-full bg-transparent pe-14 ps-14 text-sm font-semibold text-slate-900 outline-none placeholder:font-medium placeholder:text-slate-400 sm:text-base"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={clearSearch}
                      className="absolute start-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                      aria-label={t("helpCenter.clearSearchAria")}
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                {searchFocused && normalizedSearch && (
                  <div className="absolute left-0 right-0 top-[calc(100%+10px)] z-30 overflow-hidden rounded-2xl border border-violet-100 bg-white text-start shadow-[0_26px_60px_rgba(15,23,42,0.16)]">
                    {searchSuggestions.articles.length > 0 && (
                      <div className="border-b border-slate-100 p-2.5">
                        <p className="px-3 py-2 text-xs font-black text-slate-400">
                          {t("helpCenter.guides")}
                        </p>
                        {searchSuggestions.articles.map((article) => {
                          const Icon = article.icon;
                          return (
                            <Link
                              key={article.id}
                              to={article.url}
                              className="flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-violet-50"
                            >
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                                <Icon size={17} />
                              </div>
                              <div className="min-w-0 text-start">
                                <p className="break-words text-sm font-black text-slate-900">
                                  {article.title}
                                </p>
                                <p className="break-words text-xs text-slate-500">
                                  {article.description}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    )}

                    {searchSuggestions.categories.length > 0 && (
                      <div className="p-2.5">
                        <p className="px-3 py-2 text-xs font-black text-slate-400">
                          {t("helpCenter.categories")}
                        </p>
                        {searchSuggestions.categories.map((cat) => {
                          const Icon = cat.icon;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => navigate(cat.path)}
                              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-violet-50"
                            >
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                                <Icon size={17} />
                              </div>
                              <div className="min-w-0 text-start">
                                <p className="break-words text-sm font-black text-slate-900">
                                  {cat.title}
                                </p>
                                <p className="break-words text-xs text-slate-500">
                                  {cat.description}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {!hasSearchResults && (
                      <div className="px-5 py-7 text-center">
                        <p className="text-sm font-bold text-slate-700">
                          {t("helpCenter.noResults")}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            openChatWithPrompt(
                              t("helpCenter.searchingFor", { term: searchTerm })
                            )
                          }
                          className="mt-2 text-sm font-black text-violet-700 hover:underline"
                        >
                          {t("helpCenter.askAssistant")}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {!isSearching && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {suggestedQueries.map((sq) => {
                    const Icon = sq.icon;
                    return (
                      <button
                        key={sq.query}
                        type="button"
                        onClick={() => handleSuggestionClick(sq.query)}
                        className="inline-flex min-h-11 max-w-full items-center gap-2 border border-[rgba(37, 65, 245,0.22)] bg-[#f4f1fa] px-3 py-2 text-start text-sm font-bold text-[#21172f]"
                      >
                        {Icon ? <Icon size={17} className="text-violet-600" /> : null}
                        {sq.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <p className="mt-5 text-xs text-violet-500/70">
                {t("helpCenter.quickSearchHint")}{" "}
                <kbd className="rounded-md border border-violet-200 bg-white/70 px-2 py-0.5 font-mono text-violet-700">
                  /
                </kbd>
              </p>
            </div>
        </section>

        {isSearching && (
          <section className="mt-9">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-black text-slate-900 sm:text-2xl">
                {t("helpCenter.resultsFor", { term: searchTerm })}
              </h2>
              <button
                type="button"
                onClick={clearSearch}
                className="flex items-center gap-1.5 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50"
              >
                <ArrowLeft size={15} /> {t("helpCenter.backToTopics")}
              </button>
            </div>

            {hasSearchResults ? (
              <div className="space-y-8">
                {filteredArticles.length > 0 && (
                  <div>
                    <h3 className="mb-3 text-sm font-bold text-slate-500">
                      {t("helpCenter.guidesCount", {
                        count: filteredArticles.length,
                      })}
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {filteredArticles.map((article, index) => {
                        const Icon = article.icon;
                        return (
                          <Link
                            key={article.id}
                            to={article.url}
                            className="group flex items-start gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-lg"
                          >
                            <div
                              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${popularCardStyles[index % popularCardStyles.length]}`}
                            >
                              <Icon size={21} />
                            </div>
                            <div>
                              <p className="font-black text-slate-900">
                                {article.title}
                              </p>
                              <p className="mt-1.5 text-sm leading-6 text-slate-500">
                                {article.description}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {filteredCategories.length > 0 && (
                  <div>
                    <h3 className="mb-3 text-sm font-bold text-slate-500">
                      {t("helpCenter.categoriesCount", {
                        count: filteredCategories.length,
                      })}
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredCategories.map((cat) => {
                        const Icon = cat.icon;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => navigate(cat.path)}
                            className="group flex items-center gap-3 rounded-3xl border border-slate-200 bg-white p-4 text-start shadow-sm transition hover:border-violet-200 hover:shadow-lg"
                          >
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
                              <Icon size={19} />
                            </div>
                            <div>
                              <p className="font-black text-slate-900">
                                {cat.title}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {cat.description}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
                <HelpCircle size={40} className="mx-auto text-slate-300" />
                <p className="mt-4 text-lg font-black text-slate-700">
                  {t("helpCenter.noResultsTitle")}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {t("helpCenter.noResultsHint")}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    openChatWithPrompt(
                      t("helpCenter.searchingHelpFor", { term: searchTerm })
                    )
                  }
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-violet-100 via-sky-100 to-cyan-100 border border-violet-200/70 px-5 py-2.5 text-sm font-black text-black transition hover:from-violet-200/80 hover:via-sky-100 hover:to-cyan-100"
                >
                  <Bot size={16} /> {t("helpCenter.askAssistantShort")}
                </button>
              </div>
            )}
          </section>
        )}

        {!isSearching && (
          <>
            <section className="mt-10" data-demo-target="help-center-topics">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 text-violet-600">
                    <Sparkles size={16} />
                    <span className="text-sm font-black">
                      {t("helpCenter.popularTopics")}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">
                    {t("helpCenter.popularTopicsHint")}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-3">
                {popularArticles.map((article, index) => {
                  const Icon = article.icon;
                  return (
                    <Link
                      key={article.id}
                      to={article.url}
                      className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border border-[rgba(37, 65, 245,0.16)] border-s-4 border-s-[#2541F5] bg-white p-4"
                    >
                      <div
                        className={`flex h-13 w-13 items-center justify-center rounded-2xl ${popularCardStyles[index % popularCardStyles.length]}`}
                      >
                        <Icon size={23} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-black leading-6 text-[#21172f]">
                          {article.title}
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-slate-500">
                          {article.description}
                        </p>
                      </div>
                      <ChevronLeft size={17} className="text-[#2541F5]" />
                    </Link>
                  );
                })}
              </div>
            </section>

            <section className="mt-10 border border-[rgba(37, 65, 245,0.16)] bg-white p-5 sm:p-6">
              <h2 className="text-2xl font-black text-slate-900">
                {t("helpCenter.browseByTopic")}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {t("helpCenter.browseByTopicHint")}
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {faqCategories.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => navigate(cat.path)}
                      className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-[#fbfaff] p-4 text-start transition hover:border-violet-200 hover:bg-white hover:shadow-md"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm ring-1 ring-violet-100">
                        <Icon size={19} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-black text-slate-900">{cat.title}</p>
                        <p className="mt-0.5 break-words text-xs text-slate-500">
                          {cat.description}
                        </p>
                      </div>
                      <ChevronLeft
                        size={16}
                        className="shrink-0 text-slate-300 transition group-hover:text-violet-600"
                      />
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="mt-12">
              <h2 className="text-2xl font-black text-slate-900">
                {t("helpCenter.moreHelp")}
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => navigate("/business-support")}
                  className="group flex items-start gap-4 rounded-3xl border border-slate-200 bg-white p-5 text-start shadow-sm transition hover:border-violet-200 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <Mail size={22} />
                  </div>
                  <div>
                    <p className="font-black text-slate-900">
                      {t("helpCenter.contactSupport")}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      {t("helpCenter.contactSupportHint")}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-violet-600">
                      {t("helpCenter.sendRequest")} <ChevronLeft size={14} />
                    </span>
                  </div>
                </button>
              </div>
            </section>
          </>
        )}
        </div>
      </div>

    </main>
  );
}
