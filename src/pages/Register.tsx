import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Mail } from "lucide-react";

import API from "../api";
import { useTranslation } from "react-i18next";
import AuthShell, { AuthCard } from "../components/auth/AuthShell";
import { persistBillingCountry } from "../billing/billingMarkets";
import { useBillingMarket } from "../billing/useBillingMarket";
import SubscriptionTermsNotice from "../components/billing/SubscriptionTermsNotice";
import { createConsentKey, storePrivacyConsent } from "../lib/privacyConsentClient";
import { rememberedContentPath, sendContentEvent } from "../lib/publicContentAnalytics.mjs";
import { analyticsAllowed, marketingAllowed, NOTICE_VERSION } from "../lib/trackingConsent";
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

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

type PricingPlan = "monthly" | "yearly" | "website" | "crm_only" | "whatsapp_api";
type Step = "identity" | "otp";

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
  const [purchaseIntentValidationFailed, setPurchaseIntentValidationFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialProviders, setSocialProviders] = useState<SocialProvider[]>(
    DEFAULT_BIZUPLY_AUTH_PROVIDERS
  );
  const [socialBusy, setSocialBusy] = useState<SocialProvider | "otp" | "email" | null>(null);
  const [step, setStep] = useState<Step>("identity");
  const [email, setEmail] = useState("");
  const [emailMasked, setEmailMasked] = useState("");
  const [otp, setOtp] = useState("");
  const [otpCooldown, setOtpCooldown] = useState(0);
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
    if (selectedPlan || pendingPurchaseSignup || purchaseIntentValidationFailed || salesLead) return;
    const params = new URLSearchParams();
    if (referralCode) params.set("ref", referralCode);
    const qs = params.toString();
    navigate(qs ? `/pricing?${qs}` : "/pricing", { replace: true });
  }, [
    navigate,
    pendingPurchaseSignup,
    purchaseIntentValidationFailed,
    referralCode,
    salesLead,
    selectedPlan,
  ]);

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

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const id = window.setInterval(() => {
      setOtpCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [otpCooldown]);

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

  if (!selectedPlan && !pendingPurchaseSignup && !purchaseIntentValidationFailed) {
    return null;
  }

  const language = getManualLanguageChoice() || i18n.language;

  const consentPayload = {
    consentKey: consentKeyRef.current,
    termsAccepted,
    marketingOptIn,
    noticeVersion: NOTICE_VERSION,
    locale: language,
    plan: selectedPlan,
  };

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

  const handleSocialStart = async (provider: SocialProvider) => {
    setError("");
    if (!requireTerms()) return;
    setSocialBusy(provider);
    let saved: Awaited<ReturnType<typeof saveRegisterConsent>>;
    try {
      saved = await saveRegisterConsent(email.trim().toLowerCase());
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

  const startEmailOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes("@")) {
      setError(t("register.identity.emailInvalid"));
      return;
    }
    if (!selectedPlan) {
      setError(t("register.genericError"));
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
      const { data } = await API.post("/auth/signup/email/start", {
        email: clean,
        plan: selectedPlan,
        includeWebsiteAddon,
        websiteAddon: includeWebsiteAddon,
        referralCode: referralCode || undefined,
        language,
        billingCountry: persistBillingCountry(billingMarket.billingCountry),
        clientOrigin: typeof window !== "undefined" ? window.location.origin : undefined,
        ...(saved.status === "stored" ? consentPayload : {}),
      });
      setEmailMasked(String(data?.emailMasked || clean));
      setOtpCooldown(Number(data?.cooldownSeconds || 60) || 60);
      setStep("otp");
    } catch (err) {
      const apiErr = err as { response?: { data?: { code?: string } } };
      const code = apiErr.response?.data?.code;
      if (code === "consent_required") setError(t("register.consentSaveFailed"));
      else if (code === "email_registered") setError(t("register.emailExists"));
      else if (code === "whatsapp_account") setError(t("login.oauth.errors.whatsapp_account"));
      else if (code === "otp_cooldown") setError(t("login.oauth.errors.otp_cooldown"));
      else setError(t("register.identity.sendFailed"));
    } finally {
      setLoading(false);
      setSocialBusy(null);
    }
  };

  const resendOtp = async () => {
    if (otpCooldown > 0) return;
    setError("");
    setSocialBusy("otp");
    try {
      const { data } = await API.post("/auth/signup/email/send", {});
      setOtpCooldown(Number(data?.cooldownSeconds || 60) || 60);
      if (data?.emailMasked) setEmailMasked(String(data.emailMasked));
    } catch (err) {
      const apiErr = err as { response?: { data?: { code?: string; cooldownSeconds?: number } } };
      const code = apiErr.response?.data?.code;
      if (code === "otp_cooldown") {
        setOtpCooldown(Number(apiErr.response?.data?.cooldownSeconds || 60) || 60);
      }
      setError(t("register.identity.sendFailed"));
    } finally {
      setSocialBusy(null);
    }
  };

  const verifyOtpAndPay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const code = otp.replace(/\D/g, "");
    if (code.length !== 6) {
      setError(t("login.oauth.errors.otp_invalid"));
      return;
    }
    setLoading(true);
    setSocialBusy("otp");
    try {
      const { data } = await API.post<{ url?: string; waitToken?: string }>(
        "/auth/signup/email/verify",
        { code }
      );
      if (!data?.url) {
        setError(t("register.checkoutFailed"));
        return;
      }
      const { rememberPaddleSignupWait } = await import("../billing/paddleCheckout");
      rememberPaddleSignupWait(data.waitToken);
      if (marketingAllowed() && window.fbq) window.fbq("track", "InitiateCheckout");
      const contentPath = rememberedContentPath();
      if (analyticsAllowed() && contentPath) {
        sendContentEvent({ event: "content_signup", path: contentPath });
      }
      window.location.href = data.url;
    } catch (err) {
      const apiErr = err as { response?: { data?: { code?: string } } };
      const code = apiErr.response?.data?.code || "otp_invalid";
      setError(
        t(`login.oauth.errors.${code}`, { defaultValue: t("login.oauth.errors.otp_invalid") })
      );
    } finally {
      setLoading(false);
      setSocialBusy(null);
    }
  };

  /** Staged unpaid exception: still uses /auth/register without a plan. */
  const handlePurchaseIntentEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(t("register.identity.useSocialForIntent"));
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

          {step === "identity" ? (
            <>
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
              />

              <form
                onSubmit={selectedPlan ? startEmailOtp : handlePurchaseIntentEmail}
                className="space-y-3"
              >
                <div className="text-start">
                  <label htmlFor="register-email" className="mb-2 block text-sm font-bold text-slate-700">
                    {t("register.identity.continueEmail")}
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="register-email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="name@company.com"
                      value={email}
                      onChange={(ev) => setEmail(ev.target.value)}
                      required
                      dir="ltr"
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-white pe-11 ps-4 text-start text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
                    />
                  </div>
                </div>

                {error || oauthQueryError ? (
                  <p
                    className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-bold leading-6 text-rose-600"
                    role="alert"
                  >
                    {error || oauthQueryError}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={loading || socialBusy !== null}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#2541F5] text-base font-black text-white shadow-[0_14px_30px_rgba(37,65,245,0.28)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading
                    ? t("register.identity.sendingCode")
                    : selectedPlan
                      ? t("register.identity.sendCode")
                      : t("register.submit")}
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={verifyOtpAndPay} className="space-y-3">
              <p className="text-sm font-semibold leading-6 text-slate-600">
                {t("register.identity.otpHint", { email: emailMasked || email })}
              </p>
              <div className="text-start">
                <label htmlFor="register-otp" className="mb-2 block text-sm font-bold text-slate-700">
                  {t("login.oauth.otpLabel")}
                </label>
                <input
                  id="register-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  name="otp"
                  value={otp}
                  onChange={(ev) => setOtp(ev.target.value.replace(/\D/g, "").slice(0, 6))}
                  maxLength={6}
                  dir="ltr"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-center text-lg font-black tracking-[0.35em] text-slate-900 outline-none transition focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
                />
              </div>
              <button
                type="button"
                disabled={otpCooldown > 0 || socialBusy !== null}
                onClick={() => void resendOtp()}
                className="text-sm font-bold text-violet-700 disabled:text-slate-400"
              >
                {otpCooldown > 0
                  ? t("login.oauth.otpResendIn", { seconds: otpCooldown })
                  : t("login.oauth.otpResend")}
              </button>

              {error ? (
                <p
                  className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-bold leading-6 text-rose-600"
                  role="alert"
                >
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={loading || socialBusy !== null}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#2541F5] text-base font-black text-white shadow-[0_14px_30px_rgba(37,65,245,0.28)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading
                  ? t("register.redirectingToPayment")
                  : t("register.identity.verifyAndPay")}
              </button>
              <button
                type="button"
                className="w-full text-sm font-bold text-slate-500"
                onClick={() => {
                  setStep("identity");
                  setOtp("");
                  setError("");
                }}
              >
                {t("register.identity.changeEmail")}
              </button>
            </form>
          )}

          <p className="pt-1 text-center text-sm font-semibold text-slate-600">
            {t("register.haveAccount")}{" "}
            <Link
              to="/login"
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
