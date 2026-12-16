import i18n from "../../../../i18n/i18n";
import { getIntlLocale } from "../../../../i18n/localeUtils";
import { formatDemoMoney, getDemoCurrency } from "../../../../guidedDemo/demoCurrency";
import { DEFAULT_AD_ACCOUNT_TIMEZONE } from "./metaAdsCalendar";

/** Guided demos pin the currency to the demo locale; otherwise the ad account's. */
export function resolveCampaignCurrency(accountCurrency?: string | null) {
  return getDemoCurrency()?.code || accountCurrency || "ILS";
}

export function formatCurrency(
  value: number,
  currency = "ILS",
  locale = getIntlLocale(i18n.language)
) {
  const amount = Number(value) || 0;
  if (getDemoCurrency()) {
    return formatDemoMoney(amount >= 100 ? Math.round(amount) : Math.round(amount * 100) / 100);
  }
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: amount >= 100 ? 0 : 2,
    }).format(amount);
  } catch {
    return `₪ ${amount.toLocaleString(locale)}`;
  }
}

export function formatNumber(value: number, locale = getIntlLocale(i18n.language)) {
  return new Intl.NumberFormat(locale).format(Number(value) || 0);
}

export function formatPercent(value: number, digits = 1) {
  return `${(Number(value) || 0).toFixed(digits)}%`;
}

export function formatRoas(value: number) {
  return `${(Number(value) || 0).toFixed(1)}x`;
}

/** Show em dash when a metric is missing — avoid fake-looking zeros. */
export function formatMetricOrDash(
  value: number | null | undefined,
  formatter: (n: number) => string,
  options?: { treatZeroAsEmpty?: boolean }
) {
  if (value == null || Number.isNaN(Number(value))) return "—";
  const n = Number(value);
  if (options?.treatZeroAsEmpty && n === 0) return "—";
  return formatter(n);
}

export function toLocalIsoDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDateTimeHe(
  value?: string | Date | null,
  locale = getIntlLocale(i18n.language),
  timeZone = DEFAULT_AD_ACCOUNT_TIMEZONE
) {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: timeZone || DEFAULT_AD_ACCOUNT_TIMEZONE,
  });
}

export function formatDateHe(value?: string | Date | null, locale = getIntlLocale(i18n.language)) {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(locale);
}

/** Meta Marketing API account_status codes. */
export function resolveMetaAccountStatus(status?: number | null) {
  const code = Number(status);
  if (code === 1) return { key: "active", labelEn: "Active" };
  if (code === 2) return { key: "disabled", labelEn: "Disabled" };
  if (code === 3) return { key: "unsettled", labelEn: "Unsettled" };
  if (code === 7) return { key: "pendingRisk", labelEn: "Pending risk review" };
  if (code === 8) return { key: "pendingSettlement", labelEn: "Pending settlement" };
  if (code === 9) return { key: "inGrace", labelEn: "In grace period" };
  if (code === 100) return { key: "pendingClosure", labelEn: "Pending closure" };
  if (code === 101) return { key: "closed", labelEn: "Closed" };
  if (!Number.isFinite(code) || code <= 0) {
    return { key: "unknown", labelEn: "—" };
  }
  return { key: "other", labelEn: String(code) };
}

/** Normalize Meta effective_status / deliveryStatus for i18n keys. */
export function metaDeliveryStatusKey(status: string) {
  const value = String(status || "")
    .toUpperCase()
    .replace(/[^A-Z_]/g, "");
  if (
    value === "PENDING_REVIEW" ||
    value === "PENDING_BILLING_INFO" ||
    value === "PREAPPROVED"
  ) {
    return "pending_review";
  }
  if (value === "IN_PROCESS") return "in_process";
  if (value === "ACTIVE") return "active";
  if (value === "PAUSED") return "paused";
  if (value === "CAMPAIGN_PAUSED") return "campaign_paused";
  if (value === "ADSET_PAUSED") return "adset_paused";
  if (value === "WITH_ISSUES") return "with_issues";
  if (value === "DISAPPROVED" || value === "PENDING_REVIEW_FAILED") {
    return "disapproved";
  }
  if (value === "REJECTED") return "rejected";
  if (value === "UNKNOWN") return "unknown";
  if (value.includes("LIMIT")) return "limited";
  if (value === "ARCHIVED") return "archived";
  if (value === "DELETED") return "deleted";
  if (value === "DRAFT") return "draft";
  if (value === "PENDING_PUBLISH") return "pending_publish";
  if (value === "FAILED" || value === "PARTIAL_FAILED") return "failed";
  return value.toLowerCase();
}

