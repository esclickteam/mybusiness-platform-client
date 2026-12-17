import React from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";
import { useLocaleDir } from "../../hooks/useLocaleDir";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HelpSearch, HelpSidebar } from "./HelpKnowledge";
import { readArticle } from "./library";
import { helpLocale } from "./library/types";
import { type HelpAccessUser, visibleProductHelp } from "./productHelpAccess";
import "./helpKnowledge.css";

export default function ProductHelpCategory() {
  const { t, i18n } = useTranslation();
  const dir = useLocaleDir();
  const { businessId = "", categoryId = "" } = useParams();
  const { user } = useAuth() as { user?: Record<string, unknown> | null };
  const home = `/business/${businessId}/dashboard/help-center`;
  const categories = visibleProductHelp(user as HelpAccessUser, businessId);
  const category = categories.find((item) => item.id === categoryId);
  const locale = helpLocale(i18n.language);

  if (!category) return <Navigate to={home} replace />;

  return (
    <main dir={dir} lang={locale} className="help-hub min-h-screen bg-[#f4f1fa] px-4 py-5 text-start text-[#21172f] sm:px-6">
      <div className="kb-layout mx-auto max-w-[1440px]">
        <HelpSidebar key={categoryId} categories={categories} basePath={home} activeCategory={categoryId} locale={locale} />
        <div className="grid gap-4">
          <HelpSearch categories={categories} basePath={home} locale={locale} />
          <section className="kb-article">
            <nav aria-label={t("helpCenter.title")} className="kb-crumb text-sm text-slate-500">
              <Link to={home}>{t("helpCenter.title")}</Link>
              {dir === "rtl" ? <ChevronLeft size={14} aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}
              <span>{t(`helpCenter.product.categories.${category.id}.title`)}</span>
            </nav>
            <h1>{t(`helpCenter.product.categories.${category.id}.title`)}</h1>
            <p>{t(`helpCenter.product.categories.${category.id}.description`)}</p>
            <div className="kb-related">
              {category.guides.map((guide) => {
                const copy = readArticle(locale, category.id, guide.id);
                if (!copy) return null;
                return (
                  <Link key={guide.id} to={`${home}/${category.id}/${guide.id}`}>
                    <strong>{copy.title}</strong>
                    <span className="mt-1 block text-sm text-slate-500">{copy.summary}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
