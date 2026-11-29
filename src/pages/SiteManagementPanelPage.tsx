import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ExternalLink,
  Globe2,
  Layers,
  Puzzle,
  Sparkles,
} from "lucide-react";

import { getMySite } from "../api/mySitesApi";
import {
  getSitePlugins,
  updateSitePlugins,
  type SitePluginDefinition,
} from "../api/sitePluginsApi";
import {
  isClientPortalCheckoutRequiredError,
  startClientPortalCheckout,
} from "../api/clientPortalBillingApi";
import {
  isPluginCheckoutRequiredError,
  startPluginCheckout,
} from "../api/pluginBillingApi";
import SitePluginStore from "../components/website/site-management/SitePluginStore";
import SiteBookingPanel from "../components/website/site-management/SiteBookingPanel";
import SitePaymentsPanel from "../components/website/site-management/SitePaymentsPanel";
import SiteMorningInvoicePanel from "../components/website/site-management/SiteMorningInvoicePanel";
import SitePortalMembersPanel from "../components/website/site-management/SitePortalMembersPanel";
import StoreProductsManager from "../components/store/StoreProductsManager";
import BizuplyLoader from "../components/ui/BizuplyLoader";
import { PLUGIN_PANEL_MAP } from "../components/website/site-management/plugins/pluginPanels";
import SiteDynamicPluginPanel from "../components/website/site-management/plugins/SiteDynamicPluginPanel";
import { btnPrimary, btnSecondary } from "../components/website/site-management/siteManagementUi";
import { useTranslation } from "react-i18next";
import { getTextDirection } from "../i18n/localeUtils";
import {
  getPluginAccent,
  getPluginIcon,
  getSectionIcon,
  getSectionMetaForPlugin,
  resolvePluginSection,
  type SitePanelSection,
} from "../data/sitePluginNav";

const CORE_PLUGIN_KEYS = new Set([
  "store",
  "booking",
  "payments",
  "invoices",
  "client-portal",
]);