export function deliveryStatusLabel(
  statuses: string[],
  t: (key: string, options?: { defaultValue?: string }) => string
) {
  const labels = (statuses.length ? statuses : [""]).map((status) => {
    const key = metaDeliveryStatusKey(status);
    return t(`metaCampaigns.status.${key}`, { defaultValue: status || "—" });
  });
  return labels.filter(Boolean).join(" · ");
}

export function metaObjectiveLabel(
  objective: string | null | undefined,
  t: (key: string, options?: { defaultValue?: string }) => string
) {
  const raw = String(objective || "").trim();
  if (!raw) return "—";
  const apiKey = `metaCampaigns.adsManager.objectives.${raw}`;
  const fromApi = t(apiKey);
  if (fromApi && fromApi !== apiKey) return fromApi;
  const value = raw.toLowerCase();
  const fallback =
    value.includes("sale")
      ? "sales"
      : value.includes("traffic")
        ? "traffic"
        : value.includes("aware")
          ? "awareness"
          : value.includes("engage")
            ? "engagement"
            : "leads";
  return t(`metaCampaigns.objectives.${fallback}`);
}

/**
 * Meta Ads Manager Delivery badge colors.
 * In review / Processing use hollow-green style like Meta.
 */
export function statusTone(status: string) {
  const value = String(status || "").toUpperCase();
  if (value === "ACTIVE") {
    return {
      bg: "bg-emerald-50",
      text: "text-emerald-700",
      border: "border-emerald-100",
      dot: "bg-emerald-500",
    };
  }
  if (
    value === "PENDING_REVIEW" ||
    value === "PENDING_BILLING_INFO" ||
    value === "PREAPPROVED" ||
    value === "IN_PROCESS"
  ) {
    return {
      bg: "bg-emerald-50/70",
      text: "text-emerald-800",
      border: "border-emerald-200",
      // Hollow-style ring to mirror Meta "In review"
      dot: "bg-transparent ring-2 ring-emerald-500",
    };
  }
  if (value === "DRAFT" || value === "PENDING_PUBLISH") {
    return {
      bg: "bg-amber-50",
      text: "text-amber-800",
      border: "border-amber-200",
      dot: "bg-amber-400",
    };
  }
  if (value === "FAILED" || value === "PARTIAL_FAILED") {
    return {
      bg: "bg-rose-50",
      text: "text-rose-700",
      border: "border-rose-100",
      dot: "bg-rose-500",
    };
  }
  if (
    value === "PAUSED" ||
    value === "CAMPAIGN_PAUSED" ||
    value === "ADSET_PAUSED"
  ) {
    return {
      bg: "bg-slate-100",
      text: "text-slate-600",
      border: "border-slate-200",
      dot: "bg-slate-400",
    };
  }
  if (value === "DRAFT") {
    return {
      bg: "bg-slate-100",
      text: "text-slate-600",
      border: "border-slate-200",
      dot: "bg-slate-400",
    };
  }
  if (value === "DISAPPROVED" || value === "REJECTED" || value === "WITH_ISSUES" || value.includes("LIMIT")) {
    return {
      bg: "bg-rose-50",
      text: "text-rose-700",
      border: "border-rose-100",
      dot: "bg-rose-500",
    };
  }
  if (value === "UNKNOWN") {
    return {
      bg: "bg-slate-100",
      text: "text-slate-600",
      border: "border-slate-200",
      dot: "bg-slate-400",
    };
  }
  return {
    bg: "bg-slate-50",
    text: "text-slate-600",
    border: "border-slate-200",
    dot: "bg-slate-400",
  };
}

export function daysAgoIso(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return toLocalIsoDate(d);
}

export function todayIso() {
  return toLocalIsoDate();
}

export type MetaDateRangePreset =
  | "today"
  | "yesterday"
  | "last_7"
  | "last_14"
  | "last_30"
  | "this_month"
  | "last_month"
  | "custom";

