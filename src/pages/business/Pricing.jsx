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
import {
  PRICING_PAGE_PACKAGES,
  WEBSITE_ADDON,
} from "../../data/pricingPackagesData";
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
import SubscriptionTermsNotice from "../../components/billing/SubscriptionTermsNotice";
import "../../components/product-marketing/marketingKit.css";
import "../../styles/PricingServices.css";

const META_WHATSAPP_PRICING_URL =
  "https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/";

function displayedPackagePrice(pkg, billingMarket) {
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
  const formattedWebsitePrice = formatPlanPrice(
    billingMarket.prices.websiteAnnual,
    billingMarket.currency,
    i18n.language
  );
  const formattedWebsiteAddonPrice = formatPlanPrice(
    WEBSITE_ADDON.price,
    WEBSITE_ADDON.currency,
    i18n.language
  );
  const yearlySavings = formatPlanPrice(
    billingMarket.prices.businessMonthly * 2,
    billingMarket.currency,
    i18n.language
  );

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) localStorage.setItem("affiliate_referral", ref);
  }, [searchParams]);

  const [loadingPlan, setLoadingPlan] = useState(null);
  const [websiteAddonByPlan, setWebsiteAddonByPlan] = useState({
    monthly: false,
    yearly: false,
  });

  const websiteAddonLabel = t("pricing.websiteAddon.label", {
    price: formattedWebsiteAddonPrice,
    defaultValue: WEBSITE_ADDON.labelEn,
  });
  const websiteAddonHint = t("pricing.websiteAddon.hint", {
    defaultValue: WEBSITE_ADDON.hintEn,
  });

  const toggleWebsiteAddon = (planType) => {
    setWebsiteAddonByPlan((prev) => ({
      ...prev,
      [planType]: !prev[planType],
    }));
  };

  const goToBusinessRegister = (plan, wantsWebsiteAddon) => {
    const planKey = plan.checkoutPlan || plan.type;
    const params = new URLSearchParams({ plan: planKey });
    if (wantsWebsiteAddon) params.set("websiteAddon", "1");
    const ref =
      new URLSearchParams(window.location.search).get("ref") ||
      localStorage.getItem("affiliate_referral");
    if (ref) {
      params.set("ref", ref);
      localStorage.setItem("affiliate_referral", ref);
    }
    navigate(`/register?${params.toString()}`);
  };

  const handleCheckout = async (plan) => {
    if (plan.externalHref) {
      window.location.assign(plan.type === "whatsapp_api" ? SIGN_UP_URL : plan.externalHref);
      return;
    }
    const wantsWebsiteAddon = Boolean(
      plan.allowsWebsiteAddon && websiteAddonByPlan[plan.type]
    );

    // Guests: business registration (fixed as בעל עסק) → Stripe → account only after payment
    if (!userId) {
      goToBusinessRegister(plan, wantsWebsiteAddon);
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
        includeWebsiteAddon: wantsWebsiteAddon,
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
      PRICING_PAGE_PACKAGES.map((pkg) => {
        const tx = (suffix, _he, en) =>
          t(`pricing.packages.${pkg.type}.${suffix}`, {
            defaultValue: en,
          });
        const regionalPrice = displayedPackagePrice(pkg, billingMarket);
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
          allowsWebsiteAddon:
            pkg.allowsWebsiteAddon && billingMarket.id === "israel",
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
    [billingMarket, t, yearlySavings]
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

      <main className="relative mx-auto max-w-7xl px-5 pb-16 pt-16 sm:px-6 lg:px-8 lg:pt-20">
        {/* Compact title — no fluff hero */}
        <motion.header
          className="stage-hero mx-auto max-w-4xl text-center"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="pricing-wow__brand text-3xl font-black tracking-[-0.05em] sm:text-4xl">
            BizUply
          </p>
          <h1 className="pricing-wow__title mt-4 text-4xl font-black leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
            {t("pricing.addonsTitle")}
          </h1>
        </motion.header>

        {/* 1) System / platform packages first */}
        <section
          id="platform-packages"
          className="mx-auto mt-14 max-w-6xl scroll-mt-28 sm:mt-16"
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

          <div className="mt-12 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
            {packages.map((plan, index) => {
              const isLoading =
                plan.checkoutPlan != null && loadingPlan === plan.checkoutPlan;
              const websiteAddonChecked = Boolean(
                plan.allowsWebsiteAddon && websiteAddonByPlan[plan.type]
              );

              return (
                <motion.article
                  key={plan.type}
                  {...fadeUp}
                  transition={{
                    duration: 0.55,
                    delay: reduceMotion ? 0 : 0.06 + index * 0.07,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`relative overflow-hidden rounded-[2.25rem] border p-3 backdrop-blur-xl transition duration-300 hover:-translate-y-2 ${
                    plan.highlighted
                      ? "border-indigo-200 bg-gradient-to-br from-teal-100/80 via-violet-100 to-sky-100 shadow-[0_30px_100px_rgba(79,70,229,0.26)] lg:scale-[1.02]"
                      : "border-white/80 bg-white/75 shadow-[0_24px_80px_rgba(79,70,229,0.12)]"
                  }`}
                >
                  <div
                    className={`relative flex h-full flex-col rounded-[1.85rem] border p-6 sm:p-7 ${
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

                      <p className="mt-3 text-sm font-semibold leading-6 text-slate-600 sm:text-base">
                        {plan.description}
                      </p>

                      <div className="mt-7 flex items-end gap-2">
                        <span className="text-5xl font-black tracking-[-0.05em] sm:text-6xl">
                          {formatPlanPrice(plan.price, plan.currency, i18n.language)}
                        </span>
                        <span className="pb-2 text-sm font-black text-slate-500">
                          {plan.pricePeriod}
                        </span>
                      </div>

                      {websiteAddonChecked && (
                        <p className="mt-2 text-base font-black text-emerald-700">
                          {t("pricing.websiteAddonStripeNote", {
                            packagePrice: formatPlanPrice(
                              plan.price,
                              plan.currency,
                              i18n.language
                            ),
                            period: plan.pricePeriod,
                            websitePrice: formatPlanPrice(
                              WEBSITE_ADDON.price,
                              WEBSITE_ADDON.currency,
                              i18n.language
                            ),
                          })}
                        </p>
                      )}

                      <div className="mt-4 rounded-2xl bg-indigo-50 px-4 py-3 text-sm font-black text-indigo-700">
                        {plan.note}
                      </div>
                      {plan.type === "whatsapp_api" ? (
                        <p className="mt-3 text-sm font-semibold leading-6 text-slate-700">
                          <a className="underline" href={META_WHATSAPP_PRICING_URL} target="_blank" rel="noopener noreferrer">
                            {t("pricing.packages.whatsapp_api.metaLink", {
                              defaultValue: "Meta's message pricing",
                            })}
                          </a>
                        </p>
                      ) : (
                        <SubscriptionTermsNotice plan={plan.type} billingCountry={billingMarket.billingCountry} />
                      )}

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

                      {plan.allowsWebsiteAddon && (
                        <label
                          className={`mt-6 flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3.5 transition ${
                            websiteAddonChecked
                              ? "border-emerald-300 bg-emerald-50/80 shadow-sm"
                              : "border-slate-200 bg-slate-50/70 hover:border-indigo-200"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={websiteAddonChecked}
                            onChange={() => toggleWebsiteAddon(plan.type)}
                            className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                          />
                          <span className="min-w-0">
                            <span className="block text-sm font-black leading-5 text-slate-900">
                              {websiteAddonLabel}
                            </span>
                            <span className="mt-1 block text-xs font-semibold leading-5 text-slate-500">
                              {websiteAddonHint}
                            </span>
                          </span>
                        </label>
                      )}

                      <button
                        type="button"
                        onClick={() => handleCheckout(plan)}
                        disabled={isLoading}
                        className={`group mt-auto inline-flex min-h-12 w-full items-center justify-center rounded-[2px] px-6 py-3.5 text-sm font-black shadow-xl transition duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 sm:text-base ${
                          plan.allowsWebsiteAddon ? "mt-6" : "mt-8"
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
