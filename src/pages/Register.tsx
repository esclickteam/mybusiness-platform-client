import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";

import API from "../api";
import { useTranslation } from "react-i18next";
import AuthShell, { AuthCard } from "../components/auth/AuthShell";
import { useBillingMarket } from "../billing/useBillingMarket";
import SubscriptionTermsNotice from "../components/billing/SubscriptionTermsNotice";
import { createConsentKey, storePrivacyConsent } from "../lib/privacyConsentClient";
import { getManualLanguageChoice } from "../i18n/localeUtils";
import { loadPendingPurchaseIntent } from "../utils/pendingPurchaseIntent";
import { visiblePricingPagePackages } from "../data/pricingPackagesData";
import SocialAuthButtons from "../components/auth/SocialAuthButtons";
import {
  DEFAULT_BIZUPLY_AUTH_PROVIDERS,
  fetchBizuplyAuthProviders,
  oauthErrorMessage,
  startBizuplySocialAuth,
  type SocialProvider,
} from "../components/auth/socialAuth";
import { discardGuidedDemoAuth } from "../guidedDemo/sessionStore";
import { rememberSelectedPlan } from "../utils/selectedPlan";
import { useAuth } from "../context/AuthContext";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

type PricingPlan = "monthly" | "yearly" | "website" | "crm_only" | "whatsapp_api";

const PLAN_LABEL_KEYS: Record<PricingPlan, string> = {
  monthly: "register.planMonthly",
  yearly: "register.planYearly",
  website: "register.planWebsite",
  crm_only: "register.planCrm",
  whatsapp_api: "register.planWhatsapp",
};

function parsePlan(value: string | null | undefined): PricingPlan | null {
  if (value === "monthly" || value === "yearly" || value === "crm_only" || value === "whatsapp_api") {
    return value;
  }
  return null;
}

function storedSalesLead(): string {
  try {
    return (
      String(sessionStorage.getItem("bizuply_sales_lead") || "").trim() ||
      String(localStorage.getItem("bizuply_sales_lead") || "").trim()
    );
  } catch {
    return "";
  }
}

