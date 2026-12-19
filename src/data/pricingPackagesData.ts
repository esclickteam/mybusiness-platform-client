/** Bizuply service packages for the public pricing page (USD) */

export type PricingPackage = {
  type: "website" | "monthly" | "yearly" | "crm_only" | "whatsapp_api";
  /** Existing checkout plan key. Null means this card does not start a platform checkout. */
  checkoutPlan: "monthly" | "yearly" | "website" | "crm_only" | null;
  /** Existing public page. Used when the card must not start a platform checkout. */
  externalHref?: string;
  highlighted: boolean;
  /** Website building is included in the business plans. Kept false so checkout never adds a paid add-on. */
  allowsWebsiteAddon: boolean;
  price: number;
  pricePeriodHe: string;
  pricePeriodEn: string;
  nameHe: string;
  nameEn: string;
  badgeHe: string;
  badgeEn: string;
  descriptionHe: string;
  descriptionEn: string;
  noteHe: string;
  noteEn: string;
  buttonHe: string;
  buttonEn: string;
  featuresHe: string[];
  featuresEn: string[];
};

/** Historical add-on price. New checkouts must not sell this add-on. */
export const WEBSITE_ADDON = {
  price: 99,
  currency: "USD",
  labelHe: "בניית אתרים כלולה בחבילה העסקית",
  labelEn: "Website building is included in the business plan",
  hintHe: "אין תוספת תשלום על בניית אתרים בחבילה החודשית או השנתית",
  hintEn: "The monthly and yearly business plans include website building at no extra charge",
} as const;

const BUSINESS_FEATURES_HE = [
  "דשבורד ואנליטיקה",
  "מערכת CRM מלאה",
  "ניהול לידים ולקוחות",
  "אוטומציות ובוטים",
  "ניהול קמפיינים ב-Meta",
  "חיבור ותפעול WhatsApp ותיבת הודעות ללא דמי Bizuply נוספים, בהתאם לזכאות הקיימת. WhatsApp Business API הוא מנוי נפרד",
  "מערכת לבניית אתרים",
  "מרכז עזרה",
];

const BUSINESS_FEATURES_EN = [
  "Dashboard and analytics",
  "Full CRM",
  "Lead and client management",
  "Automations and bots",
  "Meta campaign management",
  "WhatsApp connection, operation, and inbox with no extra Bizuply fee, according to the existing eligibility. WhatsApp Business API is a separate subscription",
  "Website building",
  "Help center",
];

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    type: "monthly",
    checkoutPlan: "monthly",
    highlighted: false,
    allowsWebsiteAddon: false,
    price: 59,
    pricePeriodHe: "לחודש",
    pricePeriodEn: "/month",
    nameHe: "Bizuply Business חודשי",
    nameEn: "Bizuply Business monthly",
    badgeHe: "גמיש",
    badgeEn: "Flexible",
    descriptionHe:
      "המערכת העסקית של Bizuply: דשבורד, CRM, אוטומציות, WhatsApp ובניית אתרים. WhatsApp Business API הוא מנוי נפרד.",
    descriptionEn:
      "The Bizuply business system: dashboard, CRM, automations, WhatsApp, and website building. WhatsApp Business API is a separate subscription.",
    noteHe: "חיוב חודשי מתחדש",
    noteEn: "Renewing monthly billing",
    buttonHe: "התחילו חודשי",
    buttonEn: "Start monthly",
    featuresHe: BUSINESS_FEATURES_HE,
    featuresEn: BUSINESS_FEATURES_EN,
  },
  {
    type: "yearly",
    checkoutPlan: "yearly",
    highlighted: true,
    allowsWebsiteAddon: false,
    price: 590,
    pricePeriodHe: "לשנה",
    pricePeriodEn: "/year",
    nameHe: "Bizuply Business שנתי",
    nameEn: "Bizuply Business yearly",
    badgeHe: "הכי משתלם",
    badgeEn: "Best value",
    descriptionHe:
      "אותן יכולות של החבילה העסקית החודשית, בתשלום שנתי מוזל. WhatsApp Business API הוא מנוי נפרד.",
    descriptionEn:
      "The same capabilities as the monthly business plan, at a discounted yearly price. WhatsApp Business API is a separate subscription.",
    noteHe: "חיוב שנתי מתחדש · חיסכון של $118 בשנה — כמו חודשיים ללא תשלום",
    noteEn: "Renewing yearly billing · save $118 a year — equal to two months free",
    buttonHe: "התחילו שנתי",
    buttonEn: "Start yearly",
    featuresHe: BUSINESS_FEATURES_HE,
    featuresEn: BUSINESS_FEATURES_EN,
  },
];