export const DATE_RANGE_OPTIONS = [
  { value: "today" as const, labelKey: "metaCampaigns.ranges.today" },
  { value: "yesterday" as const, labelKey: "metaCampaigns.ranges.yesterday" },
  { value: "last_7" as const, labelKey: "metaCampaigns.ranges.last7" },
  { value: "last_14" as const, labelKey: "metaCampaigns.ranges.last14" },
  { value: "last_30" as const, labelKey: "metaCampaigns.ranges.last30" },
  { value: "this_month" as const, labelKey: "metaCampaigns.ranges.thisMonth" },
  { value: "last_month" as const, labelKey: "metaCampaigns.ranges.lastMonth" },
  { value: "custom" as const, labelKey: "metaCampaigns.ranges.custom" },
];

/** Build overview query params for real Meta insights fetches. */
export function resolveMetaDateRangeQuery(
  preset: MetaDateRangePreset,
  custom?: { since?: string; until?: string }
): { days?: number; since?: string; until?: string; datePreset?: string } {
  const until = todayIso();
  if (preset === "today") return { datePreset: "today" };
  if (preset === "yesterday") return { datePreset: "yesterday" };
  if (preset === "last_7") return { days: 7, datePreset: "last_7d" };
  if (preset === "last_14") return { days: 14, datePreset: "last_14d" };
  if (preset === "last_30") return { days: 30, datePreset: "last_30d" };

  if (preset === "this_month") {
    const now = new Date();
    const since = toLocalIsoDate(new Date(now.getFullYear(), now.getMonth(), 1));
    return { since, until, datePreset: "this_month" };
  }

  if (preset === "last_month") {
    const now = new Date();
    const firstThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastPrev = new Date(firstThisMonth.getTime() - 24 * 60 * 60 * 1000);
    const firstPrev = new Date(lastPrev.getFullYear(), lastPrev.getMonth(), 1);
    return {
      since: toLocalIsoDate(firstPrev),
      until: toLocalIsoDate(lastPrev),
      datePreset: "last_month",
    };
  }

  const since = String(custom?.since || "").trim() || daysAgoIso(29);
  const customUntil = String(custom?.until || "").trim() || until;
  return { since, until: customUntil };
}

export const SEGMENT_OPTIONS = [
  { value: "all", labelKey: "metaCampaigns.segments.all" },
  { value: "leads", labelKey: "metaCampaigns.segments.leads" },
  { value: "sales", labelKey: "metaCampaigns.segments.sales" },
  { value: "traffic", labelKey: "metaCampaigns.segments.traffic" },
  { value: "awareness", labelKey: "metaCampaigns.segments.awareness" },
  { value: "engagement", labelKey: "metaCampaigns.segments.engagement" },
] as const;

/** Meta generatepreviews ad_format values used in the create wizard. */
export const META_PREVIEW_FORMATS = [
  "MOBILE_FEED_STANDARD",
  "DESKTOP_FEED_STANDARD",
  "FACEBOOK_STORY_MOBILE",
  "FACEBOOK_REELS_MOBILE",
  "INSTAGRAM_STANDARD",
  "INSTAGRAM_STORY",
  "INSTAGRAM_REELS",
] as const;

export type MetaPreviewFormat = (typeof META_PREVIEW_FORMATS)[number];

/** Map selected placements (step 4) → Meta official preview formats. */
export function resolvePreviewFormatsForPlacements(input: {
  placementMode: "advantage" | "facebook" | "instagram" | "both" | string;
  facebookFeed?: boolean;
  facebookStory?: boolean;
  facebookReels?: boolean;
  instagramFeed?: boolean;
  instagramStory?: boolean;
  instagramReels?: boolean;
}): MetaPreviewFormat[] {
  const mode = String(input.placementMode || "both").toLowerCase();
  const formats: MetaPreviewFormat[] = [];

  const useFacebook =
    mode === "advantage" || mode === "both" || mode === "facebook";
  const useInstagram =
    mode === "advantage" || mode === "both" || mode === "instagram";

  const fbFeed = mode === "advantage" ? true : Boolean(input.facebookFeed);
  const fbStory = mode === "advantage" ? true : Boolean(input.facebookStory);
  const fbReels = mode === "advantage" ? true : Boolean(input.facebookReels);
  const igFeed = mode === "advantage" ? true : Boolean(input.instagramFeed);
  const igStory = mode === "advantage" ? true : Boolean(input.instagramStory);
  const igReels = mode === "advantage" ? true : Boolean(input.instagramReels);

  if (useFacebook && fbFeed) {
    formats.push("MOBILE_FEED_STANDARD", "DESKTOP_FEED_STANDARD");
  }
  if (useFacebook && fbStory) formats.push("FACEBOOK_STORY_MOBILE");
  if (useFacebook && fbReels) formats.push("FACEBOOK_REELS_MOBILE");
  if (useInstagram && igFeed) formats.push("INSTAGRAM_STANDARD");
  if (useInstagram && igStory) formats.push("INSTAGRAM_STORY");
  if (useInstagram && igReels) formats.push("INSTAGRAM_REELS");

  return formats.length ? formats : ["MOBILE_FEED_STANDARD", "INSTAGRAM_STANDARD"];
}

