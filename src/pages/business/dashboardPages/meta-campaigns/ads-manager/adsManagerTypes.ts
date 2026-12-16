import type { MetaLeadFormQuestion } from "../../../../../api/metaCampaignsApi";

export type AdsManagerLevel = "campaign" | "adset" | "ad";
export type AdsManagerMode = "edit" | "review";
export type AdsManagerSessionMode = "create" | "edit";
export type BudgetStrategy = "campaign" | "adset";
export type BudgetType = "daily" | "lifetime";
export type BuyingType = "auction" | "reserved";

export type CampaignObjective =
  | "OUTCOME_AWARENESS"
  | "OUTCOME_TRAFFIC"
  | "OUTCOME_ENGAGEMENT"
  | "OUTCOME_LEADS"
  | "OUTCOME_APP_PROMOTION"
  | "OUTCOME_SALES";

export type ValidationSeverity = "none" | "warning" | "error";

export type InstantFormItem = {
  id: string;
  name: string;
  status: "active" | "archived";
  customQuestions: number;
  updatedAt: string;
  locale?: string;
  privacyPolicyUrl?: string;
  questions?: MetaLeadFormQuestion[];
  contextCard?: {
    title?: string;
    content?: string;
    style?: string;
  };
  thankYouPage?: {
    title?: string;
    body?: string;
    buttonText?: string;
    buttonType?: string;
    websiteUrl?: string;
    businessPhoneNumber?: string;
  };
  followUpActionUrl?: string;
};

export type CampaignDraft = {
  id: string;
  name: string;
  buyingType: BuyingType;
  objective: CampaignObjective;
  status: string;
  budgetStrategy: BudgetStrategy;
  /** Share up to 20% of an ad set daily budget. Never implied by campaign budget. */
  adSetBudgetSharing: boolean;
  budgetType: BudgetType;
  budgetAmount: string;
  currency: string;
  bidStrategy: string;
  bidAmount: string;
  roasAverageFloor: string;
  advantagePlusLeads: boolean;
  showMoreDetails: boolean;
  showMoreBudget: boolean;
};

export type AdsManagerGender = "all" | "male" | "female";

export type AdsManagerLocation = {
  key: string;
  name: string;
  type: string;
  countryCode?: string;
  countryName?: string;
  region?: string;
  /** Meta city key for radius targeting. */
  metaCityKey?: string;
  /**
   * City targeting mode (Meta):
   * - true  → "Current city only" (no radius)
   * - false → "Cities within radius"
   */
  cityOnly?: boolean;
  /** Radius in miles when cityOnly is false (Meta UI: 10–50). */
  radiusMiles?: number | null;
  /** Kept for map / publish (km). Derived from radiusMiles when using miles. */
  radiusKm?: number | null;
  distanceUnit?: "mile" | "kilometer";
  latitude?: number | null;
  longitude?: number | null;
  include?: boolean;
};

export type AdSetInterest = { id: string; name: string };

/** Detailed targeting row with original Meta ID + flexible_spec type. */
export type AdSetDetailedTarget = {
  id: string;
  name: string;
  /** Meta flexible_spec key (interests, behaviors, life_events, …). */
  type?: string;
  path?: string[];
  description?: string;
  audienceSize?: number | null;
  audienceSizeLower?: number | null;
};

