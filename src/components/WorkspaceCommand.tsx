import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LogOut, Plus, Search } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useWorkspaceDestinations } from "./BusinessWorkspaceNav";
import { visibleProductHelp } from "../pages/help/productHelpAccess";
import { helpLocale, type HelpLocale } from "../pages/help/library/types";

type GuideHit = { title: string; to: string };

type WorkspaceCommandProps = {
  onLogout: () => void;
  accountName: string;
};

export default function WorkspaceCommand({ onLogout, accountName }: WorkspaceCommandProps) {
  const { user } = useAuth() as { user?: Parameters<typeof visibleProductHelp>[0] };
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { visibleItems, businessId, t: navT } = useWorkspaceDestinations();
  const searchId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState("");
  const [guideState, setGuideState] = useState<{ needle: string; hits: GuideHit[] }>({
    needle: "",
    hits: [],
  });
  const [actionsOpen, setActionsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const pages = useMemo(
    () =>
      visibleItems
        .filter((item) => item.to && !item.href)
        .map((item) => ({
          label: navT(item.labelKey) === item.labelKey ? item.fallback : navT(item.labelKey),
          to: item.to,
        })),
    [navT, visibleItems]
  );

  const base = businessId ? `/business/${businessId}/dashboard` : "";
  const has = (segment: string) => pages.some((page) => page.to.includes(`/dashboard/${segment}`));
  const actions = [
    has("crm") ? { label: t("businessNav.crmSystem", { defaultValue: "CRM" }), to: `${base}/crm` } : null,
    has("automations")
      ? { label: t("businessNav.automations", { defaultValue: "Automations" }), to: `${base}/automations` }
      : null,
    has("meta-campaigns")
      ? {
          label: t("metaCampaigns.adsManager.createNewCampaign", { defaultValue: "New campaign" }),
          to: `${base}/meta-campaigns/create`,
        }
      : null,
    has("website")
      ? { label: t("businessNav.buildWebsite", { defaultValue: "Websites" }), to: `${base}/website` }
      : null,
    has("website")
      ? { label: t("mySites.newSite", { defaultValue: "New site" }), to: `${base}/website/templates` }
      : null,
    { label: t("businessNav.helpCenter", { defaultValue: "Help Center" }), to: `${base}/help-center` },
  ].filter((item): item is { label: string; to: string } => Boolean(item && item.to));

  const billing = pages.find((page) => page.to.endsWith("/billing"));
  const needle = query.trim().toLowerCase();
  const pageHits = needle
    ? pages.filter((page) => page.label.toLowerCase().includes(needle)).slice(0, 6)
    : [];
  const guideHits = guideState.needle === needle ? guideState.hits : [];

  useEffect(() => {
    if (!needle || !businessId) return;
    let cancelled = false;
    const locale: HelpLocale = helpLocale(i18n.language);
    const categories = visibleProductHelp(user, businessId);
    const activeNeedle = needle;
    void import("../pages/help/library/articles").then(({ HELP_ARTICLES }) => {
      if (cancelled) return;
      const hits: GuideHit[] = [];
      for (const category of categories) {
        for (const guide of category.guides) {
          const copy = HELP_ARTICLES[`${category.id}/${guide.id}`]?.[locale];
          if (!copy) continue;
          const haystack = `${copy.title} ${copy.summary} ${(copy.keywords || []).join(" ")}`.toLowerCase();
          if (!haystack.includes(activeNeedle)) continue;
          hits.push({
            title: copy.title,
            to: `/business/${businessId}/dashboard/help-center/${category.id}/${guide.id}`,
          });
          if (hits.length >= 6) break;
        }
        if (hits.length >= 6) break;
      }
      setGuideState({ needle: activeNeedle, hits });
    });
    return () => {
      cancelled = true;
    };
  }, [businessId, i18n.language, needle, user]);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setActionsOpen(false);
        setAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  function go(to: string) {
    setQuery("");
    setActionsOpen(false);
    setAccountOpen(false);
    navigate(to);
  }

  const initials = (accountName || "B")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div ref={rootRef} className="flex min-w-0 flex-1 items-center justify-end gap-2">
      <div className="relative min-w-0 flex-1 max-w-xl">
        <label className="sr-only" htmlFor={searchId}>
          {t("workspaceChrome.searchLabel")}
        </label>
        <Search
          size={16}
          aria-hidden
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#64748B] inset-inline-start-3"
        />
        <input
          id={searchId}
          role="combobox"
          aria-expanded={Boolean(needle)}
          aria-controls={`${searchId}-results`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setQuery("");
            if (event.key === "Enter" && (pageHits[0] || guideHits[0])) {
              event.preventDefault();
              go((pageHits[0] || guideHits[0]).to);
            }
          }}
          placeholder={t("workspaceChrome.searchPlaceholder")}
          className="h-9 w-full rounded-[6px] border border-[#E0E6F0] bg-[#F5F7FB] ps-9 pe-3 text-sm text-[#111932] outline-none focus:border-[#2541F5] focus:bg-white"
        />
        {needle ? (
          <div
            id={`${searchId}-results`}
            role="listbox"
            className="absolute z-50 mt-1 max-h-80 w-full overflow-auto rounded-[8px] border border-[#E0E6F0] bg-white p-1 text-start shadow-[0_8px_24px_rgba(17,25,50,0.08)]"
          >
            {pageHits.length === 0 && guideHits.length === 0 ? (
              <p className="px-3 py-2 text-sm text-[#64748B]">{t("workspaceChrome.noResults")}</p>
            ) : null}
            {pageHits.length > 0 ? (
              <p className="px-3 pt-2 text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                {t("workspaceChrome.pages")}
              </p>
            ) : null}
            {pageHits.map((hit) => (
              <button
                key={hit.to}
                type="button"
                role="option"
                className="block w-full rounded-[6px] px-3 py-2 text-start text-sm text-[#111932] hover:bg-[#F5F7FB]"
                onClick={() => go(hit.to)}
              >
                {hit.label}
              </button>
            ))}
            {guideHits.length > 0 ? (
              <p className="px-3 pt-2 text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                {t("workspaceChrome.guides")}
              </p>
            ) : null}
            {guideHits.map((hit) => (
              <button
                key={hit.to}
                type="button"
                role="option"
                className="block w-full rounded-[6px] px-3 py-2 text-start text-sm text-[#111932] hover:bg-[#F5F7FB]"
                onClick={() => go(hit.to)}
              >
                {hit.title}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="relative">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={actionsOpen}
          aria-label={t("workspaceChrome.quickActions")}
          onClick={() => {
            setActionsOpen((open) => !open);
            setAccountOpen(false);
          }}
          className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#E0E6F0] bg-white text-[#111932] hover:border-[#2541F5] hover:text-[#2541F5]"
        >
          <Plus size={16} />
        </button>
        {actionsOpen ? (
          <div
            role="menu"
            className="absolute z-50 mt-1 w-56 rounded-[8px] border border-[#E0E6F0] bg-white p-1 text-start shadow-[0_8px_24px_rgba(17,25,50,0.08)] inset-inline-end-0"
          >
            {actions.map((action) => (
              <button
                key={action.to + action.label}
                type="button"
                role="menuitem"
                className="block w-full rounded-[6px] px-3 py-2 text-start text-sm hover:bg-[#F5F7FB]"
                onClick={() => go(action.to)}
              >
                {action.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="relative">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={accountOpen}
          aria-label={t("workspaceChrome.accountMenu")}
          onClick={() => {
            setAccountOpen((open) => !open);
            setActionsOpen(false);
          }}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2541F5] text-xs font-bold text-white"
        >
          {initials || "B"}
        </button>
        {accountOpen ? (
          <div
            role="menu"
            className="absolute z-50 mt-1 w-56 rounded-[8px] border border-[#E0E6F0] bg-white p-1 text-start shadow-[0_8px_24px_rgba(17,25,50,0.08)] inset-inline-end-0"
          >
            <p className="truncate px-3 py-2 text-sm font-semibold text-[#111932]">{accountName}</p>
            {billing ? (
              <button
                type="button"
                role="menuitem"
                className="block w-full rounded-[6px] px-3 py-2 text-start text-sm hover:bg-[#F5F7FB]"
                onClick={() => go(billing.to)}
              >
                {billing.label}
              </button>
            ) : null}
            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-start text-sm hover:bg-[#F5F7FB]"
              onClick={onLogout}
            >
              <LogOut size={14} aria-hidden />
              {t("common.logOut")}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
