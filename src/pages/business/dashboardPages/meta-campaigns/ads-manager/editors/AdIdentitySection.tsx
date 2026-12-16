import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import {
  createMetaPageBackedInstagram,
  listMetaAdIdentity,
  refreshMetaAdAccounts,
  type MetaAdIdentityAssets,
  type MetaAdIdentityInstagram,
  type MetaAdsPage,
} from "../../../../../../api/metaCampaignsApi";
import type { AdDraft } from "../adsManagerTypes";
import { publishableMetaActorId, whatsappIdentityMode } from "../adIdentity";
import LeadgenTosCard from "../LeadgenTosCard";
import { metaBtnGhost } from "../metaAdsUi";

const PAGE_BACKED_CHOICE = "__page_backed__";
const THREADS_HELP = "https://www.facebook.com/business/help";

type Props = {
  ad: AdDraft;
  pages: MetaAdsPage[];
  businessId: string | null;
  objective?: string;
  conversionLocation?: string;
  showLeadgenTos?: boolean;
  whatsappPhone?: string;
  whatsappDisplayNumber?: string;
  onChange: (patch: Partial<AdDraft>) => void;
  onWhatsAppSelect?: (number: { phone: string; displayNumber: string }) => void;
  onConnectionRefresh?: (status: Awaited<ReturnType<typeof refreshMetaAdAccounts>>) => void;
};

type Choice = {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
};

function readError(error: unknown, fallback: string) {
  const response = (error as { response?: { data?: { error?: string; message?: string } } })
    ?.response?.data;
  return response?.error || response?.message || fallback;
}

function Avatar({ name, imageUrl }: { name: string; imageUrl?: string }) {
  const initial = (name || "?").replace(/^@/, "").trim().slice(0, 1).toUpperCase() || "?";
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E4E6EB] text-[12px] font-bold text-[#050505]">
      {imageUrl ? <img src={imageUrl} alt="" className="h-full w-full object-cover" /> : initial}
    </span>
  );
}

