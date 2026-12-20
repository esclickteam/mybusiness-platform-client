import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Phone } from "lucide-react";
import { toast } from "react-toastify";
import {
  addWhatsAppNumberSeat,
  getWhatsAppNumberSummary,
  type WhatsAppNumberSummary,
} from "../../../../../api/whatsappApiPortal";
import { btnPrimary, cardBase } from "../../../../../styles/bizuplyUi";

type Props = {
  businessId: string;
  connected: boolean;
};

export default function WhatsAppExtraNumberCard({ businessId, connected }: Props) {
  const { t } = useTranslation();
  const [summary, setSummary] = useState<WhatsAppNumberSummary | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getWhatsAppNumberSummary(businessId)
      .then((data) => {
        if (!cancelled) setSummary(data);
      })
      .catch(() => {
        if (!cancelled) setSummary(null);
      });
    return () => {
      cancelled = true;
    };
  }, [businessId]);

  if (!summary) return null;

  const addSeat = async () => {
    setBusy(true);
    try {
      const next = await addWhatsAppNumberSeat(businessId);
      setSummary((current) =>
        current ? { ...current, includedNumbers: next.includedNumbers } : current
      );
      toast.success(t("whatsappApiPortal.numbers.included", { count: next.includedNumbers }));
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        t("whatsappApiPortal.subscription.actions.error");
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={`${cardBase} space-y-3 p-4 sm:p-5`} data-testid="wa-extra-numbers">
      <h3 className="text-base font-black text-slate-900">{t("whatsappApiPortal.numbers.title")}</h3>
      <p className="text-sm font-medium text-slate-600">{t("whatsappApiPortal.numbers.body")}</p>
      <p className="text-sm font-semibold text-slate-800">{t("whatsappApiPortal.numbers.meta")}</p>
      <p className="text-sm font-bold text-slate-900">
        {t("whatsappApiPortal.numbers.included", { count: summary.includedNumbers })}
      </p>
      {summary.numbers.length ? (
        <ul className="space-y-1 text-sm font-semibold text-slate-700">
          {summary.numbers.map((number) => (
            <li key={`${number.role}-${number.phoneNumberId}`} className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span dir="ltr">{number.displayPhoneNumber || number.phoneNumberId}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {connected ? (
        <>
          <p className="text-xs font-semibold text-slate-500">
            {t("whatsappApiPortal.numbers.sameSubscription")}
          </p>
          <button type="button" className={btnPrimary} disabled={busy} onClick={() => void addSeat()}>
            {busy ? t("whatsappApiPortal.numbers.adding") : t("whatsappApiPortal.numbers.add")}
          </button>
        </>
      ) : null}
    </section>
  );
}