const EXTRA_PRICING_PACKAGES: PricingPackage[] = [
  {
    type: "crm_only",
    checkoutPlan: "crm_only",
    highlighted: false,
    allowsWebsiteAddon: false,
    price: 39,
    pricePeriodHe: "לחודש",
    pricePeriodEn: "/month",
    nameHe: "CRM בלבד",
    nameEn: "CRM only",
    badgeHe: "לידים ולקוחות",
    badgeEn: "Leads and clients",
    descriptionHe: "ניהול לידים ולקוחות. אוטומציות, WhatsApp, קמפיינים ובניית אתרים אינם כלולים.",
    descriptionEn: "Lead and client management. Automations, WhatsApp, campaigns, and website building are not included.",
    noteHe: "חיוב חודשי מתחדש",
    noteEn: "Renewing monthly billing",
    buttonHe: "בחירת CRM",
    buttonEn: "Choose CRM",
    featuresHe: [
      "רשימת לידים וששת הסטטוסים",
      "פרופילי לקוח, הערות והיסטוריית פעילות",
      "משימות המשך עם תאריך ושעה",
      "שדות מותאמים ברשומת הלקוח",
      "אוטומציות, WhatsApp, קמפיינים ובניית אתרים אינם כלולים",
    ],
    featuresEn: [
      "Lead list and the six lead statuses",
      "Customer profiles, notes, and activity history",
      "Follow-up tasks with a date and time",
      "Custom fields on the customer record",
      "Automations, WhatsApp, campaigns, and website building are not included",
    ],
  },
  {
    type: "whatsapp_api",
    checkoutPlan: null,
    externalHref: "https://whatsapp.bizuply.com/get-started#request-access",
    highlighted: false,
    allowsWebsiteAddon: false,
    price: 29,
    pricePeriodHe: "לחודש למספר",
    pricePeriodEn: "/month per number",
    nameHe: "WhatsApp Business API",
    nameEn: "WhatsApp Business API",
    badgeHe: "לכל מספר",
    badgeEn: "Per number",
    descriptionHe: "מנוי ביזאפלי למספר וואטסאפ מחובר אחד. חיובי ההודעות של Meta אינם כלולים.",
    descriptionEn: "Bizuply subscription for one connected WhatsApp number. Meta messaging charges are not included.",
    noteHe: "Meta מחייבת הודעות שנמסרו בנפרד, לפי קטגוריה ומדינת הנמען. אין ניסיון חינם.",
    noteEn: "Meta charges delivered messages separately, by category and recipient country. There is no free trial.",
    buttonHe: "למנוי הוואטסאפ",
    buttonEn: "Open WhatsApp signup",
    featuresHe: [
      "מנוי אחד למספר מחובר אחד",
      "API, תבניות, תיבת הודעות ולוח בקרה",
      "מספר נוסף דורש מנוי נוסף",
      "חיובי Meta אינם כלולים ב־29 הדולר",
    ],
    featuresEn: [
      "One subscription covers one connected number",
      "API, templates, inbox, and dashboard",
      "Another number needs its own subscription",
      "Meta charges are not included in the $29",
    ],
  },
];

/** Pricing page catalog. Homepage consumers keep the original three packages. */
export const PRICING_PAGE_PACKAGES: PricingPackage[] = [
  ...PRICING_PACKAGES,
  ...EXTRA_PRICING_PACKAGES,
];

/** Cards shown on the public pricing page. Website-only stays in the catalog for existing customers. */
export const PRICING_PAGE_VISIBLE_TYPES = ["monthly", "yearly", "whatsapp_api", "crm_only"] as const;

export function visiblePricingPagePackages(
  packages: PricingPackage[] = PRICING_PAGE_PACKAGES
): PricingPackage[] {
  const byType = new Map(packages.map((item) => [item.type, item]));
  return PRICING_PAGE_VISIBLE_TYPES.flatMap((type) => {
    const item = byType.get(type);
    return item ? [item] : [];
  });
}
