import React, { useEffect, useMemo, useState, startTransition, useCallback, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowLeftRight,
  Bot,
  CalendarCheck2,
  ChevronDown,
  ChevronLeft,
  ClipboardList,
  Globe,
  Handshake,
  Headset,
  Image as ImageIcon,
  Megaphone,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Settings2,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { marketingPublicUrl } from "../../lib/localePath.mjs";
import "../../styles/publicStage.css";
import API from "../../api";
import {
  PRICING_ADDONS,
  PRICING_CATEGORY_ACCENTS,
  PRICING_CATEGORY_LABELS,
  PRICING_CATEGORY_ORDER,
  PRICING_SERVICE_PURCHASE,
} from "../../data/pricingAddonsData";
import {
  PRICING_PAGE_PACKAGES,
  WEBSITE_ADDON,
} from "../../data/pricingPackagesData";
import {
  isRetiredBusinessPricingLine,
  stripRetiredBusinessCopy,
} from "../../lib/retiredBusinessModules";
import { SIGN_UP_URL } from "../public/whatsapp/siteConfig";
import ServiceDetailModal from "../../components/pricing/ServiceDetailModal";
import ServicePurchasePanel from "../../components/pricing/ServicePurchasePanel";
import { ScrollProgress } from "../../components/product-marketing";
import {
  loadPendingPurchaseIntent,
} from "../../utils/pendingPurchaseIntent";
import { getActivePricingPlan } from "../../utils/servicePurchaseFlow";
import { coerceSupportedLanguage } from "../../i18n/languages";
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

const ICON_MAP = {
  headset: Headset,
  "calendar-check": CalendarCheck2,
  handshake: Handshake,
  bot: Bot,
  sparkles: Sparkles,
  megaphone: Megaphone,
  message: MessageCircle,
  globe: Globe,
  "user-tie": UserRound,
  refresh: RefreshCw,
  clipboard: ClipboardList,
  settings: Settings2,
  image: ImageIcon,
  migrate: ArrowLeftRight,
  package: Package,
};

function AddonIcon({ name, accent }) {
  const Icon = ICON_MAP[name] || Sparkles;
  return (
    <span
      className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/80 shadow-sm"
      style={{
        background: `linear-gradient(145deg, ${accent}24, ${accent}0d)`,
        color: accent,
      }}
    >
      <Icon size={22} strokeWidth={2.15} aria-hidden="true" />
    </span>
  );
}

function formatPlanPrice(amount, currency, language) {
  return formatMarketMoney(amount, currency, getIntlLocale(language));
}

function localizeService(addon, t, language) {
  const useHe = coerceSupportedLanguage(language) === "he";
  const tx = (key, he, en) =>
    t(key, { defaultValue: useHe ? he : en || he });
  return {
    ...addon,
    displayName: tx(`pricing.addons.${addon.key}.name`, addon.name, addon.nameEn),
    displayDescription: tx(
      `pricing.addons.${addon.key}.description`,
      addon.description,
      addon.descriptionEn
    ),
    displayPrice: tx(
      `pricing.addons.${addon.key}.price`,
      addon.priceLabel,
      addon.priceLabelEn
    ),
    displayDetails: (useHe ? addon.details : addon.detailsEn).map((item, index) =>
      tx(`pricing.addons.${addon.key}.details.${index}`, item, item)
    ),
    displayTracks: (addon.tracks || []).map((track, index) => ({
      label: tx(
        `pricing.addons.${addon.key}.tracks.${index}.label`,
        track.label,
        track.labelEn
      ),
      price: tx(
        `pricing.addons.${addon.key}.tracks.${index}.price`,
        track.price,
        track.priceEn
      ),
    })),
    displayExtras: (addon.extras || []).map((extra, index) => ({
      label: tx(
        `pricing.addons.${addon.key}.extras.${index}.label`,
        extra.label,
        extra.labelEn
      ),
      price: tx(
        `pricing.addons.${addon.key}.extras.${index}.price`,
        extra.price,
        extra.priceEn
      ),
    })),
    displayExamples: (useHe ? addon.examples || [] : addon.examplesEn || []).map(
      (item, index) => tx(`pricing.addons.${addon.key}.examples.${index}`, item, item)
    ),
    displayNote: addon.note
      ? tx(`pricing.addons.${addon.key}.note`, addon.note, addon.noteEn)
      : addon.noteEn,
  };
}

function findServiceCatalogKey(serviceKey) {
  return Object.entries(PRICING_SERVICE_PURCHASE).find(([, config]) => {
    if (config.serviceKey === serviceKey) return true;
    return config.trackOptions?.some((option) => option.serviceKey === serviceKey);
  })?.[0] || null;
}

export default function Plans() {
  const { t, i18n } = useTranslation();
  const { user, refreshUser } = useAuth();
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
  const initialPendingIntent = useMemo(() => loadPendingPurchaseIntent(), []);
  const initialPurchaseKey = initialPendingIntent
    ? findServiceCatalogKey(initialPendingIntent.serviceKey)
    : null;
  const continuationRefreshStarted = useRef(false);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) localStorage.setItem("affiliate_referral", ref);
  }, [searchParams]);

  const [loadingPlan, setLoadingPlan] = useState(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [upsellsOpen, setUpsellsOpen] = useState(Boolean(initialPurchaseKey));
  const [detailKey, setDetailKey] = useState(null);
  const [purchaseKey, setPurchaseKey] = useState(initialPurchaseKey);
  const [restoredIntent] = useState(
    initialPurchaseKey ? initialPendingIntent : null
  );
  const [websiteAddonByPlan, setWebsiteAddonByPlan] = useState({
    monthly: false,
    yearly: false,
  });

  const userId = user?._id || user?.userId || user?.id;
  const activePlan = useMemo(() => getActivePricingPlan(user), [user]);
  const websiteAddonLabel = t("pricing.websiteAddon.label", {
    price: formattedWebsiteAddonPrice,
    defaultValue: WEBSITE_ADDON.labelEn,
  });
  const websiteAddonHint = t("pricing.websiteAddon.hint", {
    defaultValue: WEBSITE_ADDON.hintEn,
  });

  const catLabel = (key) => {
    const entry = PRICING_CATEGORY_LABELS[key];
    if (!entry) return key;
    return t(`pricing.categories.${key}`, {
      defaultValue: entry.en,
    });
  };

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

  const categories = useMemo(() => ["all", ...PRICING_CATEGORY_ORDER], []);

  const localizedAddons = useMemo(() => {
    const publicCategories = new Set(PRICING_CATEGORY_ORDER);
    return PRICING_ADDONS.filter(
      (addon) => !addon.hidden && publicCategories.has(addon.category)
    ).map((addon) => localizeService(addon, t, i18n.language));
  }, [i18n.language, t]);

  const filteredAddons = useMemo(() => {
    return localizedAddons.filter((addon) => {
      if (activeCategory !== "all" && addon.category !== activeCategory) {
        return false;
      }
      return true;
    });
  }, [activeCategory, localizedAddons]);

  const addonsByCategory = useMemo(() => {
    const visibleCategories =
      activeCategory === "all"
        ? [...PRICING_CATEGORY_ORDER]
        : PRICING_CATEGORY_ORDER.filter((key) => key === activeCategory);

    return visibleCategories
      .map((category) => {
        const items = filteredAddons
          .filter((addon) => addon.category === category)
          .slice()
          .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
        return {
          category,
          accent: PRICING_CATEGORY_ACCENTS[category] || "#4f46e5",
          items,
          total: items.length,
        };
      })
      .filter((group) => group.total > 0);
  }, [activeCategory, filteredAddons]);

  const detailService = useMemo(
    () => localizedAddons.find((a) => a.key === detailKey) || null,
    [detailKey, localizedAddons]
  );

  const purchaseService = useMemo(
    () => localizedAddons.find((a) => a.key === purchaseKey) || null,
    [purchaseKey, localizedAddons]
  );

  useEffect(() => {
    if (
      !restoredIntent ||
      searchParams.get("bundle") !== "plan_done" ||
      !userId ||
      activePlan ||
      continuationRefreshStarted.current
    ) {
      return undefined;
    }

    continuationRefreshStarted.current = true;
    let cancelled = false;
    let timeoutId;
    const deadline = Date.now() + 30_000;

    const refreshUntilActive = async () => {
      await refreshUser?.(true);
      if (!cancelled && Date.now() < deadline) {
        timeoutId = window.setTimeout(refreshUntilActive, 1_500);
      }
    };

    refreshUntilActive();
    return () => {
      cancelled = true;
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, [activePlan, refreshUser, restoredIntent, searchParams, userId]);

  const openPurchase = (addon) => {
    setDetailKey(null);
    setPurchaseKey(addon.key);
  };

  const goToContactWithAddons = () => {
    navigate("/contact", {
      state: { prefillMessage: t("pricing.addonsContactMessageEmpty") },
    });
  };

  const onCardPointerMove = useCallback((event) => {
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    node.style.setProperty("--pw-mx", `${event.clientX - rect.left}px`);
    node.style.setProperty("--pw-my", `${event.clientY - rect.top}px`);
  }, []);

  const fadeUp = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 28 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-40px" },
        transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
      };

  const renderServiceCard = (addon, index, featured = false) => {
    return (
      <motion.article
        layout={!reduceMotion}
        key={addon.key}
        initial={reduceMotion ? false : { opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97 }}
        transition={{
          duration: 0.35,
          delay: reduceMotion ? 0 : Math.min(index * 0.04, 0.24),
        }}
        onPointerMove={onCardPointerMove}
        className={`pricing-wow__service group flex h-full flex-col rounded-[1.85rem] border border-slate-200/90 bg-white/90 p-4 text-start shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-5 ${
          featured ? "is-featured sm:p-5" : ""
        }`}
        style={{ "--pw-accent": addon.accent }}
      >
        <span className="pricing-wow__sheen" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <AddonIcon name={addon.icon} accent={addon.accent} />
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-[0.14em] text-slate-500">
                {catLabel(addon.category)}
              </p>
              <h3
                className={`mt-1 font-black tracking-[-0.03em] text-slate-900 ${
                  featured ? "text-xl sm:text-2xl" : "text-lg"
                }`}
              >
                {addon.displayName}
              </h3>
            </div>
          </div>

          {addon.featured && (
            <span
              className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-white shadow-sm"
              style={{ background: addon.accent }}
            >
              {t("pricing.addonsFeatured")}
            </span>
          )}
        </div>

        <p
          className={`mt-4 text-sm font-semibold leading-7 text-slate-600 ${
            featured ? "sm:text-[15px]" : "line-clamp-3"
          }`}
        >
          {addon.displayDescription}
        </p>

        <ul className="mt-4 grid gap-1.5">
          {addon.displayDetails.slice(0, featured ? 4 : 3).map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ background: addon.accent }}
              />
              <span className="text-xs font-bold leading-5 text-slate-600 sm:text-[13px]">
                {item}
              </span>
            </li>
          ))}
          {addon.displayDetails.length > (featured ? 4 : 3) && (
            <li className="ps-3.5 text-xs font-bold text-slate-400">
              +{addon.displayDetails.length - (featured ? 4 : 3)}{" "}
              {t("pricing.moreDetails")}
            </li>
          )}
        </ul>

        <div className="mt-auto flex flex-col gap-3 pt-5">
          <p
            className={`font-black tracking-tight ${
              featured ? "text-2xl" : "text-lg"
            }`}
            style={{ color: addon.accent }}
          >
            {addon.displayPrice}
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setDetailKey(addon.key)}
              className="inline-flex h-12 flex-1 items-center justify-center gap-1 rounded-[2px] border border-slate-200 bg-white px-4 text-sm font-black text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              {t("pricing.viewDetails")}
              <ChevronLeft
                size={15}
                className="rtl:rotate-180"
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => openPurchase(addon)}
              className="inline-flex h-12 flex-1 items-center justify-center gap-1.5 rounded-[2px] px-4 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5"
              style={{
                background: `linear-gradient(135deg, ${addon.accent}, ${addon.accent}cc)`,
              }}
            >
              <Plus size={15} />
              {t("pricing.choosePurchase")}
            </button>
          </div>
        </div>
      </motion.article>
    );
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

      <main className="relative mx-auto max-w-7xl px-5 pb-36 pt-16 sm:px-6 lg:px-8 lg:pt-20">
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

        {/* 2) Upsells / managed service packages after system plans */}
        <section
          id="business-services"
          className="relative mx-auto mt-24 max-w-6xl scroll-mt-28 sm:mt-28"
        >
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() =>
                startTransition(() => setUpsellsOpen((prev) => !prev))
              }
              aria-expanded={upsellsOpen}
              aria-controls="pricing-upsells-panel"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-7 py-3.5 text-sm font-black text-slate-900 shadow-[0_14px_40px_rgba(15,23,42,0.1)] transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-emerald-100/80"
            >
              <Sparkles size={16} className="text-emerald-600" aria-hidden="true" />
              {t("pricing.upsellsToggle")}
              <ChevronDown
                size={18}
                className={`text-slate-500 transition ${upsellsOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {upsellsOpen ? (
              <motion.div
                id="pricing-upsells-panel"
                key="upsells-panel"
                initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.28, ease: "easeOut" }}
                className="overflow-hidden"
              >
          <motion.div className="mx-auto mt-10 max-w-3xl text-center" {...fadeUp}>
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-white/90 px-4 py-1.5 text-sm font-black text-emerald-700 shadow-lg shadow-emerald-100/50">
              <Sparkles size={14} aria-hidden="true" />
              {t("pricing.upsellsBadge")}
            </div>
            <h2 className="mt-5 text-3xl font-black tracking-[-0.04em] text-slate-900 sm:text-4xl">
              {t("pricing.upsellsTitle")}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base font-semibold leading-7 text-slate-600 sm:text-lg">
              {t("pricing.addonsSubtitle")}
            </p>
          </motion.div>

          <div className="pricing-wow__cat-sticky mt-10">
            <div className="rounded-[1.75rem] border border-white/80 bg-white/80 p-3 shadow-[0_18px_50px_rgba(15,23,42,0.1)] backdrop-blur-xl sm:p-4">
              <div className="flex gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {categories.map((key) => {
                  const active = activeCategory === key;
                  const accent =
                    key === "all"
                      ? "#0f172a"
                      : PRICING_CATEGORY_ACCENTS[key] || "#4f46e5";
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveCategory(key)}
                      className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
                        active
                          ? "text-white shadow-lg"
                          : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                      }`}
                      style={active ? { background: accent } : undefined}
                    >
                      {catLabel(key)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="mt-6 text-sm font-semibold text-slate-500">
            {t("pricing.addonsCount", { count: filteredAddons.length })}
          </p>

          <div className="mt-5 space-y-12">
            {addonsByCategory.map((group) => (
              <section key={group.category} className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className="inline-flex h-2.5 w-2.5 rounded-full"
                    style={{ background: group.accent }}
                    aria-hidden="true"
                  />
                  <h3 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                    {catLabel(group.category)}
                  </h3>
                  <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-500">
                    {group.total}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <AnimatePresence mode="popLayout">
                    {group.items.map((addon, index) =>
                      renderServiceCard(addon, index, Boolean(addon.featured))
                    )}
                  </AnimatePresence>
                </div>
              </section>
            ))}
          </div>

          {filteredAddons.length === 0 && (
            <div className="mt-8 rounded-[2rem] border border-dashed border-slate-200 bg-white/60 px-6 py-16 text-center">
              <p className="text-base font-bold text-slate-500">
                {t("pricing.addonsEmpty")}
              </p>
            </div>
          )}

          <motion.div
            className="mt-14 overflow-hidden rounded-[2rem] border border-emerald-100 bg-gradient-to-l from-emerald-100 via-sky-100 to-indigo-100 p-8 text-center shadow-[0_24px_70px_rgba(16,185,129,0.16)] sm:p-10"
            {...fadeUp}
          >
            <h3 className="text-2xl font-black text-slate-900 sm:text-3xl">
              {t("pricing.addonsCtaTitle")}
            </h3>
            <p className="mx-auto mt-3 max-w-2xl text-sm font-semibold leading-7 text-slate-600 sm:text-base">
              {t("pricing.addonsCtaText")}
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={goToContactWithAddons}
                className="inline-flex items-center justify-center rounded-full bg-slate-900 px-7 py-3.5 text-sm font-black text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-slate-800"
              >
                {t("pricing.addonsCtaButton")}
              </button>
              <Link
                to="/agents"
                className="inline-flex items-center justify-center rounded-full border border-white/80 bg-white/80 px-7 py-3.5 text-sm font-black text-slate-800 shadow-sm transition hover:-translate-y-0.5"
              >
                {t("pricing.addonsCtaAgents")}
              </Link>
            </div>
          </motion.div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>
      </main>

      <ServiceDetailModal
        service={detailService}
        open={Boolean(detailService)}
        onClose={() => setDetailKey(null)}
        onPurchase={() => detailService && openPurchase(detailService)}
        catLabel={catLabel}
        t={t}
        AddonIcon={AddonIcon}
        purchaseLabel={t("pricing.choosePurchase")}
      />

      <ServicePurchasePanel
        key={purchaseKey || "none"}
        service={purchaseService}
        purchase={
          purchaseService ? PRICING_SERVICE_PURCHASE[purchaseService.key] : null
        }
        open={Boolean(purchaseService)}
        onClose={() => setPurchaseKey(null)}
        user={user}
        activePlan={activePlan}
        restoredIntent={
          restoredIntent && purchaseService
            ? restoredIntent
            : null
        }
        autoContinue={
          searchParams.get("bundle") === "plan_done"
        }
      />
    </div>
  );
}
