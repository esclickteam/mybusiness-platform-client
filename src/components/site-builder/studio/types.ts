import type { Editor } from "grapesjs";
import type * as React from "react";

/* =====================================================
   DEVICE / VIEW
===================================================== */

export type DeviceMode = "Desktop" | "Tablet" | "Mobile";

export type Direction = "rtl" | "ltr";

/* =====================================================
   MAIN STUDIO PANELS
   null = no panel open. This is required for click-to-open/click-to-close sidebar.
===================================================== */

export type StudioPanel =
  | "templates"
  | "add"
  | "sections"
  | "theme"
  | "pages"
  | "media"
  | "store"
  | "bookings"
  | "services"
  | "club"
  | "leads"
  | "animations"
  | "seo"
  | "settings";

export type ActiveStudioPanel = StudioPanel | null;

/* =====================================================
   INSPECTOR
===================================================== */

export type InspectorTab = "design" | "settings" | "animations";

export type StylePatch = Record<string, string | number>;

export type AnimationPresetValue =
  | ""
  | "fade-up"
  | "fade-in"
  | "zoom-in"
  | "slide-right"
  | "slide-left"
  | "blur-reveal"
  | "float-soft"
  | "pulse-soft"
  | "gradient-flow"
  | "marquee-left"
  | "ken-burns"
  | "mesh-drift"
  | "button-shine"
  | "hover-lift"
  | "orbit"
  | "pulse-ring"
  | "shimmer"
  | "bounce-soft";

/* =====================================================
   ELEMENT LIBRARY
===================================================== */

export type ElementCategory =
  | "text"
  | "image"
  | "button"
  | "strip"
  | "decorative"
  | "box"
  | "gallery"
  | "menu"
  | "forms"
  | "video"
  | "interactive"
  | "list"
  | "embed"
  | "social"
  | "payments"
  | "cms"
  | "blog"
  | "store"
  | "bookings"
  | "bizuply";

export type StudioElement = {
  id: string;
  label: string;
  description?: string;
  icon: string;
  category: ElementCategory;
  html: string;
};

/* =====================================================
   SECTION KINDS
   Used by:
   - studio sidebar sections
   - section templates
   - Grapes toolbar: "✨ מבנה"
   - getSectionLayoutVariants(kind)
===================================================== */

export type SectionKind =
  | "header"
  | "hero"
  | "welcome"
  | "about"
  | "team"
  | "services"
  | "gallery"
  | "contact"
  | "promotion"
  | "subscribe"
  | "testimonials"
  | "reviews"
  | "clients"
  | "store"
  | "booking"
  | "bookings"
  | "events"
  | "club"
  | "bot"
  | "social"
  | "course"
  | "miniSaas"
  | "basic"
  | "text"
  | "list"
  | "form"
  | "forms"
  | "savedSections";

/* =====================================================
   SECTION TEMPLATES
   Used by the sidebar category list.
===================================================== */

export type SectionCategory =
  | "header"
  | "hero"
  | "welcome"
  | "about"
  | "team"
  | "services"
  | "gallery"
  | "reviews"
  | "testimonials"
  | "clients"
  | "contact"
  | "promotion"
  | "subscribe"
  | "store"
  | "booking"
  | "bookings"
  | "events"
  | "forms"
  | "form"
  | "club"
  | "bot"
  | "social"
  | "course"
  | "miniSaas"
  | "basic"
  | "text"
  | "list"
  | "savedSections";

export type SectionTemplate = {
  id: string;
  category: SectionCategory;
  title: string;
  description: string;
  preview: string;
  html: string;
};

/* =====================================================
   SECTION LAYOUT VARIANTS
   Every card in the modal “בחרי מבנה”.
===================================================== */

export type SectionLayoutVariant = {
  id: string;
  kind: SectionKind;
  title: string;
  description: string;
  previewLabel: string;
  badge: string;
  html: string;

  /** Optional real preview image for Wix-style cards. */
  previewImage?: string;

  /** Optional tags for future filtering: Luxury / Minimal / Dark / RTL / LTR / SaaS etc. */
  tags?: string[];

  /** Recommended direction for the template. */
  direction?: Direction;

  /** Marks the layout as recommended/promoted in the modal. */
  featured?: boolean;
};

