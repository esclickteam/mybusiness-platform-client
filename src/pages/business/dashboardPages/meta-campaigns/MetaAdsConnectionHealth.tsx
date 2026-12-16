import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { cardBase } from "../../../../styles/bizuplyUi";

type Props = {
  basePath: string;
  accountName?: string;
  pageName?: string;
  instagramConnected: boolean;
  instagramUsername?: string;
  tokenHealthy: boolean;
  lastSync?: string;
  needsAction: boolean;
};

export default function MetaAdsConnectionHealth({
  basePath,
  accountName,
  pageName,
  instagramConnected,
  instagramUsername = "",
  tokenHealthy: _tokenHealthy,
  lastSync,
  needsAction,
}: Props) {
  const { t } = useTranslation();
  return (
    <section className={`${cardBase} p-4`} data-testid="meta-connection-health">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-black text-slate-900">{t("metaCampaigns.ux.connectionTitle")}</p>
          <p className="mt-1 text-sm font-semibold text-slate-600">
            {t("metaCampaigns.ux.adAccount")}: {accountName || "—"}
          </p>
          <p className="text-sm font-semibold text-slate-600">
            {t("metaCampaigns.ux.facebookPage")}: {pageName || "—"}
          </p>
          <p className="text-sm font-semibold text-slate-600" data-testid="meta-instagram-status">
            {t("metaCampaigns.ux.instagram")}:{" "}
            {instagramUsername
              ? instagramUsername
                  .split(",")
                  .map((name) => `@${name.trim().replace(/^@/, "")}`)
                  .filter((name) => name !== "@")
                  .join(", ")
              : instagramConnected
                ? t("metaCampaigns.ux.connected")
                : t("metaCampaigns.overview.instagramNotConnected")}
          </p>
          {!instagramConnected ? (
            <p className="mt-1 text-xs font-semibold text-amber-800">
              {t("metaCampaigns.overview.instagramConnectHint")}
            </p>
          ) : null}
          {lastSync ? (
            <p className="mt-1 text-xs font-semibold text-slate-400">{lastSync}</p>
          ) : null}
        </div>
        {needsAction ? (
          <TriangleAlert className="h-5 w-5 text-amber-500" aria-hidden />
        ) : (
          <CheckCircle2 className="h-5 w-5 text-emerald-500" aria-hidden />
        )}
      </div>
      {needsAction ? (
        <Link to={`${basePath}/settings`} className="mt-3 inline-flex text-sm font-black text-amber-800 underline">
          {t("metaCampaigns.ux.fixConnection")}
        </Link>
      ) : null}
    </section>
  );
}
