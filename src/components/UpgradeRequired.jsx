import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { getTextDirection } from "../i18n/localeUtils";
import "../pages/accountDesign.css";

/**
 * Shown instead of a blocked module for plan-limited accounts.
 */
export default function UpgradeRequired({ businessId, variant = "default" }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const pageDir = getTextDirection(i18n.language);
  const plan = String(user?.subscriptionPlan || "");
  const planText =
    plan === "crm_only" || plan === "crm_only_monthly"
      ? t("billing.upgrade.crmText")
      : plan === "whatsapp_api"
        ? t("billing.upgrade.whatsappText")
        : t("billing.upgrade.text");
  const backTo = businessId ? `/business/${businessId}/dashboard/dashboard` : "/";

  return (
    <div dir={pageDir} className="acct-upgrade">
      <div className="acct-upgrade-card">
        <div className="acct-upgrade-mark" aria-hidden="true">
          +
        </div>
        <h2>
          {variant === "website"
            ? t("billing.upgrade.websiteTitle")
            : t("billing.upgrade.title")}
        </h2>
        <p>
          {variant === "website"
            ? t("billing.upgrade.websiteText")
            : planText}
        </p>
        <div className="acct-upgrade-actions">
          <Link className="acct-upgrade-primary" to="/pricing">
            {t("billing.upgrade.upgradeCta")}
          </Link>
          {businessId ? (
            <Link className="acct-upgrade-secondary" to={backTo}>
              {t("billing.upgrade.backToDashboard")}
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
