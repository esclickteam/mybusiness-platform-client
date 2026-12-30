import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLocaleDir } from "../hooks/useLocaleDir";
import {
  openPaddleCheckoutFromQuery,
  transactionIdFromSearch,
} from "../billing/paddleCheckout";

export default function PaddlePayPage() {
  const { t } = useTranslation();
  const dir = useLocaleDir();
  const [params] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "open" | "success" | "error">("loading");
  const success = params.get("paddle") === "success";
  const txn = transactionIdFromSearch(params.toString());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await openPaddleCheckoutFromQuery(window.location.search);
        if (cancelled) return;
        if (success) {
          setStatus("success");
          return;
        }
        setStatus(result.opened || result.reason === "paddle_unavailable" ? "open" : "open");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [success]);

  return (
    <main
      dir={dir}
      className="mx-auto min-h-[70vh] max-w-xl px-6 py-16 text-center"
    >
      <h1 className="text-2xl font-black text-slate-800">
        {success
          ? t("billing.paddle.confirmingTitle", "Confirming your payment")
          : t("billing.paddle.checkoutTitle", "Complete your Bizuply payment")}
      </h1>
      <p className="mt-3 text-sm leading-6 text-slate-500">
        {success
          ? t(
              "billing.paddle.confirmingBody",
              "We open access only after Paddle confirms the payment on the server. This page does not unlock the account by itself."
            )
          : t(
              "billing.paddle.checkoutBody",
              "The secure Paddle checkout opens on this page. Access is granted after the payment is verified — not when this URL loads."
            )}
      </p>
      {status === "error" ? (
        <p className="mt-6 text-sm font-bold text-rose-600">
          {t("billing.paddle.unavailable", "Checkout is not available right now.")}
        </p>
      ) : null}
      {txn ? (
        <p className="mt-6 break-all text-xs text-slate-400">{txn}</p>
      ) : null}
    </main>
  );
}
