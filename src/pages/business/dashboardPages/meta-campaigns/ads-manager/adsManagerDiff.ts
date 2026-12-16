import type { AdsManagerState } from "./adsManagerTypes";

export type AdsManagerChange = {
  id: string;
  labelKey: string;
  oldValue: string;
  newValue: string;
  spendImpact: boolean;
  entity: "campaign" | "adset" | "ad";
  entityId: string;
};

function text(value: unknown): string {
  if (value == null || value === "") return "—";
  if (Array.isArray(value)) {
    return value
      .map((item) =>
        typeof item === "object" && item
          ? String((item as { name?: string }).name || (item as { key?: string }).key || JSON.stringify(item))
          : String(item)
      )
      .join(", ");
  }
  return String(value);
}

function pushChange(
  out: AdsManagerChange[],
  change: Omit<AdsManagerChange, "id">
) {
  if (change.oldValue === change.newValue) return;
  out.push({ ...change, id: `${change.entity}:${change.entityId}:${change.labelKey}` });
}

export function snapshotAdsManager(state: AdsManagerState) {
  return {
    campaign: {
      name: state.campaign.name.trim(),
      budgetStrategy: state.campaign.budgetStrategy,
      budgetType: state.campaign.budgetType,
      budgetAmount: String(state.campaign.budgetAmount || "").trim(),
      bidStrategy: state.campaign.bidStrategy,
    },
    adSets: state.adSets.map((adSet) => ({
      id: adSet.id,
      name: adSet.name.trim(),
      targetingLoaded: adSet.targetingLoaded,
      locations: (adSet.locations || [])
        .filter((loc) => loc.include !== false)
        .map((loc) => loc.name || loc.key)
        .join(", "),
      ageMin: adSet.ageMin,
      ageMax: adSet.ageMax,
      gender: adSet.gender,
      advantageAudience: adSet.advantageAudience,
      startDate: adSet.startDate,
      startTime: adSet.startTime,
      endDateEnabled: adSet.endDateEnabled,
      endDate: adSet.endDate,
      endTime: adSet.endTime,
      dailyBudget: adSet.dailyBudget,
      lifetimeBudget: adSet.lifetimeBudget,
      // Prefer stable Meta IDs so rename-only label changes do not look like targeting edits.
      interests: (adSet.interests || [])
        .map((row) => {
          const id = String(row?.id || "").trim();
          if (!/^\d+$/.test(id)) return "";
          const type = String(row?.type || "interests").trim() || "interests";
          return `${type}:${id}`;
        })
        .filter(Boolean)
        .sort()
        .join(","),
      advantagePlacements: adSet.advantagePlacements,
      whatsappPhone: adSet.whatsappPhone,
      customAudiences: (adSet.customAudiences || []).map((row) => row.name || row.id).join(", "),
      excludedAudiences: (adSet.excludedAudiences || []).map((row) => row.name || row.id).join(", "),
    })),
    ads: state.ads.map((ad) => ({
      id: ad.id,
      adSetId: ad.adSetId,
      name: ad.name.trim(),
      primaryText: ad.primaryText.trim(),
      headline: ad.headline.trim(),
      description: ad.description.trim(),
      callToAction: ad.callToAction,
      websiteUrl: ad.websiteUrl.trim(),
      displayLink: ad.displayLink.trim(),
      instantFormId: ad.instantFormId,
      facebookPageId: ad.facebookPageId,
      instagramAccountId: ad.instagramAccountId,
      threadsAccountId: ad.threadsAccountId,
      imageHash: ad.imageHash,
      videoId: ad.videoId,
      creativeFormat: ad.creativeFormat,
      mediaToken: ad.imageHash || ad.videoId || (String(ad.imagePreviewUrl || "").startsWith("blob:") ? "local-file" : ad.imagePreviewUrl),
    })),
    selectedLevel: state.selectedLevel,
    selectedId: state.selectedId,
  };
}

