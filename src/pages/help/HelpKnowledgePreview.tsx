import React, { useEffect, useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { HelpArticleBody, HelpSearch, HelpSidebar } from "./HelpKnowledge";
import { helpLocale } from "./library/types";
import { visibleProductHelp } from "./productHelpAccess";
import "./helpKnowledge.css";

export default function HelpKnowledgePreview() {
  const { i18n } = useTranslation();
  const [params] = useSearchParams();
  const { categoryId = "", guideId = "" } = useParams();
  const locale = helpLocale(params.get("lang") || i18n.language || "he");
  useEffect(() => {
    const next = params.get("lang");
    if (next) void i18n.changeLanguage(next);
  }, [i18n, params]);
  const categories = useMemo(
    () =>
      visibleProductHelp({
        enabledModules: null,
        internalBizuplyWorkspace: true,
        businessId: "demo",
      }),
    []
  );
  const basePath = "/dev/help-knowledge";

  return (
    <main
      dir={locale === "he" || locale === "ar" ? "rtl" : "ltr"}
      lang={locale}
      className="help-hub min-h-screen bg-[#f4f1fa] px-4 py-5 text-[#21172f]"
    >
      <div className="kb-layout mx-auto max-w-[1440px]">
        <HelpSidebar
          categories={categories}
          basePath={basePath}
          activeCategory={categoryId || undefined}
          activeGuide={guideId || undefined}
          locale={locale}
        />
        <div className="grid gap-4">
          <HelpSearch categories={categories} basePath={basePath} locale={locale} />
          {categoryId && guideId ? (
            <HelpArticleBody categories={categories} categoryId={categoryId} guideId={guideId} basePath={basePath} />
          ) : (
            <section className="kb-article">
              <h1>מרכז העזרה</h1>
              <p>בחרו מדריך מהתפריט.</p>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
