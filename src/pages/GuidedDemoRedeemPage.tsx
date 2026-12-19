import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { peekGuidedDemo, redeemGuidedDemo } from "../api/guidedDemoApi";
import { backupCurrentAuth, clearGuidedDemoLocal, writeGuidedDemoSession } from "../guidedDemo/sessionStore";
import { useAuth } from "../context/AuthContext";
import BizuplyLoader from "../components/ui/BizuplyLoader";
import { getTextDirection } from "../i18n/localeUtils";
import { applyUiLanguage } from "../i18n/persistLanguage";
import { normalizeLanguage } from "../i18n/languages";

export default function GuidedDemoRedeemPage() {
  const { token = "" } = useParams<{ token: string }>();
  const { loginWithToken } = useAuth() as {
    loginWithToken: (user: unknown, token: string, opts?: { skipRedirect?: boolean }) => void;
  };
  const [state, setState] = useState<"loading" | "ready" | "expired" | "invalid" | "error">("loading");
  const [preview, setPreview] = useState<{
    customerName?: string;
    modules?: { title: string }[];
    locale?: string;
    language?: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  const { t, i18n } = useTranslation();
  const pageDir = getTextDirection(i18n.language);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await peekGuidedDemo(token);
        if (!alive) return;
        if (!data?.ok && data?.code === "DEMO_TOKEN_INVALID") {
          setState("invalid");
          return;
        }
        if (!data?.ok) {
          setState("expired");
          return;
        }
        const locale = normalizeLanguage(data.locale || data.language, { fallback: null });
        if (locale) {
          applyUiLanguage(locale);
        }
        setPreview(data);
        setState("ready");
      } catch (err: any) {
        if (!alive) return;
        const code = err?.response?.data?.code;
        if (code === "DEMO_TOKEN_INVALID") setState("invalid");
        else if (code === "DEMO_EXPIRED" || code === "DEMO_REVOKED") setState("expired");
        else setState("expired");
      }
    })();
    return () => {
      alive = false;
    };
  }, [token]);

  async function enter() {
    if (started.current) return;
    started.current = true;
    setBusy(true);
    setError("");
    try {
      clearGuidedDemoLocal();
      backupCurrentAuth();
      const data = await redeemGuidedDemo(token);
      writeGuidedDemoSession(data.session);
      loginWithToken(data.user, data.accessToken, { skipRedirect: true });
      const businessId = data.user?.businessId;
      const first = data.session?.steps?.[0]?.route || "/dashboard/dashboard";
      window.location.replace(`/business/${businessId}${first}`);
    } catch (err: any) {
      const code = err?.response?.data?.code;
      if (code === "DEMO_EXPIRED" || code === "DEMO_REVOKED") {
        setState("expired");
      } else {
        setError(err?.response?.data?.error || t("leftover.guided.openFailed", "We could not open the demo."));
      }
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (state === "ready") void enter();
    // Enter once the link is valid. The tour chooser is the only opening screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (state === "loading") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f5f6fb]" dir={pageDir}>
        <BizuplyLoader />
      </div>
    );
  }

  if (state === "expired" || state === "invalid") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f5f6fb] p-6" dir={pageDir}>
        <div className="w-full max-w-md rounded-[28px] bg-white p-8 text-center shadow-xl">
          <h1 className="text-2xl font-black text-slate-900">
            {t("leftover.guided.expiredTitle", "This demo link is no longer active")}
          </h1>
          <p className="mt-3 text-sm font-semibold leading-7 text-slate-500">
            {t(
              "leftover.guided.expiredBody",
              "The demo you received has expired. If you want to see it again, contact us for a new link."
            )}
          </p>
          <Link
            to="/contact"
            className="mt-6 inline-flex rounded-2xl bg-[#6D28D9] px-5 py-3 text-sm font-black text-white"
          >
            {t("leftover.guided.contactCta", "Want a new demo? Contact us")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#f5f6fb] p-6" dir={pageDir}>
      <div className="w-full max-w-md rounded-[28px] bg-white p-8 text-center shadow-xl">
        <p className="text-xs font-black tracking-[0.16em] text-violet-500">Bizuply</p>
        <div className="mt-6 grid place-items-center">
          <BizuplyLoader />
        </div>
        <p className="mt-4 text-sm font-bold text-slate-600">
          {preview?.customerName
            ? t("leftover.guided.helloName", "Hi {{name}}", { name: preview.customerName })
            : t("leftover.guided.opening", "Opening…")}
        </p>
        {error ? <p className="mt-3 text-sm font-bold text-rose-600">{error}</p> : null}
        {error ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              started.current = false;
              void enter();
            }}
            className="mt-4 rounded-2xl bg-[#6D28D9] px-4 py-3 text-sm font-black text-white disabled:opacity-60"
          >
            {t("leftover.guided.enter", "Enter the demo")}
          </button>
        ) : null}
      </div>
    </div>
  );
}
