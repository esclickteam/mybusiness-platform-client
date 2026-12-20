/** Bizuply service packages for the public pricing page (USD) */

export type PricingPackage = {
  type: "website" | "monthly" | "yearly" | "crm_only" | "whatsapp_api";
  /** Existing checkout plan key. Null means this card does not start a platform checkout. */
  checkoutPlan: "monthly" | "yearly" | "website" | "crm_only" | "whatsapp_api" | null;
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
  "חיבור WhatsApp ותיבת הודעות כלולים בחבילה, בלי דמי Bizuply נוספים. זה אינו מנוי WhatsApp Business API העצמאי. חיובי ההודעות של Meta אינם כלולים",
  "מערכת לבניית אתרים",
  "מרכז עזרה",
];

const BUSINESS_FEATURES_EN = [
  "Dashboard and analytics",
  "Full CRM",
  "Lead and client management",
  "Automations and bots",
  "Meta campaign management",
  "WhatsApp connection and inbox are included, with no extra Bizuply fee. This is not the standalone WhatsApp Business API plan. Meta message charges are not included",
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
      "המערכת העסקית של Bizuply: דשבורד, CRM, אוטומציות, בניית אתרים, וחיבור WhatsApp שכלול במחיר. מנוי WhatsApp Business API העצמאי מיועד למי שרוצה רק את מודולי ה-API.",
    descriptionEn:
      "The Bizuply business system: dashboard, CRM, automations, website building, and a WhatsApp connection included in the price. The standalone WhatsApp Business API plan is for API modules only.",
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
      "אותן יכולות של החבילה העסקית החודשית, כולל חיבור WhatsApp, בתשלום שנתי מוזל. מנוי WhatsApp Business API העצמאי הוא מוצר נפרד.",
    descriptionEn:
      "The same capabilities as the monthly business plan, including the WhatsApp connection, at a discounted yearly price. The standalone WhatsApp Business API plan is a separate product.",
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
    checkoutPlan: "whatsapp_api",
    highlighted: false,
    allowsWebsiteAddon: false,
    price: 29,
    pricePeriodHe: "לחודש למספר",
    pricePeriodEn: "/month per number",
    nameHe: "WhatsApp Business API",
    nameEn: "WhatsApp Business API",
    badgeHe: "לכל מספר",
    badgeEn: "Per number",
    descriptionHe: "מנוי עצמאי של 29$ לחודש לכל מספר מחובר, על אותו חשבון. אינו כולל CRM, אוטומציות או בניית אתרים. חיובי ההודעות של Meta אינם כלולים.",
    descriptionEn: "A standalone plan at $29 per month for each connected number, on the same account. CRM, automations, and website building are not included. Meta message charges are not included.",
    noteHe: "Meta מחייבת הודעות שנמסרו בנפרד, לפי קטגוריה ומדינת הנמען. אין ניסיון חינם.",
    noteEn: "Meta charges delivered messages separately, by category and recipient country. There is no free trial.",
    buttonHe: "למנוי הוואטסאפ",
    buttonEn: "Open WhatsApp signup",
    featuresHe: [
      "29$ לחודש לכל מספר, על אותו מנוי",
      "דשבורד, API, תיבת הודעות, תבניות, מספרים, מפתחות ו-Webhooks",
      "מספר נוסף מוסיף 29$ לאותו מנוי, בלי מנוי שני",
      "CRM, אוטומציות, קמפיינים ובניית אתרים אינם כלולים. חיובי Meta אינם כלולים",
    ],
    featuresEn: [
      "$29 per month for each number, on the same subscription",
      "Dashboard, API, inbox, templates, numbers, keys, and webhooks",
      "Another number adds $29 to the same subscription, not a second subscription",
      "CRM, automations, campaigns, and website building are not included. Meta charges are not included",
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
