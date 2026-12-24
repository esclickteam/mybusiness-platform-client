import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import { motion, useReducedMotion } from "framer-motion";
import { Globe } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { marketingPublicUrl } from "../../lib/localePath.mjs";
import "../../styles/publicStage.css";
import API from "../../api";
import { visiblePricingPagePackages } from "../../data/pricingPackagesData";
import { applyLiveSalesCatalog, fetchLiveSalesCatalog } from "../../data/liveSalesPackages";
import {
  isRetiredBusinessPricingLine,
  stripRetiredBusinessCopy,
} from "../../lib/retiredBusinessModules";
import { SIGN_UP_URL } from "../public/whatsapp/siteConfig";
import { ScrollProgress } from "../../components/product-marketing";
import { getIntlLocale, getTextDirection } from "../../i18n/localeUtils";
import { useBillingMarket } from "../../billing/useBillingMarket";
import {
  formatMarketMoney,
  persistBillingCountry,
  planAmount,
} from "../../billing/billingMarkets";
import { billingCheckoutErrorMessage } from "../../components/billing/billingCopy";
import "../../components/product-marketing/marketingKit.css";
import "../../styles/PricingServices.css";

const META_WHATSAPP_PRICING_URL =
  "https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/";

function displayedPackagePrice(pkg, billingMarket) {
  if (pkg.livePrice) return pkg.price;
  if (pkg.type === "website") return billingMarket.prices.websiteAnnual;
  if (pkg.type === "yearly") return planAmount("yearly", billingMarket);
  if (pkg.type === "crm_only") return planAmount("crm_only", billingMarket);
  if (pkg.type === "whatsapp_api") return pkg.price;
  return billingMarket.prices.businessMonthly;
}


function formatPlanPrice(amount, currency, language) {
  return formatMarketMoney(amount, currency, getIntlLocale(language));
}