export const OBJECTIVE_OPTIONS = [
  {
    value: "OUTCOME_AWARENESS",
    labelKey: "metaCampaigns.objectives.awareness",
    descriptionKey: "metaCampaigns.objectives.awarenessDesc",
  },
  {
    value: "OUTCOME_TRAFFIC",
    labelKey: "metaCampaigns.objectives.traffic",
    descriptionKey: "metaCampaigns.objectives.trafficDesc",
  },
  {
    value: "OUTCOME_ENGAGEMENT",
    labelKey: "metaCampaigns.objectives.engagement",
    descriptionKey: "metaCampaigns.objectives.engagementDesc",
  },
  {
    value: "OUTCOME_LEADS",
    labelKey: "metaCampaigns.objectives.leads",
    descriptionKey: "metaCampaigns.objectives.leadsDesc",
  },
  {
    value: "OUTCOME_APP_PROMOTION",
    labelKey: "metaCampaigns.objectives.app",
    descriptionKey: "metaCampaigns.objectives.appDesc",
  },
  {
    value: "OUTCOME_SALES",
    labelKey: "metaCampaigns.objectives.sales",
    descriptionKey: "metaCampaigns.objectives.salesDesc",
  },
] as const;

/** Numeric Meta ad account id (without `act_` prefix), matching Ads Manager. */
export function resolveAdAccountId(account?: {
  accountId?: string | null;
  id?: string | null;
} | null) {
  const raw = String(account?.accountId || "").trim();
  if (raw) return raw.replace(/^act_/i, "");
  const graphId = String(account?.id || "").trim();
  if (!graphId) return "";
  return graphId.replace(/^act_/i, "");
}

export function getLeadFormContactLabel(
  field: { type?: string; labelEn?: string; labelHe?: string } | string
) {
  const type = typeof field === "string" ? field : String(field?.type || "");
  const fallback =
    typeof field === "string"
      ? type
      : field?.labelEn || field?.labelHe || type;
  return i18n.t(`leftover.metaLeadForm.${type}`, fallback);
}

/** Meta Instant Form contact fields (Ads Manager parity). */
export const LEAD_FORM_CONTACT_FIELDS = [
  { type: "FULL_NAME", labelEn: "Full name", defaultSelected: true },
  { type: "EMAIL", labelEn: "Email", defaultSelected: true },
  { type: "PHONE", labelEn: "Phone number", defaultSelected: true },
  { type: "FIRST_NAME", labelEn: "First name", defaultSelected: false },
  { type: "LAST_NAME", labelEn: "Last name", defaultSelected: false },
  { type: "CITY", labelEn: "City", defaultSelected: false },
  { type: "STATE", labelEn: "State / Province", defaultSelected: false },
  { type: "COUNTRY", labelEn: "Country", defaultSelected: false },
  { type: "POST_CODE", labelEn: "Post code", defaultSelected: false },
  { type: "STREET_ADDRESS", labelEn: "Street address", defaultSelected: false },
  { type: "DOB", labelEn: "Date of birth", defaultSelected: false },
  { type: "GENDER", labelEn: "Gender", defaultSelected: false },
  { type: "JOB_TITLE", labelEn: "Job title", defaultSelected: false },
  { type: "COMPANY_NAME", labelEn: "Company name", defaultSelected: false },
  { type: "WORK_EMAIL", labelEn: "Work email", defaultSelected: false },
  { type: "WORK_PHONE_NUMBER", labelEn: "Work phone", defaultSelected: false },
  { type: "WHATSAPP_NUMBER", labelEn: "WhatsApp number", defaultSelected: false },
  { type: "WEBSITE", labelEn: "Website", defaultSelected: false },
] as const;

export type LeadFormAnswerType = "short_answer" | "multiple_choice";

