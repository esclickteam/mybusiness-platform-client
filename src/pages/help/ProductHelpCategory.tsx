import React from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import HelpArticleLayout from "../HelpArticleLayout";
import { useAuth } from "../../context/AuthContext";
import { type HelpAccessUser, visibleProductHelp } from "./productHelpAccess";

export default function ProductHelpCategory() {
  const { t } = useTranslation();
  const { businessId = "", categoryId = "" } = useParams();
  const { user } = useAuth() as { user?: Record<string, unknown> | null };
  const home = `/business/${businessId}/dashboard/help-center`;
  const category = visibleProductHelp(user as HelpAccessUser, businessId).find((item) => item.id === categoryId);

  if (!category) return <Navigate to={home} replace />;

  return (
    <HelpArticleLayout>
      <p>{t(`helpCenter.product.categories.${category.id}.description`)}</p>
      <h1>{t(`helpCenter.product.categories.${category.id}.title`)}</h1>
      <ul>
        {category.guides.map((guide) => (
          <li key={guide.id}>
            <Link to={`${home}/${category.id}/${guide.id}`}>
              {t(`helpCenter.product.guides.${guide.id}.title`)}
            </Link>
            <p>{t(`helpCenter.product.guides.${guide.id}.summary`)}</p>
          </li>
        ))}
      </ul>
    </HelpArticleLayout>
  );
}
