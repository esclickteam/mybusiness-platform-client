type LeadSourceView = {
  source?: string | null;
};

type Translate = (key: string, options?: { defaultValue?: string }) => string;

const META_SOURCE_LABELS = new Set([
  "make",
  "meta_lead_ads",
  "facebook_lead_ads",
]);

const SOURCE_KEYS: Record<string, string> = {
  website: "crm.leads.sources.website",
  manual: "crm.leads.sources.manual",
  whatsapp: "crm.leads.sources.whatsapp",
  instagram: "crm.leads.sources.instagram",
  facebook: "crm.leads.sources.facebook",
  google_ads: "crm.leads.sources.googleAds",
  meta: "crm.leads.adNetworks.meta",
};

function clean(value: unknown) {
  return String(value ?? "").trim();
}

/**
 * Display label only. `make`, `meta_lead_ads` and `facebook_lead_ads` are
 * shown as Meta. Known sources use the active language when a translator is
 * passed. The stored value, filters, and integrations stay unchanged.
 */
export function leadSourceLabel(lead: LeadSourceView, t?: Translate) {
  const source = clean(lead.source);
  if (!source) return "";
  if (META_SOURCE_LABELS.has(source.toLowerCase())) return "Meta";
  const key = SOURCE_KEYS[source.toLowerCase()];
  if (key && t) return t(key, { defaultValue: source });
  return source;
}