export type LeadFormCustomQuestionDraft = {
  id: string;
  label: string;
  answerType: LeadFormAnswerType;
  options: string[];
  /** Export / CRM field key (Meta Instant Form `key`) */
  key?: string;
  /** Per-option export keys for multiple choice */
  optionKeys?: string[];
  /** Show this question when another multiple-choice option is selected. */
  dependentOnQuestionId?: string;
  dependentOnOption?: string;
};

/** Meta-style export key: spaces → underscores, keep Hebrew letters. */
export function suggestLeadFieldKey(label: string, fallback: string) {
  const base = String(label || "")
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^\p{L}\p{N}_?\-]+/gu, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 100);
  return base || fallback;
}

export function createLeadFormCustomQuestion(
  partial?: Partial<LeadFormCustomQuestionDraft>
): LeadFormCustomQuestionDraft {
  const answerType = partial?.answerType || "multiple_choice";
  return {
    id:
      partial?.id ||
      `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    label: partial?.label || "",
    answerType,
    options:
      answerType === "short_answer"
        ? []
        : partial?.options?.length
          ? [...partial.options]
          : ["", ""],
    key: partial?.key,
    optionKeys: partial?.optionKeys ? [...partial.optionKeys] : undefined,
    dependentOnQuestionId: partial?.dependentOnQuestionId,
    dependentOnOption: partial?.dependentOnOption,
  };
}

export function defaultSelectedLeadContactTypes() {
  return LEAD_FORM_CONTACT_FIELDS.filter((field) => field.defaultSelected).map(
    (field) => field.type
  );
}

export function buildMetaLeadFormQuestionsPayload(input: {
  contactTypes: string[];
  customQuestions: LeadFormCustomQuestionDraft[];
  contactFieldKeys?: Record<string, string>;
}) {
  const contactQuestions = (input.contactTypes || [])
    .map((type) => String(type || "").trim().toUpperCase())
    .filter(Boolean)
    .map((type) => {
      const key = String(input.contactFieldKeys?.[type] || "").trim();
      return key ? { type, key } : { type };
    });

  type CustomQuestionPayload = {
    type: "CUSTOM";
    key: string;
    label: string;
    answerType: LeadFormAnswerType;
    options?: Array<string | { key: string; value: string }>;
    dependentConditionalQuestions?: Array<{ name: string; fieldKey: string }>;
  };

  const filled = (input.customQuestions || []).filter((question) =>
    String(question.label || "").trim()
  );

  const customQuestions: CustomQuestionPayload[] = filled.map((question, index) => {
    const label = String(question.label || "").trim();
    const fallbackKey = `question_${index + 1}`;
    const payload: CustomQuestionPayload = {
      type: "CUSTOM",
      key: suggestLeadFieldKey(question.key || label, fallbackKey),
      label,
      answerType: question.answerType || "short_answer",
    };
    if (question.answerType === "multiple_choice") {
      const opts: Array<{ key: string; value: string }> = [];
      (question.options || []).forEach((opt, optIndex) => {
        const value = String(opt || "").trim();
        if (!value) return;
        const optFallback = `option_${optIndex + 1}`;
        const optKeyRaw = String(question.optionKeys?.[optIndex] || "").trim();
        opts.push({
          key: suggestLeadFieldKey(optKeyRaw || value, optFallback),
          value,
        });
      });
      payload.options = opts;
    }
    return payload;
  });

  filled.forEach((question, index) => {
    if (!question.dependentOnQuestionId || !question.dependentOnOption) return;
    const parentIndex = filled.findIndex(
      (row) => row.id === question.dependentOnQuestionId
    );
    if (parentIndex < 0) return;
    const parentPayload = customQuestions[parentIndex];
    const childPayload = customQuestions[index];
    if (!parentPayload || !childPayload) return;
    parentPayload.dependentConditionalQuestions = [
      ...(parentPayload.dependentConditionalQuestions || []),
      {
        name: question.dependentOnOption,
        fieldKey: childPayload.key,
      },
    ];
  });

  return [...contactQuestions, ...customQuestions];
}

export function validateLeadFormBuilder(input: {
  contactTypes: string[];
  customQuestions: LeadFormCustomQuestionDraft[];
}): string | null {
  for (const question of input.customQuestions || []) {
    const label = String(question.label || "").trim();
    const filledOptions = (question.options || [])
      .map((opt) => String(opt || "").trim())
      .filter(Boolean);

    // Ignore blank drafts the user hasn't filled yet.
    if (!label && !filledOptions.length) continue;
    if (!label) return "customQuestionLabelRequired";
    if (question.answerType === "multiple_choice" && filledOptions.length < 2) {
      return "multipleChoiceOptionsRequired";
    }
  }

  const questions = buildMetaLeadFormQuestionsPayload(input);
  if (!questions.length) return "atLeastOneQuestion";
  return null;
}

/** Meta-style label: `Name (USD) · 1234567890` */
export function formatAdAccountLabel(
  account?: {
    name?: string | null;
    currency?: string | null;
    accountId?: string | null;
    id?: string | null;
  } | null,
  options?: { fallbackName?: string; includeCurrency?: boolean; includeAccountId?: boolean }
) {
  const name =
    String(account?.name || "").trim() ||
    options?.fallbackName ||
    "Ad Account";
  const currency = String(account?.currency || "").trim();
  const accountId = resolveAdAccountId(account);
  const includeCurrency = options?.includeCurrency !== false;
  const includeAccountId = Boolean(options?.includeAccountId);

  const parts = [name];
  if (includeCurrency && currency) {
    parts[0] = `${name} (${currency})`;
  }
  if (includeAccountId && accountId) {
    parts.push(accountId);
  }
  return parts.join(" · ");
}

export function humanizeMetaCustomerLabel(
  raw: string | null | undefined,
  t: (key: string, options?: { defaultValue?: string }) => string
): string {
  const value = String(raw || "").trim();
  if (!value) return "—";
  const compact = value.toUpperCase().replace(/[\s-]+/g, "_");
  const humanKey = `metaCampaigns.human.${compact}`;
  const fromHuman = t(humanKey);
  if (fromHuman && fromHuman !== humanKey) return String(fromHuman);
  const windowKey = `metaCampaigns.goals.windows.${compact}`;
  const fromWindow = t(windowKey);
  if (fromWindow && fromWindow !== windowKey) return String(fromWindow);
  const deliveryKey = `metaCampaigns.status.${metaDeliveryStatusKey(value)}`;
  const fromDelivery = t(deliveryKey);
  if (fromDelivery && fromDelivery !== deliveryKey) return String(fromDelivery);
  if (
    /OUTCOME_|LEAD_GENERATION|CONVERSIONS/.test(compact) ||
    compact.startsWith("OUTCOME")
  ) {
    const fromObjective = metaObjectiveLabel(value, t);
    if (fromObjective && fromObjective !== value && fromObjective !== "—") {
      return fromObjective;
    }
  }
  if (/^[A-Z][A-Z0-9_]{2,}$/.test(compact)) {
    return compact
      .split("_")
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(" ");
  }
  return value;
}

export function connectedInstagramAccount(
  connection?: {
    pages?: Array<{
      id?: string;
      instagramBusinessAccountId?: string;
      instagramUsername?: string;
      instagramAccounts?: Array<{ id?: string; username?: string }>;
    }>;
    selectedPage?: {
      pageId?: string;
      instagramBusinessAccountId?: string;
      instagramUsername?: string;
      instagramAccounts?: Array<{ id?: string; username?: string }>;
    } | null;
  } | null,
  pageId?: string
) {
  const selectedId = String(pageId || connection?.selectedPage?.pageId || "").trim();
  const page =
    (connection?.pages || []).find((row) => String(row?.id || "") === selectedId) ||
    null;
  const accounts = (
    page?.instagramAccounts ||
    connection?.selectedPage?.instagramAccounts ||
    []
  ).filter((row) => String(row?.id || "").trim());
  const id = String(
    page?.instagramBusinessAccountId ||
      connection?.selectedPage?.instagramBusinessAccountId ||
      accounts[0]?.id ||
      ""
  ).trim();
  const username = String(
    page?.instagramUsername ||
      connection?.selectedPage?.instagramUsername ||
      accounts.find((row) => row.id === id)?.username ||
      accounts[0]?.username ||
      ""
  )
    .trim()
    .replace(/^@/, "");
  const usernames = [
    ...new Set(
      [username, ...accounts.map((row) => String(row.username || "").replace(/^@/, ""))]
        .map((row) => row.trim())
        .filter(Boolean)
    ),
  ];
  return { id, username, usernames };
}