/* =====================================================
   PAGE TYPES / SITE STRUCTURE
   דפים לפי שם שבעל העסק קובע.
   הקישור נשמר לפי pageId כדי שלא יישבר אם השם משתנה.
===================================================== */

export type StudioSitePageType =
  | "home"
  | "about"
  | "service"
  | "store"
  | "product"
  | "booking"
  | "landing"
  | "contact"
  | "gallery"
  | "course"
  | "miniSaas"
  | "blank";

export type StudioSitePage = {
  id: string;

  /** השם שבעל העסק קובע ורואה במערכת: למשל "החנות שלי", "קולקציית קיץ". */
  title: string;

  /** הכתובת בפועל באתר. משתנה לפי השם, אבל הקישורים נשמרים לפי id. */
  slug: string;

  type: StudioSitePageType;
  isHome?: boolean;

  /** אופציונלי להמשך — שמירת תוכן נפרד לכל עמוד. */
  html?: string;
  css?: string;
  projectData?: unknown;

  hiddenFromMenu?: boolean;
  /** Nest under another site page in the menu (Wix-style subpage). */
  parentPageId?: string;
  /** Sibling order within the same parent in the site menu tree. */
  menuOrder?: number;
  seo?: SitePageSeoSettings;

  createdAt?: string;
  updatedAt?: string;
};

export type StudioPageBlock = {
  id: string;
  title: string;
  kind: SectionKind;
  description: string;
  required?: boolean;
};

export type StudioPageDefinition = {
  id: StudioSitePageType;
  label: string;
  description: string;
  defaultSlug: string;
  blocks: StudioPageBlock[];
};

/* =====================================================
   LINKS
   Used by buttons / links inside the editor.
===================================================== */

export type StudioPageLinkType =
  | "none"
  | "page"
  | "section"
  | "product"
  | "category"
  | "whatsapp"
  | "phone"
  | "email"
  | "external";

export type StudioEditableLink = {
  type: StudioPageLinkType;

  /** Stable id of the page. The business can rename the page and the link still works. */
  pageId?: string;

  sectionId?: string;
  productId?: string;
  categoryId?: string;

  /** For whatsapp / phone / email / external. */
  value?: string;
};

/* =====================================================
   PAGE TEMPLATES
===================================================== */

export type PageTemplateKind =
  | "business"
  | "landing"
  | "store"
  | "booking"
  | "bookings"
  | "portfolio"
  | "course"
  | "miniSaas"
  | "blank";

export type PageTemplate = {
  id: string;
  name: string;
  category: string;
  description: string;
  preview: string;
  html: string;
};

export type StudioPageTemplate = {
  id: string;
  title: string;
  description: string;
  badge?: string;
  kind: PageTemplateKind;
  previewImage?: string;
  html: string;
};

export type StudioSectionTemplate = {
  id: string;
  title: string;
  description: string;
  badge?: string;
  sections: SectionKind[];
  html: string;
};

/* =====================================================
   THEME / BRAND DESIGN
===================================================== */

export type FontOption =
  | "Heebo"
  | "Assistant"
  | "Rubik"
  | "Alef"
  | "Varela Round"
  | "Noto Sans Hebrew"
  | "Poppins"
  | "Inter"
  | "DM Sans"
  | "Playfair Display"
  | "Lora"
  | "Libre Baskerville";

export type ThemePalette = {
  id: string;
  name: string;
  description: string;

  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    muted: string;
    border?: string;
    buttonText?: string;
  };

  font: {
    heading: FontOption;
    body: FontOption;
  };

  preview?: {
    from?: string;
    to?: string;
  };
};

/* =====================================================
   HEADER SETTINGS
===================================================== */