export default function Plans() {
  const { t, i18n } = useTranslation();
  const { user, refreshUser } = useAuth();
  const userId = user?._id || user?.userId || user?.id || null;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reduceMotion = useReducedMotion();
  const billingMarket = useBillingMarket();
  const [liveCatalog, setLiveCatalog] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchLiveSalesCatalog().then((catalog) => {
      if (!cancelled) setLiveCatalog(catalog);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const formattedWebsitePrice = formatPlanPrice(
    billingMarket.prices.websiteAnnual,
    billingMarket.currency,
    i18n.language
  );
  const yearlySavings = formatPlanPrice(
    liveCatalog?.yearlySavings || billingMarket.prices.businessMonthly * 2,
    billingMarket.currency,
    i18n.language
  );

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) localStorage.setItem("affiliate_referral", ref);
  }, [searchParams]);

  const [loadingPlan, setLoadingPlan] = useState(null);

  const goToBusinessRegister = (plan) => {
    const planKey = plan.checkoutPlan || plan.type;
    const params = new URLSearchParams({ plan: planKey });
    const ref =
      new URLSearchParams(window.location.search).get("ref") ||
      localStorage.getItem("affiliate_referral");
    if (ref) {
      params.set("ref", ref);
      localStorage.setItem("affiliate_referral", ref);
    }
    let salesLead = "";
    try {
      salesLead =
        sessionStorage.getItem("bizuply_sales_lead") ||
        localStorage.getItem("bizuply_sales_lead") ||
        "";
    } catch {
      salesLead = "";
    }
    if (salesLead) {
      navigate(`/register/${planKey}/${encodeURIComponent(salesLead)}`);
      return;
    }
    navigate(`/register?${params.toString()}`);
  };

  const handleCheckout = async (plan) => {
    if (plan.externalHref) {
      window.location.assign(plan.externalHref || SIGN_UP_URL);
      return;
    }
    // Guests: business registration (fixed as בעל עסק) → Stripe → account only after payment
    if (!userId) {
      goToBusinessRegister(plan);
      return;
    }

    // Logged-in: website-only has no subscription checkout plan
    if (!plan.checkoutPlan) {
      navigate("/contact", {
        state: {
          prefillMessage: t("pricing.websiteContactMessage", {
            price: formattedWebsitePrice,
          }),
        },
      });
      return;
    }

    try {
      setLoadingPlan(plan.checkoutPlan);

      const res = await API.post("/stripe/create-checkout-session", {
        plan: plan.checkoutPlan,
        includeWebsiteAddon: false,
        language: i18n.language,
        billingCountry: persistBillingCountry(
          user?.billingCountry || billingMarket.billingCountry
        ),
      });

      const data = res.data || {};

      if (data.code === "REGIONAL_PRICE_UNAVAILABLE") {
        alert(billingCheckoutErrorMessage(t, data.code));
        setLoadingPlan(null);
        return;
      }

      if (!data.url) {
        alert(t("pricing.alertCheckoutFailed"));
        setLoadingPlan(null);
        return;
      }
      if (data.waitToken) {
        const { rememberPaddleSignupWait } = await import("../../billing/paddleCheckout");
        rememberPaddleSignupWait(data.waitToken);
      }

      window.location.href = data.url;
    } catch (err) {
      console.error(err);
      const code = err?.response?.data?.code;
      if (
        code === "SUBSCRIPTION_UPGRADE_AVAILABLE" &&
        err?.response?.data?.changePlanAvailable
      ) {
        await upgradeExistingPlan(plan);
        return;
      }
      alert(
        billingCheckoutErrorMessage(
          t,
          code,
          "pricing.alertGenericError"
        )
      );
      setLoadingPlan(null);
    }
  };

  const upgradeExistingPlan = async (plan) => {
    const planLabel = t(`billing.planNames.${plan.checkoutPlan}`, {
      defaultValue: plan.checkoutPlan,
    });
    if (!window.confirm(t("billing.changePlan.confirm", { plan: planLabel }))) {
      setLoadingPlan(null);
      return;
    }
    try {
      await API.post("/stripe/change-plan", { plan: plan.checkoutPlan });
      await refreshUser?.(true);
      alert(t("billing.changePlan.success"));
    } catch (changeErr) {
      console.error(changeErr);
      const changeCode = changeErr?.response?.data?.code;
      alert(
        changeCode
          ? billingCheckoutErrorMessage(t, changeCode, "billing.changePlan.error")
          : t("billing.changePlan.error")
      );
    } finally {
      setLoadingPlan(null);
    }
  };

  const packages = useMemo(
    () =>
      applyLiveSalesCatalog(visiblePricingPagePackages(), liveCatalog).map((pkg) => {
        const tx = (suffix, _he, en) =>
          t(`pricing.packages.${pkg.type}.${suffix}`, {
            defaultValue: en,
          });
        const livePrice = Boolean(
          liveCatalog?.packages?.some((item) => item.key === pkg.type)
        );
        const regionalPrice = displayedPackagePrice({ ...pkg, livePrice }, billingMarket);
        return {
          ...pkg,
          price: regionalPrice,
          currency: billingMarket.currency,
          name: tx("name", pkg.nameHe, pkg.nameEn),
          badge: tx("badge", pkg.badgeHe, pkg.badgeEn),
          description: stripRetiredBusinessCopy(
            tx("description", pkg.descriptionHe, pkg.descriptionEn)
          ),
          note:
            pkg.type === "yearly"
              ? t("pricing.packages.yearly.note", {
                  savings: yearlySavings,
                  defaultValue: pkg.noteEn,
                })
              : tx("note", pkg.noteHe, pkg.noteEn),
          button: tx("button", pkg.buttonHe, pkg.buttonEn),
          pricePeriod: tx("pricePeriod", pkg.pricePeriodHe, pkg.pricePeriodEn),
          allowsWebsiteAddon: false,
          features: pkg.featuresEn
            .map((item, index) =>
              t(`pricing.packages.${pkg.type}.features.${index}`, {
                defaultValue: item,
              })
            )
            .filter((line) => !isRetiredBusinessPricingLine(line))
            .map((line) => stripRetiredBusinessCopy(line)),
        };
      }),
    [billingMarket, liveCatalog, t, yearlySavings]
  );


  const fadeUp = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 28 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-40px" },
        transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
      };


  return (
    <div
      className="co-page pricing-stage pricing-wow pm relative min-h-screen overflow-hidden text-slate-800"
      dir={getTextDirection(i18n.language)}
    >
      <Helmet>
        <title>{t("pricing.seoTitle")}</title>
        <meta name="description" content={t("pricing.seoDescription")} />
        <link rel="canonical" href={marketingPublicUrl("/pricing", i18n.language)} />
      </Helmet>

      <ScrollProgress />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="pricing-wow__orb pricing-wow__orb--a" />
        <div className="pricing-wow__orb pricing-wow__orb--b" />
        <div className="pricing-wow__orb pricing-wow__orb--c" />
        <div className="pricing-wow__grid" />
      </div>

      <main className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-16 sm:px-6 lg:px-8 lg:pt-20 xl:max-w-none">
        {/* Compact title — no fluff hero */}
          <motion.header
          className="stage-hero mx-auto w-full max-w-4xl text-center"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="pricing-wow__brand text-3xl font-black tracking-[-0.05em] sm:text-4xl">
            Bizuply
          </p>
          <h1 className="pricing-wow__title mt-4 text-4xl font-black leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
            {t("pricing.addonsTitle")}
          </h1>
        </motion.header>

        {/* 1) System / platform packages first */}
        <section
          id="platform-packages"
          className="mx-auto mt-14 w-full scroll-mt-28 sm:mt-16"
        >
          <motion.div className="mx-auto max-w-3xl text-center" {...fadeUp}>
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/85 px-4 py-1.5 text-sm font-black text-indigo-700 shadow-lg shadow-indigo-100/60">
              <Globe size={14} aria-hidden="true" />
              {t("pricing.platformBadge")}
            </div>
            <h2 className="mt-5 text-3xl font-black tracking-[-0.04em] text-slate-900 sm:text-4xl">
              {t("pricing.platformTitle")}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base font-semibold leading-7 text-slate-600">
              {stripRetiredBusinessCopy(t("pricing.platformSubtitle"))}
            </p>
          </motion.div>

          <div className="mx-auto mt-12 grid w-full grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {packages.map((plan, index) => {
              const isLoading =
                plan.checkoutPlan != null && loadingPlan === plan.checkoutPlan;
              return (
                <motion.article
                  key={plan.type}
                  {...fadeUp}
                  transition={{
                    duration: 0.55,
                    delay: reduceMotion ? 0 : 0.06 + index * 0.07,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`relative flex min-w-0 flex-col self-stretch overflow-hidden rounded-[2.25rem] border p-3 backdrop-blur-xl transition duration-300 hover:-translate-y-2 ${
                    plan.highlighted
                      ? "border-indigo-200 bg-gradient-to-br from-teal-100/80 via-violet-100 to-sky-100 shadow-[0_30px_100px_rgba(79,70,229,0.26)]"
                      : "border-white/80 bg-white/75 shadow-[0_24px_80px_rgba(79,70,229,0.12)]"
                  }`}
                >
                  <div
                    className={`relative flex h-full flex-1 flex-col rounded-[1.85rem] border p-5 lg:p-4 ${
                      plan.highlighted
                        ? "border-white/50 bg-white/55"
                        : "border-slate-100 bg-white"
                    }`}
                  >
                    <div className="relative flex flex-1 flex-col text-start">
                      <div className="mb-5 inline-flex rounded-full bg-indigo-50 px-3.5 py-1.5 text-sm font-black text-indigo-700">
                        {plan.badge}
                      </div>

                      <h3 className="text-2xl font-black tracking-[-0.03em] sm:text-3xl">
                        {plan.name}
                      </h3>

                      <div className="mt-7 flex items-end gap-2">
                        <span className="text-5xl font-black tracking-[-0.05em] sm:text-6xl">
                          {formatPlanPrice(plan.price, plan.currency, i18n.language)}
                        </span>
                        <span className="pb-2 text-sm font-black text-slate-500">
                          {plan.pricePeriod}
                        </span>
                      </div>

                      {plan.type === "whatsapp_api" ? (
                        <p className="mt-3 text-sm font-semibold leading-6 text-slate-700">
                          <a className="underline" href={META_WHATSAPP_PRICING_URL} target="_blank" rel="noopener noreferrer">
                            {t("pricing.packages.whatsapp_api.metaLink", {
                              defaultValue: "Meta's message pricing",
                            })}
                          </a>
                        </p>
                      ) : null}

                      {plan.note ? (
                        <p className="mt-3 text-sm font-semibold leading-6 text-slate-700">
                          {plan.note}
                        </p>
                      ) : null}

                      <div className="mt-6 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

                      <ul className="mt-6 grid gap-2.5">
                        {plan.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2.5">
                            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-500 text-[10px] text-white">
                              ✓
                            </span>
                            <span className="text-sm font-bold leading-5 text-slate-600">
                              {feature}
                            </span>
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        onClick={() => handleCheckout(plan)}
                        disabled={isLoading}
                        className={`group mt-auto inline-flex min-h-12 w-full items-center justify-center whitespace-nowrap rounded-[2px] px-4 py-3.5 text-sm font-black shadow-xl transition duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 sm:px-6 sm:text-base ${
                          "mt-8"
                        } ${
                          plan.highlighted
                            ? "bg-slate-900 text-white hover:bg-slate-800"
                            : "border border-violet-200 bg-gradient-to-l from-violet-50 via-sky-50 to-cyan-50 text-slate-900"
                        }`}
                      >
                        {isLoading ? t("pricing.processing") : plan.button}
                        {!isLoading && (
                          <span className="ms-2 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                            →
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>
      </main>

    </div>
  );
}
