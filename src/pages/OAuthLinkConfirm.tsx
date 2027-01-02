import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import API from "../api";
import AuthShell, { AuthCard } from "../components/auth/AuthShell";

export default function OAuthLinkConfirm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState("");

  useEffect(() => {
    const token = String(params.get("token") || "").trim();
    if (!token) {
      setError(t("login.oauth.errors.state_invalid"));
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        await API.post("/auth/oauth/link-email/confirm", { token });
        if (!cancelled) navigate("/login?oauth=success", { replace: true });
      } catch {
        if (!cancelled) setError(t("login.oauth.linkEmailExpired"));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [navigate, params, t]);

  return (
    <AuthShell centered withSiteHeader={false}>
      <AuthCard title={t("login.oauth.linkEmailConfirmTitle")} subtitle={t("login.oauth.completing")}>
        {error ? (
          <p className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-bold leading-6 text-rose-600" role="alert">
            {error}
          </p>
        ) : (
          <p className="text-sm font-semibold leading-6 text-slate-600" role="status">
            {t("login.oauth.completing")}
          </p>
        )}
      </AuthCard>
    </AuthShell>
  );
}