function IdentityMenu({
  testId,
  label,
  required,
  value,
  placeholder,
  choices,
  disabled,
  hint,
  onSelect,
}: {
  testId: string;
  label: string;
  required?: boolean;
  value: string;
  placeholder: string;
  choices: Choice[];
  disabled?: boolean;
  hint?: React.ReactNode;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const selected = choices.find((choice) => choice.id === value);

  useEffect(() => {
    const onDoc = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div ref={ref} className="relative" data-testid={testId}>
      <p className="mb-1.5 text-[13px] font-semibold text-[#65676B]">
        {label}
        {required ? <span className="ms-1 text-[#E41E3F]">*</span> : null}
      </p>
      <button
        type="button"
        disabled={disabled}
        className="flex h-11 w-full items-center gap-2 rounded-md border border-[#CED0D4] bg-white px-3 text-start disabled:opacity-60"
        onClick={() => setOpen((next) => !next)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {selected ? <Avatar name={selected.title} imageUrl={selected.imageUrl} /> : null}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] text-[#050505]">
            {selected?.title || placeholder}
          </span>
          {selected?.subtitle ? (
            <span className="block truncate text-[12px] text-[#65676B]" dir="ltr">
              {selected.subtitle}
            </span>
          ) : null}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-[#65676B]" />
      </button>
      {open ? (
        <div className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-[#CED0D4] bg-white shadow-lg">
          {choices.length === 0 ? (
            <p className="px-3 py-3 text-[13px] text-[#65676B]">{placeholder}</p>
          ) : (
            choices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                className={[
                  "flex w-full items-center gap-2 px-3 py-2.5 text-start hover:bg-[#F0F2F5]",
                  choice.id === value ? "bg-[#E7F3FF]" : "",
                ].join(" ")}
                onClick={() => {
                  onSelect(choice.id);
                  setOpen(false);
                }}
              >
                <Avatar name={choice.title} imageUrl={choice.imageUrl} />
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-semibold text-[#050505]">
                    {choice.title}
                  </span>
                  {choice.subtitle ? (
                    <span className="block truncate text-[12px] text-[#65676B]" dir="ltr">
                      {choice.subtitle}
                    </span>
                  ) : null}
                </span>
              </button>
            ))
          )}
        </div>
      ) : null}
      {hint ? <div className="mt-1.5 text-[13px] leading-snug text-[#65676B]">{hint}</div> : null}
    </div>
  );
}

export default function AdIdentitySection({
  ad,
  pages,
  businessId,
  objective = "",
  conversionLocation = "",
  showLeadgenTos = false,
  whatsappPhone = "",
  whatsappDisplayNumber = "",
  onChange,
  onWhatsAppSelect,
  onConnectionRefresh,
}: Props) {
  const { t } = useTranslation();
  const c = (key: string) => t(`metaCampaigns.adsManager.chrome.${key}`);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  const [assets, setAssets] = useState<MetaAdIdentityAssets | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [creatingPageIdentity, setCreatingPageIdentity] = useState(false);
  const pageId = publishableMetaActorId(ad.facebookPageId);
  const waMode = whatsappIdentityMode(objective, conversionLocation);

  useEffect(() => {
    if (!businessId || !pageId) {
      setAssets(null);
      setLoadError("");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setLoadError("");
    listMetaAdIdentity(businessId, pageId, { objective, conversionLocation })
      .then((data) => {
        if (!cancelled) setAssets(data);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setAssets(null);
          setLoadError(readError(error, c("identityLoadError")));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [businessId, pageId, objective, conversionLocation, refreshKey]);

  useEffect(() => {
    if (!assets || assets.demoSafe || !pageId) return;
    const patch: Partial<AdDraft> = {};
    const picture = assets.page?.pictureUrl || "";
    const pageName = assets.page?.name || "";
    if (picture && picture !== ad.facebookPagePictureUrl) {
      patch.facebookPagePictureUrl = picture;
    }
    if (pageName && pageName !== ad.facebookPageName) {
      patch.facebookPageName = pageName;
    }
    const accounts = assets.instagramAccounts || [];
    const connected = accounts.filter((account) => !account.useFacebookPage);
    const currentIg = publishableMetaActorId(ad.instagramAccountId);
    if (!currentIg && connected.length === 1) {
      patch.instagramAccountId = connected[0].id;
      patch.instagramUsername = connected[0].username || "";
      patch.instagramProfilePictureUrl = connected[0].profilePictureUrl || "";
      patch.instagramUseFacebookPage = false;
    }
    const nextIg = patch.instagramAccountId || currentIg;
    const threadsForIg = (assets.threadsProfiles || []).find(
      (profile) => profile.instagramUserId === nextIg
    );
    if (!publishableMetaActorId(ad.threadsAccountId) && threadsForIg?.id) {
      patch.threadsAccountId = threadsForIg.id;
      patch.useInstagramForThreads = threadsForIg.useFacebookPage !== true;
    }
    if (Object.keys(patch).length) onChangeRef.current(patch);
  }, [
    assets,
    pageId,
    ad.facebookPagePictureUrl,
    ad.facebookPageName,
    ad.instagramAccountId,
    ad.threadsAccountId,
  ]);

  const applyInstagram = (account: MetaAdIdentityInstagram) => {
    const threads = (assets?.threadsProfiles || []).find(
      (profile) => profile.instagramUserId === account.id
    );
    onChange({
      instagramAccountId: account.id,
      instagramUsername: account.username || "",
      instagramProfilePictureUrl: account.profilePictureUrl || "",
      instagramUseFacebookPage: account.useFacebookPage === true,
      threadsAccountId: threads?.id || "",
      useInstagramForThreads: Boolean(threads) && threads?.useFacebookPage !== true,
    });
  };

  const selectPage = (nextPageId: string) => {
    const page = pages.find((item) => item.id === nextPageId);
    onChange({
      facebookPageId: nextPageId,
      facebookPageName: page?.name || "",
      facebookPagePictureUrl: "",
      instagramAccountId: "",
      instagramUsername: "",
      instagramProfilePictureUrl: "",
      instagramUseFacebookPage: false,
      threadsAccountId: "",
      useInstagramForThreads: false,
    });
    onWhatsAppSelect?.({ phone: "", displayNumber: "" });
  };

  const selectInstagram = async (choiceId: string) => {
    if (choiceId === PAGE_BACKED_CHOICE) {
      if (!businessId || !pageId || creatingPageIdentity) return;
      setCreatingPageIdentity(true);
      try {
        const result = await createMetaPageBackedInstagram(businessId, pageId);
        const account = result.account;
        if (!account?.id) {
          toast.error(c("identityPageBackedFailed"));
          return;
        }
        applyInstagram({ ...account, useFacebookPage: true, source: "page_backed" });
        setRefreshKey((value) => value + 1);
      } catch (error: unknown) {
        toast.error(readError(error, c("identityPageBackedFailed")));
      } finally {
        setCreatingPageIdentity(false);
      }
      return;
    }
    const account = (assets?.instagramAccounts || []).find((item) => item.id === choiceId);
    if (!account) return;
    applyInstagram(account);
  };

  const refresh = async () => {
    if (!businessId) {
      setRefreshKey((value) => value + 1);
      return;
    }
    setLoading(true);
    try {
      const status = await refreshMetaAdAccounts(businessId);
      onConnectionRefresh?.(status);
    } catch (error: unknown) {
      toast.error(readError(error, c("identityLoadError")));
    } finally {
      setRefreshKey((value) => value + 1);
    }
  };

  const pageChoices: Choice[] = pages.map((page) => ({
    id: page.id,
    title: page.name,
    imageUrl: page.id === pageId ? ad.facebookPagePictureUrl || assets?.page?.pictureUrl : "",
  }));
  const instagramChoices: Choice[] = (assets?.instagramAccounts || []).map((account) => ({
    id: account.id,
    title: account.useFacebookPage
      ? c("identityUseFacebookPage")
      : account.username
        ? `@${account.username.replace(/^@/, "")}`
        : account.name || account.id,
    imageUrl: account.useFacebookPage
      ? ad.facebookPagePictureUrl || assets?.page?.pictureUrl
      : account.profilePictureUrl,
  }));
  if (
    pageId &&
    assets &&
    !assets.demoSafe &&
    !loadError &&
    !(assets.instagramAccounts || []).some((account) => account.useFacebookPage)
  ) {
    instagramChoices.push({
      id: PAGE_BACKED_CHOICE,
      title: c("identityUseFacebookPage"),
      imageUrl: ad.facebookPagePictureUrl || assets?.page?.pictureUrl,
    });
  }
  const currentIg = publishableMetaActorId(ad.instagramAccountId);
  if (currentIg && !instagramChoices.some((choice) => choice.id === currentIg)) {
    instagramChoices.unshift({
      id: currentIg,
      title: ad.instagramUseFacebookPage
        ? c("identityUseFacebookPage")
        : ad.instagramUsername
          ? `@${ad.instagramUsername.replace(/^@/, "")}`
          : currentIg,
      imageUrl: ad.instagramProfilePictureUrl,
    });
  }

  const threadsChoices: Choice[] = (assets?.threadsProfiles || [])
    .filter((profile) => !currentIg || profile.instagramUserId === currentIg)
    .map((profile) => ({
      id: profile.id,
      title: profile.useFacebookPage
        ? c("identityThreadsUsePage")
        : c("identityThreadsUseInstagram"),
      subtitle: profile.username ? `@${profile.username.replace(/^@/, "")}` : "",
      imageUrl: profile.useFacebookPage
        ? ad.facebookPagePictureUrl
        : profile.profilePictureUrl || ad.instagramProfilePictureUrl,
    }));
  const threadsId = publishableMetaActorId(ad.threadsAccountId);
  const threadsReady = threadsChoices.length > 0;

  const whatsappChoices: Choice[] = (assets?.whatsappNumbers || []).map((number) => ({
    id: number.phone,
    title: [number.businessName, number.displayNumber || number.phone].filter(Boolean).join(" "),
    subtitle: number.displayNumber || number.phone,
    imageUrl: number.pictureUrl,
  }));
  if (
    whatsappPhone &&
    !whatsappChoices.some((choice) => choice.id === whatsappPhone)
  ) {
    whatsappChoices.unshift({
      id: whatsappPhone,
      title: whatsappDisplayNumber || whatsappPhone,
      subtitle: whatsappDisplayNumber || whatsappPhone,
    });
  }

  return (
    <div className="space-y-4" data-testid="ad-identity-section">
      <div className="flex justify-end">
        <button type="button" className={metaBtnGhost} onClick={() => void refresh()} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          {c("identityRefresh")}
        </button>
      </div>
      {loadError ? (
        <p className="text-[13px] text-[#E41E3F]" data-testid="ad-identity-error">
          {loadError}
        </p>
      ) : null}
      <IdentityMenu
        testId="ad-identity-page"
        label={c("identityFacebookPage")}
        required
        value={ad.facebookPageId}
        placeholder={c("selectFacebookPage")}
        choices={pageChoices}
        onSelect={selectPage}
      />
      {showLeadgenTos ? (
        <LeadgenTosCard
          businessId={businessId}
          pageId={ad.facebookPageId}
          pageName={ad.facebookPageName}
        />
      ) : null}
      <IdentityMenu
        testId="ad-identity-instagram"
        label={c("identityInstagram")}
        value={ad.instagramUseFacebookPage && !currentIg ? PAGE_BACKED_CHOICE : currentIg}
        placeholder={pageId ? c("identityInstagramEmpty") : c("selectFacebookPage")}
        choices={instagramChoices}
        disabled={!pageId || creatingPageIdentity}
        hint={creatingPageIdentity ? c("identityLoading") : undefined}
        onSelect={(id) => void selectInstagram(id)}
      />
      {threadsReady ? (
        <IdentityMenu
          testId="ad-identity-threads"
          label={c("identityThreads")}
          value={threadsId}
          placeholder={c("identityThreadsEmpty")}
          choices={threadsChoices}
          disabled={!currentIg}
          onSelect={(id) => {
            const profile = (assets?.threadsProfiles || []).find((item) => item.id === id);
            onChange({
              threadsAccountId: id,
              useInstagramForThreads: profile?.useFacebookPage !== true,
            });
          }}
        />
      ) : (
        <div data-testid="ad-identity-threads-empty">
          <p className="mb-1.5 text-[13px] font-semibold text-[#65676B]">{c("identityThreads")}</p>
          <p className="text-[13px] leading-snug text-[#65676B]">
            {c("identityThreadsEmpty")}{" "}
            <a
              href={THREADS_HELP}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#1877F2] hover:underline"
            >
              {c("identityLearnMore")}
            </a>
          </p>
        </div>
      )}
      {waMode !== "hidden" ? (
        <IdentityMenu
          testId="ad-identity-whatsapp"
          label={c("identityWhatsApp")}
          required={waMode === "required"}
          value={whatsappPhone}
          placeholder={c("identityWhatsAppEmpty")}
          choices={whatsappChoices}
          disabled={!pageId}
          hint={waMode === "optional" ? c("identityWhatsAppOptional") : undefined}
          onSelect={(phone) => {
            const number = (assets?.whatsappNumbers || []).find((item) => item.phone === phone);
            onWhatsAppSelect?.({
              phone,
              displayNumber: number?.displayNumber || whatsappDisplayNumber || phone,
            });
          }}
        />
      ) : null}
    </div>
  );
}
