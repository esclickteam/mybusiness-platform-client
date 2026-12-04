import API from "@api";
import { partnerApiError } from "./partnerApi";

export type WorkspaceMode = "own" | "client" | "demo";

export type WorkspaceChoice = {
  mode: WorkspaceMode;
  clientId?: string;
  label?: string;
};

export type PartnerBusinessTool = {
  id: string;
  path: string;
  labelKey: string;
};

const CHOICE_KEY = "partnerWorkspaceChoice";

export const PARTNER_BUSINESS_TOOLS: PartnerBusinessTool[] = [
  { id: "meta", path: "meta-campaigns", labelKey: "businessNav.metaCampaigns" },
  { id: "whatsapp", path: "whatsapp/inbox", labelKey: "businessNav.whatsapp" },
  { id: "crm", path: "crm", labelKey: "businessNav.crmSystem" },
  { id: "automations", path: "automations", labelKey: "businessNav.automations" },
  { id: "website", path: "website", labelKey: "businessNav.buildWebsite" },
  { id: "pages", path: "build", labelKey: "businessNav.editBusinessPage" },
  { id: "appointments", path: "crm/appointments", labelKey: "crm.nav.appointments" },
  { id: "advisor", path: "BizUply", labelKey: "businessNav.bizuplyAdvisor" },
  { id: "reports", path: "crm/reports", labelKey: "crm.nav.reports" },
  { id: "dashboard", path: "dashboard", labelKey: "businessNav.dashboard" },
  { id: "collab", path: "collab", labelKey: "businessNav.collaborations" },
  { id: "billing", path: "billing", labelKey: "businessNav.billing" },
];

export function toolById(id: string) {
  return PARTNER_BUSINESS_TOOLS.find((item) => item.id === id) || null;
}

export function readWorkspaceChoice(): WorkspaceChoice | null {
  try {
    const raw = sessionStorage.getItem(CHOICE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WorkspaceChoice;
    if (parsed?.mode !== "own" && parsed?.mode !== "client" && parsed?.mode !== "demo") {
      return null;
    }
    return {
      mode: parsed.mode,
      clientId: parsed.clientId ? String(parsed.clientId) : undefined,
      label: parsed.label ? String(parsed.label) : undefined,
    };
  } catch {
    return null;
  }
}

export function writeWorkspaceChoice(choice: WorkspaceChoice | null) {
  try {
    if (!choice) sessionStorage.removeItem(CHOICE_KEY);
    else sessionStorage.setItem(CHOICE_KEY, JSON.stringify(choice));
    window.dispatchEvent(new Event("partner-workspace-choice"));
  } catch {
    /* ignore */
  }
}

export function workspaceChoiceReady(choice: WorkspaceChoice | null) {
  if (!choice) return false;
  if (choice.mode === "client") return Boolean(choice.clientId);
  return choice.mode === "own" || choice.mode === "demo";
}

export async function fetchPartnerWorkspaces() {
  const { data } = await API.get("/partner/workspace");
  return data as {
    own: { available: boolean; businessName?: string; reason?: string };
    demo: { available: boolean; businessName?: string; reason?: string };
  };
}

export async function enterPartnerWorkspace(choice: WorkspaceChoice) {
  const { data } = await API.post("/partner/workspace/enter", {
    mode: choice.mode,
    ...(choice.mode === "client" ? { clientId: choice.clientId } : {}),
  });
  return data as {
    token: string;
    user: {
      businessId?: string;
      enabledModules?: string[] | null;
      managedBusinessId?: string;
      managedBusinessName?: string | null;
      workspaceMode?: WorkspaceMode;
    };
  };
}

export function workspaceError(err: unknown, translate: (key: string) => string) {
  const code = (err as { response?: { data?: { code?: string } } })?.response?.data?.code;
  if (code === "NO_OWN_BUSINESS" || code === "OWN_BUSINESS_ONLY") {
    return translate("partnerWorkspace.ownUnavailable");
  }
  if (code === "DEMO_UNAVAILABLE" || code === "DEMO_WORKSPACE_ONLY") {
    return translate("partnerWorkspace.demoUnavailable");
  }
  if (
    code === "PARTNER_GRANT_MISSING" ||
    code === "NO_PARTNER_CLIENT" ||
    code === "CROSS_PARTNER" ||
    code === "FORBIDDEN"
  ) {
    return translate("partnerWorkspace.noGrant");
  }
  if (code === "CLIENT_NOT_ACTIVATED") return translate("partnerWorkspace.clientInactive");
  return partnerApiError(err, translate("partnerWorkspace.openFailed"));
}