function salesLeadFromLocation(searchParams: URLSearchParams, pathLead?: string): string {
  const fromQuery = String(searchParams.get("salesLead") || "").trim();
  if (fromQuery) return fromQuery;
  if (typeof window !== "undefined") {
    const fromHash = new URLSearchParams(String(window.location.hash || "").replace(/^#/, "")).get(
      "salesLead"
    );
    if (fromHash) return String(fromHash).trim();
  }
  const fromPath = String(pathLead || "").trim();
  if (fromPath) return fromPath;
  return storedSalesLead();
}

export default function Register() {
  const { t, i18n } = useTranslation();
  const billingMarket = useBillingMarket();
  const navigate = useNavigate();
  const { plan: planParam, salesLead: leadParam } = useParams();
  const [searchParams] = useSearchParams();

  const selectedPlan = parsePlan(searchParams.get("plan") || planParam);
  const { login } = useAuth();
  useEffect(() => {
    if (selectedPlan) rememberSelectedPlan(selectedPlan);
  }, [selectedPlan]);
  useEffect(() => {
    if (searchParams.get("plan") === "website") {
      navigate("/pricing", { replace: true });
    }
  }, [navigate, searchParams]);
  const pendingPurchaseIntent = loadPendingPurchaseIntent();
  const pendingPurchaseSignup =
    searchParams.get("purchaseIntent") === "1" &&
    searchParams.get("redirect") === "/pricing" &&
    Boolean(pendingPurchaseIntent);
  // Kept for plan-first redirect exception only (staged upsell).
  const includeWebsiteAddon = false;
  const checkoutCancelled = searchParams.get("checkout") === "cancel";
  const referralCode =
    searchParams.get("ref") || localStorage.getItem("affiliate_referral") || "";

  const [error, setError] = useState("");
  const [socialProviders, setSocialProviders] = useState<SocialProvider[]>(
    DEFAULT_BIZUPLY_AUTH_PROVIDERS
  );
  const [socialBusy, setSocialBusy] = useState<SocialProvider | "email" | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const consentKeyRef = useRef(createConsentKey());

  const oauthQueryError = oauthErrorMessage(
    searchParams.get("oauth_error"),
    searchParams.get("provider"),
    t
  );

  const salesLead = salesLeadFromLocation(searchParams, leadParam);

  useEffect(() => {
    discardGuidedDemoAuth();
  }, []);

  useEffect(() => {
    let alive = true;
    void fetchBizuplyAuthProviders().then((list) => {
      if (alive) setSocialProviders(list);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (referralCode) localStorage.setItem("affiliate_referral", referralCode);
  }, [referralCode]);

  useEffect(() => {
    if (!salesLead) return;
    try {
      sessionStorage.setItem("bizuply_sales_lead", salesLead);
      localStorage.setItem("bizuply_sales_lead", salesLead);
    } catch {
      /* ignore */
    }
    if (!selectedPlan) return;
    void API.post("/public/bizuply-sales-register-open", {
      salesLead,
      plan: selectedPlan,
    }).catch(() => undefined);
  }, [salesLead, selectedPlan]);

  if (!selectedPlan && salesLead) {
    const packages = visiblePricingPagePackages();
    return (
      <AuthShell cardMaxWidthClassName="max-w-[480px]">
        <AuthCard title={t("register.identity.title")} subtitle={t("register.identity.subtitlePaid")}>
          <div className="space-y-3">
            <p className="text-sm font-semibold leading-6 text-slate-700">
              בחרו חבילה לפני התשלום. ההמלצה מהשיחה אינה בחירה.
            </p>
            {packages.map((item) => {
              const plan = item.checkoutPlan || item.type;
              return (
                <Link
                  key={plan}
                  to={`/register/${plan}/${encodeURIComponent(salesLead)}`}
                  className="block rounded-2xl border border-slate-200 bg-white px-4 py-3 text-start no-underline"
                >
                  <p className="text-sm font-black text-slate-900">{item.nameHe}</p>
                  <p className="mt-1 text-sm font-bold text-emerald-800">
                    ${item.price} {item.pricePeriodHe}
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-5 text-slate-600">{item.descriptionHe}</p>
                </Link>
              );
            })}
          </div>
        </AuthCard>
      </AuthShell>
    );
  }

  const language = getManualLanguageChoice() || i18n.language;

  const requireTerms = () => {
    if (termsAccepted) return true;
    setError(t("register.termsRequired"));
    return false;
  };

  const saveRegisterConsent = (emailAddress: string) =>
    storePrivacyConsent({
      consentKey: consentKeyRef.current,
      source: "register",
      email: emailAddress,
      termsAccepted: true,
      marketingOptIn,
      locale: language,
      plan: selectedPlan || "",
    });

  const startPasswordSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes("@")) {
      setError(t("register.identity.emailInvalid"));
      return;
    }
    if (password.length < 6) {
      setError(t("register.identity.passwordTooShort"));
      return;
    }
    if (!requireTerms()) return;
    setSocialBusy("email");
    setLoading(true);
    try {
      let saved: Awaited<ReturnType<typeof saveRegisterConsent>>;
      try {
        saved = await saveRegisterConsent(clean);
      } catch {
        setError(t("register.consentSaveFailed"));
        return;
      }
      const { data } = await API.post<{ url?: string; created?: boolean }>("/auth/signup/email/password", {
        email: clean,
        password,
        plan: selectedPlan || undefined,
        referralCode: referralCode || undefined,
        language,
        billingCountry: billingMarket.billingCountry,
        clientOrigin: typeof window !== "undefined" ? window.location.origin : undefined,
        ...(saved.status === "stored" ? { consentKey: consentKeyRef.current } : {}),
      });
      if (selectedPlan) {
        if (!data?.url) {
          setError(t("register.checkoutFailed"));
          return;
        }
        window.location.href = data.url;
        return;
      }
      await login(clean, password, { skipRedirect: true });
      navigate("/pricing", { replace: true });
    } catch (err) {
      const apiErr = err as { response?: { data?: { code?: string } } };
      const code = apiErr.response?.data?.code;
      if (code === "consent_required") setError(t("register.consentSaveFailed"));
      else if (code === "email_registered" || code === "EMAIL_ALREADY_REGISTERED") {
        setError(t("register.emailExists"));
      } else if (code === "password_too_short" || code === "PASSWORD_TOO_SHORT") {
        setError(t("register.identity.passwordTooShort"));
      } else setError(t("register.checkoutFailed"));
    } finally {
      setLoading(false);
      setSocialBusy(null);
    }
  };

  const handleSocialStart = async (provider: SocialProvider) => {
    setError("");
    if (!requireTerms()) return;
    setSocialBusy(provider);
    let saved: Awaited<ReturnType<typeof saveRegisterConsent>>;
    try {
      saved = await saveRegisterConsent("");
    } catch {
      setError(t("register.consentSaveFailed"));
      setSocialBusy(null);
      return;
    }
    startBizuplySocialAuth(provider, {
      intent: "signup",
      language,
      plan: selectedPlan,
      websiteAddon: includeWebsiteAddon,
      referralCode: referralCode || undefined,
      purchaseIntent: pendingPurchaseSignup,
      consentKey: saved.status === "stored" ? consentKeyRef.current : undefined,
    });
  };

  return (
    <AuthShell cardMaxWidthClassName="max-w-[480px]">
      <AuthCard
        title={t("register.identity.title")}
        subtitle={
          selectedPlan
            ? t("register.identity.subtitlePaid")
            : t("register.identity.subtitleFree")
        }
      >
        <div className="space-y-4">
          {selectedPlan ? (
            <div className="rounded-2xl border border-emerald-100 bg-gradient-to-l from-emerald-50 to-sky-50 px-4 py-3 text-start">
              <p className="text-sm font-black text-emerald-900">
                {t("register.selectedPlan", { plan: t(PLAN_LABEL_KEYS[selectedPlan]) })}
              </p>
              {includeWebsiteAddon ? (
                <p className="mt-1 text-xs font-semibold text-emerald-800/80">
                  {t("register.websiteAddonNote")}
                </p>
              ) : null}
              <p className="mt-1 text-xs font-semibold text-emerald-800/70">
                {t("register.identity.checkoutNote")}
              </p>
              <SubscriptionTermsNotice plan={selectedPlan} billingCountry={billingMarket.billingCountry} />
            </div>
          ) : null}

          {checkoutCancelled ? (
            <p
              className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-bold leading-6 text-amber-800"
              role="status"
            >
              {t("register.checkoutCancelled")}
            </p>
          ) : null}

          <div className="space-y-3 text-start">
            <label className="flex items-start gap-3 text-sm font-semibold leading-6 text-slate-700">
              <input
                type="checkbox"
                className="mt-1"
                checked={termsAccepted}
                onChange={(event) => setTermsAccepted(event.target.checked)}
              />
              <span>{t("register.termsConsent")}</span>
            </label>
            <label className="flex items-start gap-3 text-sm font-semibold leading-6 text-slate-700">
              <input
                type="checkbox"
                className="mt-1"
                checked={marketingOptIn}
                onChange={(event) => setMarketingOptIn(event.target.checked)}
              />
              <span>{t("register.marketingConsent")}</span>
            </label>
          </div>

          <SocialAuthButtons
            providers={socialProviders}
            labels={{
              google: t("login.continueGoogle"),
              microsoft: t("login.continueMicrosoft"),
            }}
            orLabel={t("login.or")}
            redirectingLabel={t("login.redirecting")}
            busy={socialBusy}
            onStart={handleSocialStart}
            divider="below"
          />

          <form onSubmit={startPasswordSignup} className="space-y-3 text-start">
            <label className="block text-sm font-bold text-slate-700">
              {t("register.email")}
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@company.com"
                className="mt-1 h-12 w-full rounded-2xl border border-slate-200 px-4 text-sm font-semibold text-slate-900"
              />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              {t("register.password")}
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={t("register.passwordPlaceholder")}
                className="mt-1 h-12 w-full rounded-2xl border border-slate-200 px-4 text-sm font-semibold text-slate-900"
              />
            </label>
            <button
              type="submit"
              disabled={loading || socialBusy !== null}
              className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-violet-700 px-4 text-sm font-black text-white disabled:opacity-70"
            >
              {selectedPlan ? t("register.continueToPayment") : t("register.submit")}
            </button>
          </form>

          {error || oauthQueryError ? (
            <p
              className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-bold leading-6 text-rose-600"
              role="alert"
            >
              {error || oauthQueryError}
            </p>
          ) : null}

          <p className="pt-1 text-center text-sm font-semibold text-slate-600">
            {t("register.haveAccount")}{" "}
            <Link
              to={selectedPlan ? `/login?plan=${encodeURIComponent(selectedPlan)}` : "/login"}
              className="font-black text-violet-700 transition hover:text-indigo-700"
            >
              {t("register.loginCta")}
            </Link>
          </p>
        </div>
      </AuthCard>
    </AuthShell>
  );
}