export default function SiteManagementPanelPage() {
  const { t, i18n } = useTranslation();
  const pageDir = getTextDirection(i18n.language);
  const { businessId = "", siteId = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [savingPlugins, setSavingPlugins] = useState(false);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [siteName, setSiteName] = useState("");
  const [sitePublished, setSitePublished] = useState(false);
  const [publicUrl, setPublicUrl] = useState("");
  const [templateKey, setTemplateKey] = useState("");
  const [catalog, setCatalog] = useState<SitePluginDefinition[]>([]);
  const [enabledPlugins, setEnabledPlugins] = useState<string[]>([]);
  const [detectedFromSite, setDetectedFromSite] = useState<string[]>([]);
  const [activeSection, setActiveSection] = useState<SitePanelSection>(() => {
    const section = searchParams.get("section");
    if (!section) return "overview";
    if (section === "plugins") return "plugins";
    return resolvePluginSection(section);
  });
  const [error, setError] = useState("");

  const basePath = `/business/${businessId}/dashboard`;
  const editorHref = `${basePath}/website/sites/${siteId}/edit`;
  const isTemplateSite = Boolean(String(templateKey || "").trim());

  const loadPanel = useCallback(async () => {
    if (!siteId) return;

    setLoading(true);
    setError("");

    try {
      const [site, plugins] = await Promise.all([
        getMySite(siteId),
        getSitePlugins(siteId),
      ]);

      if (!site) {
        setError(t("sitePlugins.management.siteNotFound"));
        return;
      }

      setSiteName(String(site.name || t("sitePlugins.management.fallbackSite")));
      setSitePublished(Boolean(site.published || site.status === "published"));
      setPublicUrl(String(site.publicUrl || ""));
      setTemplateKey(
        String(site.templateKey || site.templateId || site.templateName || "")
          .trim()
          .toLowerCase()
      );
      setCatalog(plugins.catalog);
      setEnabledPlugins(plugins.enabledPlugins);
      setDetectedFromSite(plugins.detectedFromSite || []);
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.message || t("sitePlugins.management.loadError"));
    } finally {
      setLoading(false);
    }
  }, [siteId, t]);

  useEffect(() => {
    loadPanel();
  }, [loadPanel]);

  // After Stripe success/cancel, refresh entitlement/catalog once the user lands
  // back on the plugins manage screen (access token may have been refreshed).
  useEffect(() => {
    const portalBilling = searchParams.get("portalBilling");
    const pluginBilling = searchParams.get("pluginBilling");
    const isReturn =
      portalBilling === "success" ||
      portalBilling === "cancel" ||
      pluginBilling === "success" ||
      pluginBilling === "cancel";
    if (!isReturn || !siteId) return;

    let cancelled = false;
    (async () => {
      try {
        await loadPanel();
      } finally {
        if (!cancelled) {
        const next = new URLSearchParams(searchParams);
        next.delete("portalBilling");
        next.delete("pluginBilling");
        next.delete("addon");
        if (!next.get("section")) next.set("section", "plugins");
        navigate(
          {
            pathname: location.pathname,
            search: next.toString() ? `?${next.toString()}` : "",
          },
          { replace: true }
        );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
    // Intentionally once per return landing — deps exclude loadPanel churn.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteId, searchParams.get("portalBilling"), searchParams.get("pluginBilling")]);

  useEffect(() => {
    if (
      activeSection === "overview" ||
      activeSection === "plugins" ||
      activeSection === "payments"
    ) {
      return;
    }
    const pluginKey =
      getSectionMetaForPlugin(activeSection, catalog, t).pluginKey ||
      catalog.find((p) => resolvePluginSection(p.key) === activeSection)?.key ||
      "";
    if (pluginKey && !enabledPlugins.includes(pluginKey)) {
      setActiveSection("plugins");
    }
  }, [activeSection, catalog, enabledPlugins]);

  const enabledSet = useMemo(() => new Set(enabledPlugins), [enabledPlugins]);

  const portalEntitled =
    catalog.find((item) => item.key === "client-portal")?.entitled === true;

  const navSections = useMemo(() => {
    // Portal tab appears only after installing + paying for "client-portal".
    const items: SitePanelSection[] = ["overview", "plugins", "payments"];

    enabledPlugins.forEach((key) => {
      if (key === "client-portal" && !portalEntitled) return;
      const section = resolvePluginSection(key);
      if (section && !items.includes(section)) {
        items.push(section);
      }
    });

    return items;
  }, [enabledPlugins, portalEntitled]);

  const activeMeta = getSectionMetaForPlugin(activeSection, catalog, t);

  function handlePluginUninstalled(pluginKey: string) {
    setEnabledPlugins((prev) => prev.filter((key) => key !== pluginKey));
    setDetectedFromSite([]);
    const section = resolvePluginSection(pluginKey);
    if (
      activeSection !== "overview" &&
      activeSection !== "plugins" &&
      (activeMeta.pluginKey === pluginKey || section === activeSection)
    ) {
      setActiveSection("plugins");
    }
  }

  async function startPaidCheckout(pluginKey: string, tier: "basic" | "pro" = "pro") {
    setSavingPlugins(true);
    setSavingKey(pluginKey);
    try {
      if (pluginKey === "client-portal") {
        await startClientPortalCheckout(siteId);
      } else {
        await startPluginCheckout(pluginKey, siteId, tier);
      }
    } catch (err: any) {
      const serverError =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        t("sitePlugins.management.checkoutFailed");
      window.alert(serverError);
    } finally {
      setSavingPlugins(false);
      setSavingKey(null);
    }
  }

  async function handleTogglePlugin(pluginKey: string, enabled: boolean) {
    const plugin = catalog.find((item) => item.key === pluginKey);
    const needsPaidCheckout =
      enabled &&
      Boolean(plugin?.billingEnabled || pluginKey === "client-portal") &&
      plugin?.entitled !== true &&
      (pluginKey === "client-portal" || Boolean(plugin?.billingEnabled));
    if (needsPaidCheckout) {
      await startPaidCheckout(
        pluginKey,
        plugin?.purchaseTier === "basic" ? "basic" : "pro"
      );
      return;
    }

    const next = enabled
      ? [...enabledPlugins, pluginKey]
      : enabledPlugins.filter((key) => key !== pluginKey);

    setSavingPlugins(true);

    try {
      const result = await updateSitePlugins(siteId, next);
      setEnabledPlugins(result.enabledPlugins);
      if (Array.isArray(result.catalog) && result.catalog.length) {
        setCatalog(result.catalog);
      }
      setDetectedFromSite([]);

      if (enabled) {
        const section = resolvePluginSection(pluginKey);
        if (section) setActiveSection(section);
      } else {
        handlePluginUninstalled(pluginKey);
      }

      // Stay in plugin management after install — never bounce to the site editor.
      if (enabled) {
        if (pluginKey === "store") {
          setActiveSection("store");
        } else {
          const section = resolvePluginSection(pluginKey);
          if (section) setActiveSection(section);
        }
      }
    } catch (err: any) {
      if (enabled && isClientPortalCheckoutRequiredError(err)) {
        await startPaidCheckout("client-portal");
        return;
      }
      if (enabled && isPluginCheckoutRequiredError(err)) {
        await startPaidCheckout(pluginKey, "pro");
        return;
      }
      const serverError =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        (typeof err?.message === "string" &&
        !err.message.startsWith("Request failed with status code")
          ? err.message
          : null);
      alert(serverError || t("sitePlugins.management.updateFailed"));
    } finally {
      setSavingPlugins(false);
    }
  }

  if (loading) {
    return (
      <div dir={pageDir} className="grid min-h-[50vh] place-items-center bg-gradient-to-b from-violet-50/30 to-white">
        <BizuplyLoader size="md" label={t("sitePlugins.management.loading")} />
      </div>
    );
  }

  if (error) {
    return (
      <div dir={pageDir} className="mx-auto max-w-xl px-6 py-16 text-center">
        <p className="text-sm font-semibold text-rose-600">{error}</p>
        <button
          type="button"
          onClick={() => navigate(`${basePath}/website`)}
          className={`mt-4 ${btnPrimary}`}
        >
          <ArrowRight size={16} />
          {t("sitePlugins.management.backToSites")}
        </button>
      </div>
    );
  }

  return (
    <div
      dir={pageDir}
      className={`min-h-[calc(100vh-64px)] ${
        activeSection === "plugins"
          ? "bg-[#f8f9fa]"
          : "bg-gradient-to-b from-[#faf7ff] via-[#f3f8ff] to-white"
      }`}
    >
      <div className="sticky top-0 z-20 border-b border-violet-100/80 bg-white/85 shadow-[0_4px_20px_rgba(99,102,241,0.05)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(`${basePath}/website`)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-violet-100/80 bg-gradient-to-br from-violet-50 to-sky-50 text-violet-700 transition hover:border-sky-200 hover:text-sky-700"
              aria-label={t("sitePlugins.management.backToSites")}
            >
              <ArrowRight size={16} />
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-lg font-bold text-slate-900 md:text-xl">
                  {siteName}
                </h1>
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    sitePublished
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"
                      : "bg-amber-50 text-amber-700 ring-1 ring-amber-100"
                  }`}
                >
                  {sitePublished ? t("sitePlugins.management.published") : t("sitePlugins.management.draft")}
                </span>
              </div>
              {publicUrl ? (
                <p className="truncate text-xs text-slate-400">
                  {publicUrl.replace(/^https?:\/\//, "")}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link to={editorHref} className={btnSecondary + " h-9 px-3 text-xs"}>
              <ExternalLink size={14} />
              {t("sitePlugins.management.editor")}
            </Link>
            {sitePublished && publicUrl ? (
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={btnSecondary + " h-9 px-3 text-xs hover:border-emerald-200 hover:text-emerald-700"}
              >
                <Globe2 size={14} />
                {t("sitePlugins.management.liveSite")}
              </a>
            ) : null}
          </div>
        </div>

        <div className="mx-auto max-w-[1600px] overflow-x-auto px-4 md:px-6">
          <nav className="flex min-w-max gap-0.5 border-t border-violet-50 pt-0.5">
            {navSections.map((section) => {
              const Icon = getSectionIcon(section);
              const meta = getSectionMetaForPlugin(section, catalog, t);
              const active = activeSection === section;

              return (
                <button
                  key={section}
                  type="button"
                  onClick={() => setActiveSection(section)}
                  className={`relative inline-flex items-center gap-2 rounded-t-md px-4 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-gradient-to-b from-violet-50/80 to-sky-50/40 text-slate-800"
                      : "text-slate-500 hover:bg-violet-50/40 hover:text-slate-700"
                  }`}
                >
                  <Icon size={16} />
                  {meta.label}
                  {active ? (
                    <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-gradient-to-l from-violet-400 via-sky-400 to-cyan-400" />
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div
        className={`mx-auto max-w-[1600px] px-4 md:px-6 ${
          activeSection === "plugins" ? "py-6 md:py-8" : "py-5 md:py-6"
        }`}
      >
        {activeSection !== "overview" &&
        activeSection !== "plugins" ? (
          <div className="mb-5 rounded-md border border-violet-100/70 bg-white/80 px-4 py-3 backdrop-blur-sm">
            <h2 className="text-base font-bold text-slate-900">{activeMeta.label}</h2>
            <p className="mt-0.5 text-sm text-slate-500">{activeMeta.description}</p>
          </div>
        ) : null}

        {activeSection === "overview" ? (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  label: t("sitePlugins.management.activePlugins"),
                  value: enabledPlugins.length,
                  accent: "border-violet-400",
                  bg: "from-violet-50/80",
                },
                {
                  label: t("sitePlugins.management.siteStatus"),
                  value: sitePublished ? t("sitePlugins.management.published") : t("sitePlugins.management.draft"),
                  accent: sitePublished ? "border-emerald-400" : "border-amber-400",
                  bg: sitePublished ? "from-emerald-50/80" : "from-amber-50/80",
                },
                {
                  label: t("sitePlugins.management.availableInStore"),
                  value: catalog.length - enabledPlugins.length,
                  accent: "border-indigo-400",
                  bg: "from-indigo-50/80",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className={`rounded-md border-r-4 bg-gradient-to-l ${stat.bg} to-white p-5 shadow-[0_4px_16px_rgba(99,102,241,0.05)] ${stat.accent}`}
                >
                  <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-md border border-violet-100/70 bg-white/90 p-5 shadow-[0_4px_18px_rgba(99,102,241,0.05)] md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-md border border-violet-100/80 bg-gradient-to-br from-violet-100 via-sky-100 to-cyan-100 text-violet-700">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">{t("sitePlugins.management.quickManage")}</h2>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {t("sitePlugins.management.quickManageHint")}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection("plugins")}
                  className={btnPrimary + " h-10 text-xs"}
                >
                  <Puzzle size={14} />
                  {t("sitePlugins.management.pluginStore")}
                </button>
              </div>

              {enabledPlugins.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {enabledPlugins.map((key) => {
                    const plugin = catalog.find((item) => item.key === key);
                    if (!plugin) return null;
                    const Icon = getPluginIcon(plugin.key);
                    const accent = getPluginAccent(plugin.key, plugin.accent);
                    const section = resolvePluginSection(key);
                    const canManage = Boolean(section);

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          if (canManage && section) setActiveSection(section);
                          else setActiveSection("plugins");
                        }}
                        className="flex items-center gap-3 rounded-md border border-slate-200/80 bg-white/80 p-3 text-right transition hover:border-violet-200/70 hover:bg-white hover:shadow-[0_4px_14px_rgba(99,102,241,0.07)]"
                      >
                        <div
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-sm"
                          style={{ background: accent }}
                        >
                          <Icon size={18} />
                        </div>
                        <div className="min-w-0 text-right">
                          <span className="block truncate text-sm font-semibold text-slate-800">
                            {plugin.name}
                          </span>
                          <span className="text-[11px] text-sky-700">{t("sitePlugins.management.clickToManage")}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-5 rounded-md border border-dashed border-violet-200/70 bg-gradient-to-b from-violet-50/30 to-white py-8 text-center">
                  <Layers size={28} className="mx-auto text-sky-400/70" />
                  <p className="mt-2 text-sm text-slate-500">
                    {t("sitePlugins.management.noPlugins")}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveSection("plugins")}
                    className={`mt-3 ${btnSecondary} text-xs`}
                  >
                    {t("sitePlugins.management.discoverStore")}
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : null}

        {activeSection === "plugins" ? (
          <SitePluginStore
            catalog={catalog}
            enabledPlugins={enabledPlugins}
            detectedFromSite={detectedFromSite}
            saving={savingPlugins}
            savingKey={savingKey}
            onToggle={handleTogglePlugin}
            onUpgrade={(pluginKey) => {
              void startPaidCheckout(pluginKey, "pro");
            }}
          />
        ) : null}

        {activeSection === "portal" &&
        enabledSet.has("client-portal") &&
        portalEntitled ? (
          <SitePortalMembersPanel siteId={siteId} publicUrl={publicUrl} />
        ) : null}

        {activeSection === "store" && enabledSet.has("store") ? (
          <StoreProductsManager businessId={businessId} embedded />
        ) : null}

        {activeSection === "booking" && enabledSet.has("booking") ? (
          <SiteBookingPanel businessId={businessId} siteId={siteId} />
        ) : null}

        {activeSection === "payments" ? (
          <SitePaymentsPanel businessId={businessId} />
        ) : null}

        {activeSection === "invoices" && enabledSet.has("invoices") ? (
          <SiteMorningInvoicePanel businessId={businessId} />
        ) : null}

        {(() => {
          const pluginKey =
            activeMeta.pluginKey ||
            (catalog.find((p) => resolvePluginSection(p.key) === activeSection)
              ?.key ??
              "");
          const PluginPanel = PLUGIN_PANEL_MAP[activeSection as keyof typeof PLUGIN_PANEL_MAP];
          if (!pluginKey || !enabledSet.has(pluginKey)) return null;
          if (CORE_PLUGIN_KEYS.has(pluginKey)) return null;

          if (PluginPanel) {
            return (
              <PluginPanel
                siteId={siteId}
                businessId={businessId}
                editorHref={editorHref}
                onPluginUninstalled={handlePluginUninstalled}
              />
            );
          }

          const plugin = catalog.find((item) => item.key === pluginKey);
          return (
            <SiteDynamicPluginPanel
              siteId={siteId}
              businessId={businessId}
              editorHref={editorHref}
              pluginKey={pluginKey}
              plugin={plugin}
              onPluginUninstalled={handlePluginUninstalled}
            />
          );
        })()}
      </div>
    </div>
  );
}