export type HeaderEditableField =
  | "logo"
  | "businessName"
  | "tagline"
  | "navLinks"
  | "cta"
  | "login"
  | "logout"
  | "direction"
  | "colors"
  | "background"
  | "shadow"
  | "radius"
  | "sticky";

export type HeaderNavLink = {
  id: string;
  label: string;
  href: string;
  visible?: boolean;
};

export type HeaderSettings = {
  direction: Direction;
  businessName: string;
  tagline?: string;
  logoUrl?: string;
  links: HeaderNavLink[];

  showLogin?: boolean;
  showLogout?: boolean;
  showCta?: boolean;

  ctaText?: string;
  ctaHref?: string;

  backgroundColor?: string;
  textColor?: string;
  mutedColor?: string;
  buttonColor?: string;
  buttonTextColor?: string;

  sticky?: boolean;
};

/* =====================================================
   SMART BIZUPLY BLOCKS
===================================================== */

export type BizuplySmartBlockType =
  | "services"
  | "booking"
  | "bookings"
  | "products"
  | "lead-form"
  | "customer-club"
  | "reviews"
  | "faq"
  | "coupons"
  | "contact"
  | "whatsapp"
  | "smart-bot"
  | "bot-tree"
  | "bot-buttons"
  | "bot-whatsapp"
  | "social-links"
  | "social-feed"
  | "digital-course"
  | "course-lessons"
  | "course-pricing"
  | "mini-saas"
  | "mini-saas-login"
  | "mini-saas-billing"
  | "mini-saas-dashboard"
  | "mini-saas-profession";

export type BizuplySmartBlock = {
  type: BizuplySmartBlockType;
  label: string;
  description: string;
  html: string;
};

/* =====================================================
   SMART BOT / CONVERSATION TREE
===================================================== */

export type BotAnswerActionType =
  | "reply"
  | "ask-next"
  | "send-whatsapp"
  | "create-lead"
  | "book-appointment"
  | "show-services"
  | "show-price"
  | "open-link";

export type BotTreeOption = {
  id: string;
  label: string;
  nextNodeId?: string;
  action?: BotAnswerActionType;
  payload?: Record<string, string | number | boolean | null>;
};

export type BotTreeNode = {
  id: string;
  title: string;
  message: string;
  serviceId?: string;
  options: BotTreeOption[];
  fallbackMessage?: string;
};

export type SmartBotSettings = {
  enabled: boolean;
  botName: string;
  welcomeMessage: string;
  whatsappPhone?: string;
  businessTimezone?: string;
  defaultAction: BotAnswerActionType;
  nodes: BotTreeNode[];
};

/* =====================================================
   SOCIAL LINKS
===================================================== */

export type SocialPlatform =
  | "instagram"
  | "facebook"
  | "tiktok"
  | "youtube"
  | "linkedin"
  | "whatsapp"
  | "telegram"
  | "x"
  | "pinterest"
  | "website";

export type SocialLink = {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  visible: boolean;
};

/* =====================================================
   DIGITAL COURSE
===================================================== */

export type CourseAccessType = "free" | "paid" | "subscription" | "locked";

export type CourseLesson = {
  id: string;
  title: string;
  description?: string;
  durationMinutes?: number;
  videoUrl?: string;
  thumbnailUrl?: string;
  access: CourseAccessType;
  order: number;
};

export type DigitalCourseSettings = {
  enabled: boolean;
  title: string;
  description: string;
  price?: number;
  monthlyPrice?: number;
  currency: "ILS" | "USD" | "EUR";
  lessons: CourseLesson[];
};

/* =====================================================
   MINI SAAS
===================================================== */

export type MiniSaasProfession =
  | "fitness-coach"
  | "beauty-clinic"
  | "consultant"
  | "digital-course"
  | "events"
  | "therapist"
  | "real-estate"
  | "service-provider"
  | "custom";

export type MiniSaasFeatureKey =
  | "auth"
  | "client-dashboard"
  | "monthly-billing"
  | "appointments"
  | "crm"
  | "forms"
  | "courses"
  | "products"
  | "messages"
  | "analytics"
  | "documents"
  | "tasks";