export function diffAdsManagerState(
  baseline: AdsManagerState,
  current: AdsManagerState
): AdsManagerChange[] {
  const before = snapshotAdsManager(baseline);
  const after = snapshotAdsManager(current);
  const changes: AdsManagerChange[] = [];
  const campaignId = current.campaign.id;

  pushChange(changes, {
    labelKey: "changeCampaignName",
    oldValue: text(before.campaign.name),
    newValue: text(after.campaign.name),
    spendImpact: false,
    entity: "campaign",
    entityId: campaignId,
  });
  pushChange(changes, {
    labelKey: "changeBudget",
    oldValue: `${before.campaign.budgetType} ${before.campaign.budgetAmount}`,
    newValue: `${after.campaign.budgetType} ${after.campaign.budgetAmount}`,
    spendImpact: true,
    entity: "campaign",
    entityId: campaignId,
  });
  pushChange(changes, {
    labelKey: "changeBudgetStrategy",
    oldValue: text(before.campaign.budgetStrategy),
    newValue: text(after.campaign.budgetStrategy),
    spendImpact: true,
    entity: "campaign",
    entityId: campaignId,
  });

  after.adSets.forEach((adSet) => {
    const prev = before.adSets.find((row) => row.id === adSet.id);
    if (!prev) return;
    pushChange(changes, {
      labelKey: "changeAdSetName",
      oldValue: text(prev.name),
      newValue: text(adSet.name),
      spendImpact: false,
      entity: "adset",
      entityId: adSet.id,
    });
    pushChange(changes, {
      labelKey: "changeAge",
      oldValue: `${prev.ageMin}–${prev.ageMax}`,
      newValue: `${adSet.ageMin}–${adSet.ageMax}`,
      spendImpact: true,
      entity: "adset",
      entityId: adSet.id,
    });
    pushChange(changes, {
      labelKey: "changeLocations",
      oldValue: text(prev.locations),
      newValue: text(adSet.locations),
      spendImpact: true,
      entity: "adset",
      entityId: adSet.id,
    });
    pushChange(changes, {
      labelKey: "changeGender",
      oldValue: text(prev.gender),
      newValue: text(adSet.gender),
      spendImpact: true,
      entity: "adset",
      entityId: adSet.id,
    });
    pushChange(changes, {
      labelKey: "changeAdSetBudget",
      oldValue: text(prev.dailyBudget || prev.lifetimeBudget),
      newValue: text(adSet.dailyBudget || adSet.lifetimeBudget),
      spendImpact: true,
      entity: "adset",
      entityId: adSet.id,
    });
    pushChange(changes, {
      labelKey: "changeSchedule",
      oldValue: `${prev.startDate} ${prev.startTime}`,
      newValue: `${adSet.startDate} ${adSet.startTime}`,
      spendImpact: true,
      entity: "adset",
      entityId: adSet.id,
    });
    pushChange(changes, {
      labelKey: "changePlacements",
      oldValue: text(prev.advantagePlacements),
      newValue: text(adSet.advantagePlacements),
      spendImpact: false,
      entity: "adset",
      entityId: adSet.id,
    });
    pushChange(changes, {
      labelKey: "changeAudiences",
      oldValue: text(prev.customAudiences || prev.excludedAudiences),
      newValue: text(adSet.customAudiences || adSet.excludedAudiences),
      spendImpact: true,
      entity: "adset",
      entityId: adSet.id,
    });
    pushChange(changes, {
      labelKey: "changeWhatsApp",
      oldValue: text(prev.whatsappPhone),
      newValue: text(adSet.whatsappPhone),
      spendImpact: false,
      entity: "adset",
      entityId: adSet.id,
    });
    pushChange(changes, {
      labelKey: "changeDetailedTargeting",
      oldValue: text(prev.interests || "—"),
      newValue: text(adSet.interests || "—"),
      spendImpact: true,
      entity: "adset",
      entityId: adSet.id,
    });
  });

  after.ads.forEach((ad) => {
    const prev = before.ads.find((row) => row.id === ad.id);
    if (!prev) return;
    pushChange(changes, {
      labelKey: "changeAdName",
      oldValue: text(prev.name),
      newValue: text(ad.name),
      spendImpact: false,
      entity: "ad",
      entityId: ad.id,
    });
    pushChange(changes, {
      labelKey: "changeHeadline",
      oldValue: text(prev.headline),
      newValue: text(ad.headline),
      spendImpact: false,
      entity: "ad",
      entityId: ad.id,
    });
    pushChange(changes, {
      labelKey: "changeDescription",
      oldValue: text(prev.description),
      newValue: text(ad.description),
      spendImpact: false,
      entity: "ad",
      entityId: ad.id,
    });
    pushChange(changes, {
      labelKey: "changePrimaryText",
      oldValue: text(prev.primaryText),
      newValue: text(ad.primaryText),
      spendImpact: false,
      entity: "ad",
      entityId: ad.id,
    });
    pushChange(changes, {
      labelKey: "changeCta",
      oldValue: text(prev.callToAction),
      newValue: text(ad.callToAction),
      spendImpact: false,
      entity: "ad",
      entityId: ad.id,
    });
    pushChange(changes, {
      labelKey: "changeMedia",
      oldValue: text(prev.mediaToken),
      newValue: text(ad.mediaToken),
      spendImpact: false,
      entity: "ad",
      entityId: ad.id,
    });
    pushChange(changes, {
      labelKey: "changeLeadForm",
      oldValue: text(prev.instantFormId),
      newValue: text(ad.instantFormId),
      spendImpact: false,
      entity: "ad",
      entityId: ad.id,
    });
    pushChange(changes, {
      labelKey: "changeWebsite",
      oldValue: text(prev.websiteUrl),
      newValue: text(ad.websiteUrl),
      spendImpact: false,
      entity: "ad",
      entityId: ad.id,
    });
    pushChange(changes, {
      labelKey: "changeFacebookPage",
      oldValue: text(prev.facebookPageId),
      newValue: text(ad.facebookPageId),
      spendImpact: false,
      entity: "ad",
      entityId: ad.id,
    });
    pushChange(changes, {
      labelKey: "changeInstagram",
      oldValue: text(prev.instagramAccountId),
      newValue: text(ad.instagramAccountId),
      spendImpact: false,
      entity: "ad",
      entityId: ad.id,
    });
    pushChange(changes, {
      labelKey: "changeThreads",
      oldValue: text(prev.threadsAccountId),
      newValue: text(ad.threadsAccountId),
      spendImpact: false,
      entity: "ad",
      entityId: ad.id,
    });
  });

  pushChange(changes, {
    labelKey: "changeSelection",
    oldValue: `${before.selectedLevel}:${before.selectedId}`,
    newValue: `${after.selectedLevel}:${after.selectedId}`,
    spendImpact: false,
    entity: "campaign",
    entityId: campaignId,
  });

  return changes;
}

export function isAdsManagerDirty(
  baseline: AdsManagerState | null,
  current: AdsManagerState
): boolean {
  if (!baseline) return false;
  return diffAdsManagerState(baseline, current).length > 0;
}
