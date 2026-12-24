import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLocaleDir } from "../hooks/useLocaleDir";
import { useAuth } from "../context/AuthContext";
import BizuplyLoader from "../components/ui/BizuplyLoader";
import {
  capturePaddleWaitFromHash,
  closePaddleOverlay,
  languageFromSearch,
  openPaddleCheckoutFromQuery,
  paddleCheckoutCompletedDoesNotGrantAccess,
  transactionIdFromSearch,
  waitForPaddleSignupReady,
} from "../billing/paddleCheckout";

type PayStatus = "loading" | "open" | "confirming" | "delayed" | "error";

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
  const [status, setStatus] = useState<PayStatus>("loading");
  const loginRef = useRef(loginWithToken);
  const paddleRef = useRef<unknown>(null);
  const successHint = params.get("paddle") === "success";
  const txn = transactionIdFromSearch(params.toString());
  const lng = languageFromSearch(params.toString());
  const waiting = status === "confirming" || status === "delayed" || successHint;

  useEffect(() => {
    loginRef.current = loginWithToken;
  }, [loginWithToken]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      capturePaddleWaitFromHash(window.location.hash);
    }
  }, []);

  useEffect(() => {
    if (lng && lng !== i18n.language) {
      void i18n.changeLanguage(lng);
    }
  }, [lng, i18n]);

  useEffect(() => {
    let cancelled = false;
    const signal = { aborted: false };

    const finishFromServer = async () => {
      if (!txn) return;
      const result = await waitForPaddleSignupReady(txn, {
        signal,
        onTick: ({ delayed }) => {
          if (cancelled) return;
          setStatus(delayed ? "delayed" : "confirming");
        },
      });
      if (cancelled) return;
      closePaddleOverlay(paddleRef.current);
      if (!result.ready || !result.accessToken || !result.user) {
        setStatus("delayed");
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
            closePaddleOverlay(paddleRef.current);
            if (!cancelled) setStatus("confirming");
          },
        });
        paddleRef.current =
          typeof window !== "undefined"
            ? (window as Window & { Paddle?: unknown }).Paddle
            : result;
        if (cancelled) return;
        if (!txn) {
          setStatus(result.opened ? "open" : "open");
          return;
        }
        setStatus(successHint ? "confirming" : "open");
        void finishFromServer();
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
      signal.aborted = true;
    };
  }, [successHint, txn, navigate]);

  const titleKey = status === "delayed" ? "billing.paddle.delayedTitle" : waiting
    ? "billing.paddle.confirmingTitle"
    : "billing.paddle.checkoutTitle";
  const bodyKey = status === "delayed" ? "billing.paddle.delayedBody" : waiting
    ? "billing.paddle.confirmingBody"
    : "billing.paddle.checkoutBody";
  const step = status === "delayed" ? 2 : waiting ? 1 : 0;

  return (
    <main
      dir={dir}
      className="relative mx-auto flex min-h-[80vh] max-w-lg flex-col items-center justify-center px-6 py-16 text-center"
    >
      <div className="w-full rounded-[28px] border border-white/70 bg-white p-8 shadow-[0_30px_80px_rgba(15,23,42,0.16)]">
        <p className="text-[11px] font-black uppercase tracking-[0.18em] text-violet-600">
          {t("billing.paddle.badge", "Bizuply")}
        </p>
        <div className="mt-6 flex justify-center">
          <BizuplyLoader size="lg" compact label="" />
        </div>
        <h1 className="mt-6 text-2xl font-black tracking-tight text-slate-900">
          {t(titleKey)}
        </h1>
        <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">
          {t(bodyKey)}
        </p>
        <ol className="mt-8 space-y-3 text-start text-sm font-semibold text-slate-600">
          {[
            t("billing.paddle.stepPaid"),
            t("billing.paddle.stepVerify"),
            t("billing.paddle.stepAccount"),
            t("billing.paddle.stepRedirect"),
          ].map((label, index) => (
            <li key={label} className="flex items-center gap-3">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${
                  index <= step
                    ? "bg-violet-600 text-white"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                {index + 1}
              </span>
              <span className={index <= step ? "text-slate-800" : ""}>{label}</span>
            </li>
          ))}
        </ol>
        <div className="mt-8 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-violet-600 transition-all duration-500"
            style={{ width: `${Math.min(92, 18 + step * 22)}%` }}
          />
        </div>
        {status === "error" ? (
          <p className="mt-6 text-sm font-bold text-rose-600">
            {t("billing.paddle.unavailable")}
          </p>
        ) : null}
      </div>
    </main>
  );
}
