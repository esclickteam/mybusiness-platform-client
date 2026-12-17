import React from "react";
import { Navigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";
import { useLocaleDir } from "../../hooks/useLocaleDir";
import { HelpArticleBody, HelpSearch, HelpSidebar } from "./HelpKnowledge";
import { helpLocale } from "./library/types";
import { type HelpAccessUser, findProductHelpGuide, visibleProductHelp } from "./productHelpAccess";
import "./helpKnowledge.css";

export default function ProductHelpGuide() {
  const { i18n } = useTranslation();
  const dir = useLocaleDir();
  const { businessId = "", categoryId = "", guideId = "" } = useParams();
  const { user } = useAuth() as { user?: Record<string, unknown> | null };
  const home = `/business/${businessId}/dashboard/help-center`;
  const categories = visibleProductHelp(user as HelpAccessUser, businessId);
  const match = findProductHelpGuide(categories, categoryId, guideId);
  const locale = helpLocale(i18n.language);

  if (!match) return <Navigate to={home} replace />;

  return (
    <main dir={dir} lang={locale} className="help-hub min-h-screen bg-[#f4f1fa] px-4 py-5 text-start text-[#21172f] sm:px-6">
      <div className="kb-layout mx-auto max-w-[1440px]">
        <HelpSidebar
          key={categoryId}
          categories={categories}
          basePath={home}
          activeCategory={categoryId}
          activeGuide={guideId}
          locale={locale}
        />
        <div className="grid gap-4">
          <HelpSearch categories={categories} basePath={home} locale={locale} />
          <HelpArticleBody categories={categories} categoryId={categoryId} guideId={guideId} basePath={home} />
        </div>
      </div>
    </main>
  );
}
