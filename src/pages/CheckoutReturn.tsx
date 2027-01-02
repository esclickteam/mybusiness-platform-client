import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import API from "../api";
import { useAuth } from "../context/AuthContext";
import AuthShell, { AuthCard } from "../components/auth/AuthShell";
import { resolvePostLoginDestination } from "../utils/safeInternalRedirect";

const POLL_MS = 2000;
const WAIT_MS = 120000;

type ReturnStatus = {
  status?: string;
  destination?: string;
  email?: string | null;
  plan?: string | null;
  userId?: string | null;
};

export default function CheckoutReturn() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken, user } = useAuth();
  const token = params.get("token") || "";
  const [phase, setPhase] = useState<"checking" | "waiting" | "login" | "failed" | "timeout" | "unknown">(
    token ? "checking" : "unknown"
  );
  const [email, setEmail] = useState("");
  const started = useMemo(() => Date.now(), []);

  useEffect(() => {
    if (!token) return undefined;
    let stopped = false;
    let timer: number | undefined;

    const finish = async (status: ReturnStatus) => {
      const destination = status.destination || "/pricing";
      try {
        const { data } = await API.post(
          "/billing/checkout-return/session",
          { token },
          { withCredentials: true }
        );
        if (data?.accessToken && data?.user) {
          loginWithToken(data.user, data.accessToken, { skipRedirect: true });
          const next =
            data.destination ||
            resolvePostLoginDestination({
              role: data.user.role,
              businessId: data.user.businessId,
              subscriptionPlan: data.user.subscriptionPlan,
            });
          navigate(next, { replace: true });
          return;
        }
      } catch {
        /* fall through to the current session or an explicit login */
      }
      const currentId = user && (user._id || user.id);
      if (currentId && status.userId && String(currentId) === String(status.userId)) {
        navigate(destination, { replace: true });
        return;
      }
      setEmail(status.email || "");
      setPhase("login");
    };

    const poll = async () => {
      if (stopped) return;
      try {
        const { data } = await API.get("/billing/checkout-return", {
          params: { token },
        });
        if (stopped) return;
        if (data?.status === "ready") {
          await finish(data);
          return;
        }
        if (data?.status === "failed") {
          setPhase("failed");
          return;
        }
        if (data?.status === "unknown") {
          setPhase("unknown");
          return;
        }
        const elapsed = Date.now() - started;
        setPhase(elapsed > 15000 ? "waiting" : "checking");
        if (elapsed >= WAIT_MS) {
          setPhase("timeout");
          return;
        }
      } catch {
        if (Date.now() - started >= WAIT_MS) {
          setPhase("timeout");
          return;
        }
      }
      timer = window.setTimeout(poll, POLL_MS);
    };

    void poll();
    return () => {
      stopped = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [token, navigate, loginWithToken, user, started]);

  const title =
    phase === "failed" || phase === "timeout" || phase === "unknown"
      ? t("checkoutReturn.problemTitle")
      : phase === "login"
        ? t("checkoutReturn.loginTitle")
        : t("checkoutReturn.title");

  const body =
    phase === "waiting"
      ? t("checkoutReturn.waiting")
      : phase === "failed"
        ? t("checkoutReturn.failed")
        : phase === "timeout"
          ? t("checkoutReturn.timeout")
          : phase === "unknown"
            ? t("checkoutReturn.unknown")
            : phase === "login"
              ? t("checkoutReturn.loginBody")
              : "";

  return (
    <AuthShell centered withSiteHeader={false}>
      <AuthCard productLogo title={title} subtitle={body}>
        {phase === "login" ? (
          <Link
            className="inline-flex w-full items-center justify-center rounded-2xl bg-violet-600 px-4 py-3 text-sm font-bold text-white"
            to={`/login?redirect=${encodeURIComponent("/checkout/return?token=" + token)}${email ? `&email=${encodeURIComponent(email)}` : ""}`}
          >
            {t("checkoutReturn.loginAction")}
          </Link>
        ) : null}
        {phase === "failed" || phase === "timeout" || phase === "unknown" ? (
          <a
            className="inline-flex w-full items-center justify-center rounded-2xl bg-violet-600 px-4 py-3 text-sm font-bold text-white"
            href="mailto:support@bizuply.com"
          >
            {t("checkoutReturn.support")}
          </a>
        ) : null}
      </AuthCard>
    </AuthShell>
  );
}
