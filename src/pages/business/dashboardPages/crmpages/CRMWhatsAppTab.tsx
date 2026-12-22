import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Loader2, MessageCircle, PlugZap } from "lucide-react";
import { getWhatsAppStatus } from "../../../../api/whatsappApi";
import WhatsAppInboxTab from "../whatsapp/WhatsAppInboxTab";
import { whatsappHubConnectionPath } from "./crmWhatsApp";

export default function CRMWhatsAppTab({
  businessId,
}: {
  businessId?: string | null;
}) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(Boolean(businessId));
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!businessId) {
      return;
    }
    let cancelled = false;
    getWhatsAppStatus(businessId, { cached: true })
      .then((status) => {
        if (cancelled) return;
        setConnected(Boolean(status?.connected));
      })
      .catch(() => {
        if (!cancelled) setConnected(false);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [businessId]);

  if (!businessId || loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl bg-white p-10 text-sm font-semibold text-slate-600">
        <Loader2 className="h-5 w-5 animate-spin text-[#2541F5]" />
        {t("whatsapp.loading")}
      </div>
    );
  }

  if (!connected) {
    return (
      <section className="rounded-xl bg-white p-6 shadow-[0_1px_2px_rgba(17,25,50,0.04)]">
        <div className="flex max-w-xl flex-col gap-3">
          <PlugZap className="h-8 w-8 text-[#2541F5]" />
          <h2 className="text-lg font-black text-slate-900">
            {t("crm.whatsapp.disconnectedTitle")}
          </h2>
          <p className="text-sm font-semibold text-slate-500">
            {t("crm.whatsapp.disconnectedBody")}
          </p>
          <Link
            to={whatsappHubConnectionPath(businessId)}
            className="inline-flex h-10 w-fit items-center gap-2 rounded-md bg-[#2541F5] px-4 text-sm font-black text-white"
          >
            <MessageCircle className="h-4 w-4" />
            {t("crm.whatsapp.connect")}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="crm-whatsapp-embed overflow-hidden rounded-xl bg-white">
      <WhatsAppInboxTab businessId={businessId} embed="crm" />
    </div>
  );
}
