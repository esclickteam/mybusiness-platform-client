import React from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";
import { btnPrimary } from "../../../../styles/bizuplyUi";
import {
  META_CAMPAIGNS_CREATE_PATH,
  metaCampaignsChildPath,
} from "./campaignCreationMode";

type Props = {
  basePath: string;
  className?: string;
};

export default function CreateCampaignButton({
  basePath,
  className = btnPrimary,
}: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <button
      type="button"
      className={className}
      onClick={() =>
        navigate(metaCampaignsChildPath(basePath, META_CAMPAIGNS_CREATE_PATH))
      }
      data-testid="create-campaign-entry"
      data-demo-target="meta-create-campaign"
    >
      <Plus className="h-4 w-4" />
      {t("metaCampaigns.actions.create")}
    </button>
  );
}