export type MiniSaasPlan = {
  id: string;
  name: string;
  monthlyPrice: number;
  currency: "ILS" | "USD" | "EUR";
  features: MiniSaasFeatureKey[];
  highlighted?: boolean;
};

export type MiniSaasSettings = {
  enabled: boolean;
  profession: MiniSaasProfession;
  appName: string;
  loginEnabled: boolean;
  monthlyPaymentsEnabled: boolean;
  features: MiniSaasFeatureKey[];
  plans: MiniSaasPlan[];
};

/* =====================================================
   SITE / PUBLIC PAGE SETTINGS
===================================================== */

export type SitePageStatus = "draft" | "published";

export type SiteSeoSettings = {
  title: string;
  description: string;
  keywords?: string;
  ogImage?: string;
  siteIndexingEnabled?: boolean;
  defaultTitleTemplate?: string;
  defaultOgImage?: string;
  /** Google Search Console HTML-tag verification token (site-wide). */
  googleSiteVerification?: string;
  /** Google HTML verification filename, e.g. googleabc123.html */
  googleHtmlVerificationFile?: string;
  /** Raw contents of the Google HTML verification file */
  googleHtmlVerificationContent?: string;
};

export type SitePageSocialSettings = {
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterCard?: string;
};

export type SeoRobotsDirective =
  | "nofollow"
  | "noarchive"
  | "nosnippet"
  | "noimageindex"
  | "notranslate";

export type SeoMaxImagePreview = "" | "none" | "standard" | "large";

export type SeoStructuredDataMode = "form" | "custom";

export type SeoSchemaType =
  | "LocalBusiness"
  | "Service"
  | "FAQPage"
  | "Product"
  | "Organization"
  | "WebSite"
  | "BreadcrumbList"
  | "Custom";

export type SeoStructuredDataEntry = {
  id: string;
  name: string;
  /** Optional for backward compatibility with legacy entries (id/name/json). */
  schemaType?: SeoSchemaType;
  /** Optional for backward compatibility; legacy entries default to "custom". */
  mode?: SeoStructuredDataMode;
  json: string;
  formData?: Record<string, unknown>;
  lastGeneratedAt?: string;
  manuallyEdited?: boolean;
};

export type SeoCustomMetaTag = {
  id: string;
  attr: "name" | "property";
  key: string;
  content: string;
};

export type SeoHreflangEntry = {
  id: string;
  lang: string;
  href: string;
};

export type SitePageSeoSettings = {
  titleTag?: string;
  metaDescription?: string;
  parentPageId?: string;
  indexable?: boolean;
  canonicalUrl?: string;
  keywords?: string;
  robotsDirectives?: SeoRobotsDirective[];
  maxSnippet?: number | null;
  maxImagePreview?: SeoMaxImagePreview;
  maxVideoPreview?: number | null;
  structuredData?: SeoStructuredDataEntry[];
  customMetaTags?: SeoCustomMetaTag[];
  hreflang?: SeoHreflangEntry[];
  social?: SitePageSocialSettings;
};

export type ResolvedPageSeoMeta = {
  titleTag: string;
  metaDescription: string;
  keywords: string;
  canonicalUrl: string;
  pagePath: string;
  absoluteUrl: string;
  indexable: boolean;
  robots: string;
  robotsDirectives: SeoRobotsDirective[];
  maxSnippet: number | null;
  maxImagePreview: SeoMaxImagePreview;
  maxVideoPreview: number | null;
  structuredData: SeoStructuredDataEntry[];
  customMetaTags: SeoCustomMetaTag[];
  hreflang: SeoHreflangEntry[];
  social: Required<SitePageSocialSettings>;
  parentPageId: string;
  siteIndexingEnabled: boolean;
};

export type SiteDomainSettings = {
  slug: string;
  customDomain?: string;
  published: boolean;
};

