import React from "react";
import { Navigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import HelpArticleLayout from "../HelpArticleLayout";
import { useAuth } from "../../context/AuthContext";
import { type HelpAccessUser, findProductHelpGuide, visibleProductHelp } from "./productHelpAccess";

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

export default function ProductHelpGuide() {
  const { t } = useTranslation();
  const { businessId = "", categoryId = "", guideId = "" } = useParams();
  const { user } = useAuth() as { user?: Record<string, unknown> | null };
  const home = `/business/${businessId}/dashboard/help-center`;
  const categories = visibleProductHelp(user as HelpAccessUser, businessId);
  const match = findProductHelpGuide(categories, categoryId, guideId);

  if (!match) {
    return <Navigate to={home} replace />;
  }

  const steps = asStringArray(
    t(`helpCenter.product.guides.${guideId}.steps`, { returnObjects: true })
  );

  return (
    <HelpArticleLayout>
      <article className="guide-article">
        <p className="guide-article-kicker">
          {t(`helpCenter.product.categories.${categoryId}.title`)}
        </p>
        <h1>{t(`helpCenter.product.guides.${guideId}.title`)}</h1>
        <p>{t(`helpCenter.product.guides.${guideId}.summary`)}</p>
        <ol>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </article>
    </HelpArticleLayout>
  );
}