export type AdSetDraft = {
  id: string;
  name: string;
  status: string;
  conversionLocation: string;
  /** Facebook Page used for Instant forms / lead conversion */
  facebookPageId: string;
  facebookPageName: string;
  /** WhatsApp number linked to the selected Facebook Page (E.164 digits). */
  whatsappPhone: string;
  whatsappDisplayNumber: string;
  performanceGoal: string;
  costPerResultGoal: string;
  dataset: string;
  conversionEvent: string;
  attributionModel: string;
  dynamicCreative: boolean;
  spendingLimitEnabled: boolean;
  spendingLimitMin: string;
  spendingLimitMax: string;
  startDate: string;
  startTime: string;
  endDateEnabled: boolean;
  endDate: string;
  endTime: string;
  advantageAudience: boolean;
  savedAudienceId: string;
  locationsSummary: string;
  locations: AdsManagerLocation[];
  ageMin: number | null;
  ageMax: number | null;
  gender: AdsManagerGender;
  /**
   * All detailed targeting selections (interests, behaviors, demographics).
   * Each row keeps the original Meta ID and flexible_spec type.
   */
  interests: AdSetDetailedTarget[];
  optimizationGoal: string;
  billingEvent: string;
  dailyBudget: string;
  lifetimeBudget: string;
  includeCustomAudiences: string[];
  customAudiences: AdSetInterest[];
  excludedAudiences: AdSetInterest[];
  locales: number[];
  publisherPlatforms: string[];
  facebookPositions: string[];
  instagramPositions: string[];
  messengerPositions: string[];
  audienceNetworkPositions: string[];
  threadsPositions: string[];
  devicePlatforms: string[];
  targetingLoaded: boolean;
  targetingRaw: Record<string, unknown> | null;
  /** Audience restored from a failed publish because Meta has no ad set yet. */
  recoveredDraft?: boolean;
  recoveredPublishId?: string;
  suggestAudience: boolean;
  furtherLimitReach: boolean;
  advertiserId: string;
  advertiserDifferentFromPayer: boolean;
  advantagePlacements: boolean;
  showMoreConversion: boolean;
  showMoreBudget: boolean;
  showMoreAudience: boolean;
  showMorePlacements: boolean;
  ageExpanded: boolean;
  locationsExpanded: boolean;
};

export type AdCreativeFormat = "image" | "video" | "carousel" | "catalog" | "existing_post";

export type CarouselCardDraft = {
  headline: string;
  description: string;
  imageHash: string;
  imagePreviewUrl: string;
  link: string;
};

export type AdDraft = {
  id: string;
  adSetId: string;
  name: string;
  status: string;
  creativeId: string;
  partnershipAd: boolean;
  facebookPageId: string;
  facebookPageName: string;
  facebookPagePictureUrl: string;
  instagramAccountId: string;
  instagramUsername: string;
  instagramProfilePictureUrl: string;
  /** True when the Instagram id is the Page-backed account (Use Facebook Page). */
  instagramUseFacebookPage: boolean;
  /** threads_user_id from connected_threads_user. Empty when Meta has none. */
  threadsAccountId: string;
  /** True when that Threads id belongs to the selected Instagram account. */
  useInstagramForThreads: boolean;
  websiteUrl: string;
  displayLink: string;
  instantFormId: string;
  instantFormName?: string;
  formPageId?: string;
  /** True only when this form id is already on a Meta creative. */
  formLinkedOnMeta?: boolean;
  formTab: "active" | "archived";
  requireSmsVerification: boolean;
  requireWorkEmail: boolean;
  primaryText: string;
  headline: string;
  description: string;
  callToAction: string;
  mediaLabel: string;
  creativeFormat: AdCreativeFormat;
  imageHash: string;
  imagePreviewUrl: string;
  videoId: string;
  carouselCards: CarouselCardDraft[];
  catalogId: string;
  productSetId: string;
  objectStoryId: string;
};

export type AdsManagerTreeNode = {
  id: string;
  level: AdsManagerLevel;
  name: string;
  parentId: string | null;
  validation: ValidationSeverity;
};

export type MetaObjectIds = {
  campaignId: string;
  adSetId: string;
  adId: string;
  creativeId: string;
};

export type AdsManagerState = {
  sessionMode: AdsManagerSessionMode;
  mode: AdsManagerMode;
  selectedLevel: AdsManagerLevel;
  selectedId: string;
  saveStatus: "unsaved" | "saving" | "saved" | "error";
  /** Real Meta object ids. Editor row ids may be local and must not be sent to Meta. */
  metaObjectIds?: MetaObjectIds;
  publishRecordId?: string;
  draftRevision?: number;
  hasUnpublishedChanges?: boolean;
  lastSavedAt: string | null;
  campaign: CampaignDraft;
  adSets: AdSetDraft[];
  ads: AdDraft[];
  instantForms: InstantFormItem[];
  audienceEstimate: {
    lower: number;
    upper: number;
    spectrum: number; // 0 narrow … 1 broad
    ready?: boolean;
    unavailable?: boolean;
    message?: string;
    metric?: string;
    forecast?: {
      metric?: string;
      reach?: number | null;
      impressions?: number | null;
      actions?: number | null;
    } | null;
  };
  campaignScore: number;
};