export type SiteBrandSettings = {
  businessName: string;
  tagline?: string;
  logoUrl?: string;
  faviconUrl?: string;
  paletteId?: string;
  socialLinks?: SocialLink[];
  smartBot?: SmartBotSettings;
  digitalCourse?: DigitalCourseSettings;
  miniSaas?: MiniSaasSettings;
};

/* =====================================================
   SAVE / PUBLISH
===================================================== */

export type SiteSavePayload = {
  slug: string;
  published: boolean;
  html: string;
  css: string;
  projectData: unknown;
  updatedAt: string;

  /** שדות אופציונליים להמשך חיבור למונגו / פרסום אמיתי */
  status?: SitePageStatus;
  name?: string;
  seo?: SiteSeoSettings;
  seoSettings?: SiteSeoSettings;
  domain?: SiteDomainSettings;
  brand?: SiteBrandSettings;

  /** דפי האתר של העסק לפי שמות שהוא קבע. */
  pages?: StudioSitePage[];
  /** When true, `pages` replaces the stored page list instead of merging. */
  pagesAuthoritative?: boolean;
  deletedPageIds?: string[];

  /** העמוד הפעיל בזמן השמירה. */
  activePageId?: string;
};

/* =====================================================
   SAVED STUDIO PAGE
===================================================== */

export type StudioSavedPage = {
  id: string;
  name: string;
  slug?: string;
  html: string;
  css?: string;
  projectData?: unknown;
  createdAt?: string;
  updatedAt?: string;
};

/* =====================================================
   SIMPLE OPTION TYPES
===================================================== */

export type StudioOption<T extends string = string> = {
  id: T;
  label: string;
  icon?: string;
  description?: string;
};

/* =====================================================
   MAIN PAGE PROPS
===================================================== */

export type WebsiteStudioPageProps = {
  businessId?: string;
  siteId?: string;
  initialSlug?: string;
  onSave?: (payload: SiteSavePayload) => Promise<void> | void;
};

/* =====================================================
   COMPONENT PROPS
   Keeping optional fields lets the UI evolve without TS errors.
===================================================== */

export type StudioSidebarProps = {
  activePanel: ActiveStudioPanel;
  setActivePanel: (value: ActiveStudioPanel) => void;
  onAddHtml: (html: string) => void;
  onApplyTemplate: (template: PageTemplate) => void;
  onApplyPalette: (palette: ThemePalette) => void;
  onOpenMedia: () => void;

  /** Optional page hierarchy support. */
  pages?: StudioSitePage[];
  activePageId?: string;
  onSelectPage?: (pageId: string) => void;
  onAddPage?: (title: string, type?: StudioSitePageType) => void;
  onUpdatePageTitle?: (pageId: string, title: string) => void;
};

export type StudioTopbarProps = {
  slug: string;
  setSlug: (value: string) => void;
  slugValid: boolean;
  device: DeviceMode;
  setDevice: (device: DeviceMode) => void;
  ready: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onPreview: () => void;
  onMedia: () => void;
  onReset: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
};

export type StudioCanvasProps = {
  editorRefContainer: React.RefObject<HTMLDivElement | null>;
  publicUrl: string;
  layersRef?: React.RefObject<HTMLDivElement | null>;
};

export type StudioInspectorProps = {
  activeTab: InspectorTab;
  setActiveTab: (value: InspectorTab) => void;
  stylesRef: React.RefObject<HTMLDivElement | null>;
  traitsRef: React.RefObject<HTMLDivElement | null>;

  /** Link editing support. */
  pages?: StudioSitePage[];
  selectedComponent?: unknown;
  onApplyLink?: (link: StudioEditableLink) => void;

  onSetBackgroundImage: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onBringForward: () => void;
  onSendBackward: () => void;
  onApplyStyle: (style: StylePatch) => void;
  onSetAnimation: (animation: AnimationPresetValue | string) => void;
  onClearAnimation: () => void;
};

/* =====================================================
   GRAPES
===================================================== */

export type GrapesEditor = Editor;