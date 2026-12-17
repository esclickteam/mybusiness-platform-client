import { canSeeRestrictedNav } from "../../components/BusinessWorkspaceNav";
import { EVENTLY_WHATSAPP_MODULES, isEvently360WhatsappWorkspace } from "../../lib/evently360Workspace";
import { isFeatureAccessible } from "../../utils/entitlementAccess";
import {
  isAutomationsAccessible,
  isModuleEnabled,
  normalizeEnabledModules,
} from "../../utils/moduleAccess";
import { hasWhatsAppApiProduct } from "../../utils/whatsappApiPortal";

export const PRODUCT_HELP_CATEGORY_ORDER = [
  "crm",
  "automations",
  "whatsapp",
  "meta",
  "websites",
] as const;

export type ProductHelpCategoryId = (typeof PRODUCT_HELP_CATEGORY_ORDER)[number];

export type ProductHelpGuide = {
  id: string;
  feature?: "appointments";
};

export type ProductHelpCategory = {
  id: ProductHelpCategoryId;
  guides: ProductHelpGuide[];
};

const CATALOG: ProductHelpCategory[] = [
  {
    id: "crm",
    guides: [
      { id: "overview" },
      { id: "new-lead" },
      { id: "edit-lead" },
      { id: "search-filter" },
      { id: "pipeline" },
      { id: "kanban" },
      { id: "clients-meetings" },
      { id: "sources" },
      { id: "reports" },
      { id: "troubleshooting" },
    ],
  },
  {
    id: "automations",
    guides: [
      { id: "overview" },
      { id: "from-scratch" },
      { id: "templates" },
      { id: "triggers" },
      { id: "crm" },
      { id: "whatsapp" },
      { id: "publish" },
      { id: "manage" },
      { id: "examples" },
      { id: "troubleshooting" },
    ],
  },
  {
    id: "whatsapp",
    guides: [
      { id: "overview" },
      { id: "connect" },
      { id: "requirements" },
      { id: "templates" },
      { id: "approval" },
      { id: "messages" },
      { id: "inbox" },
      { id: "statuses" },
      { id: "window" },
      { id: "limits" },
      { id: "troubleshooting" },
    ],
  },
  {
    id: "meta",
    guides: [
      { id: "connect-account" },
      { id: "page-instagram" },
      { id: "first-campaign" },
      { id: "objectives" },
      { id: "audience" },
      { id: "budget" },
      { id: "creative" },
      { id: "lead-forms" },
      { id: "whatsapp" },
      { id: "crm-leads" },
      { id: "metrics" },
      { id: "manage" },
      { id: "troubleshooting" },
    ],
  },
  {
    id: "websites",
    guides: [
      { id: "new-site" },
      { id: "ai" },
      { id: "template" },
      { id: "editor" },
      { id: "pages" },
      { id: "brand" },
      { id: "mobile" },
      { id: "domain" },
      { id: "publish" },
      { id: "seo" },
      { id: "forms" },
      { id: "troubleshooting" },
    ],
  },
];

export type HelpAccessUser = {
  enabledModules?: string[] | null;
  automationsAccessible?: boolean;
  entitlements?: unknown;
  isGuidedDemo?: boolean;
  isShowcaseDemo?: boolean;
  internalBizuplyWorkspace?: boolean;
  businessId?: string | null;
  accountKind?: string | null;
  activeProducts?: Array<{ key?: string } | string> | null;
  whatsappOnlyWorkspace?: boolean;
} | null | undefined;

function whatsappAndMetaUnlocked(user: HelpAccessUser, businessId?: string | null) {
  return (
    (canSeeRestrictedNav(user?.businessId || businessId) ||
      Boolean(user?.isShowcaseDemo) ||
      Boolean(user?.internalBizuplyWorkspace)) &&
    !user?.isGuidedDemo
  );
}

export function visibleProductHelp(
  user: HelpAccessUser,
  businessId?: string | null
): ProductHelpCategory[] {
  if (user?.accountKind === "saas_only") return [];

  const evently = isEvently360WhatsappWorkspace(businessId || user?.businessId, user);
  const modules = evently
    ? EVENTLY_WHATSAPP_MODULES
    : normalizeEnabledModules(user?.enabledModules);
  const explicit = (key: string) => Boolean(modules) && isModuleEnabled(modules, key);
  const open = (key: string) => !modules || isModuleEnabled(modules, key);
  const pilot = whatsappAndMetaUnlocked(user, businessId);

  const allowed: Record<ProductHelpCategoryId, boolean> = {
    crm: !evently && open("crm"),
    automations:
      !evently && isAutomationsAccessible(modules, user?.automationsAccessible),
    whatsapp:
      evently ||
      pilot ||
      Boolean(user?.isGuidedDemo) ||
      explicit("whatsapp") ||
      hasWhatsAppApiProduct(user),
    meta: !evently && (pilot || Boolean(user?.isGuidedDemo) || explicit("meta-campaigns")),
    websites: !evently && open("website"),
  };

  return CATALOG.filter((category) => allowed[category.id]).map((category) => ({
    ...category,
    guides: category.guides.filter((guide) => {
      if (!guide.feature) return true;
      return isFeatureAccessible(user?.entitlements, guide.feature);
    }),
  })).filter((category) => category.guides.length > 0);
}

export function findProductHelpGuide(
  categories: ProductHelpCategory[],
  categoryId: string,
  guideId: string
) {
  const category = categories.find((item) => item.id === categoryId);
  const guide = category?.guides.find((item) => item.id === guideId);
  if (!category || !guide) return null;
  return { category, guide };
}
