import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLocaleDir } from "../hooks/useLocaleDir";
import { useAuth } from "../context/AuthContext";
import {
  languageFromSearch,
  openPaddleCheckoutFromQuery,
  paddleCheckoutCompletedDoesNotGrantAccess,
  pollPaddleSignupStatus,
  transactionIdFromSearch,
} from "../billing/paddleCheckout";

export default function PaddlePayPage() {
  const { t, i18n } = useTranslation();
  const dir = useLocaleDir();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { loginWithToken } = useAuth() as {
    loginWithToken?: (
      user: unknown,
      token: string,
      opts?: { skipRedirect?: boolean }
    ) => void;
  };
  const [status, setStatus] = useState<"loading" | "open" | "confirming" | "error">("loading");
  const polling = useRef(false);
  const loginRef = useRef(loginWithToken);
  loginRef.current = loginWithToken;
  const successHint = params.get("paddle") === "success";
  const txn = transactionIdFromSearch(params.toString());
  const lng = languageFromSearch(params.toString());

  useEffect(() => {
    if (lng && lng !== i18n.language) {
      void i18n.changeLanguage(lng);
    }
  }, [lng, i18n]);

  useEffect(() => {
    let cancelled = false;

    const finishFromWebhook = async () => {
      if (!txn || polling.current) return;
      polling.current = true;
      setStatus("confirming");
      const result = await pollPaddleSignupStatus(txn);
      if (cancelled) return;
      if (!result.ready || !result.accessToken || !result.user) {
        polling.current = false;
        setStatus("confirming");
        return;
      }
      if (!paddleCheckoutCompletedDoesNotGrantAccess()) return;
      if (typeof loginRef.current === "function") {
        loginRef.current(result.user, result.accessToken, { skipRedirect: true });
      }
      navigate(String(result.next || "/login?checkout=success"), { replace: true });
    };

    (async () => {
      try {
        const result = await openPaddleCheckoutFromQuery(window.location.search, {
          onOverlayCompleted: () => {
            void finishFromWebhook();
          },
        });
        if (cancelled) return;
        if (successHint) {
          setStatus("confirming");
          void finishFromWebhook();
          return;
        }
        setStatus(result.opened ? "open" : "open");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [successHint, txn, navigate]);

  const confirming = status === "confirming" || successHint;

  return (
    <main dir={dir} className="mx-auto min-h-[70vh] max-w-xl px-6 py-16 text-center">
      <h1 className="text-2xl font-black text-slate-800">
        {confirming
          ? t("billing.paddle.confirmingTitle", "Confirming your payment")
          : t("billing.paddle.checkoutTitle", "Complete your Bizuply payment")}
      </h1>
      <p className="mt-3 text-sm leading-6 text-slate-500">
        {confirming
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
      {txn ? <p className="mt-6 break-all text-xs text-slate-400">{txn}</p> : null}
    </main>
  );
}
