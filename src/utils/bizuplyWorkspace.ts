import API from "../api";
import {
  clearAdminActiveBusinessId,
  getBusinessIdFromPath,
  setAdminActiveBusinessId,
} from "./adminTenant";

export const BIZUPLY_WORKSPACE_MODE_KEY = "bizuplyAdminWorkspaceMode";
export const BIZUPLY_WORKSPACE_CONTEXT_KEY = "bizuplyWorkspaceContext";

export type BizuplyWorkspaceContext = {
  businessId: string;
  businessName?: string;
  dashboardPath?: string;
  internalWorkspace?: boolean;
  billingExempt?: boolean;
  enabledModules?: string[] | null;
  entitlements?: Record<string, unknown> | null;
  automationsAccessible?: boolean;
  securityScannerAccess?: boolean;
  hasAccess?: boolean;
  planLimited?: boolean;
  accountKind?: string;
};

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function getBizuplyWorkspaceMode(): "admin" | "workspace" {
  return localStorage.getItem(BIZUPLY_WORKSPACE_MODE_KEY) === "workspace"
    ? "workspace"
    : "admin";
}

export function setBizuplyWorkspaceMode(mode: "admin" | "workspace") {
  if (mode === "workspace") {
    localStorage.setItem(BIZUPLY_WORKSPACE_MODE_KEY, "workspace");
    return;
  }
  localStorage.removeItem(BIZUPLY_WORKSPACE_MODE_KEY);
}

export function getCachedBizuplyWorkspace(): BizuplyWorkspaceContext | null {
  const cached = readJson<BizuplyWorkspaceContext>(BIZUPLY_WORKSPACE_CONTEXT_KEY);
  if (!cached?.businessId) return null;
  return cached;
}

export function cacheBizuplyWorkspace(context: BizuplyWorkspaceContext) {
  localStorage.setItem(BIZUPLY_WORKSPACE_CONTEXT_KEY, JSON.stringify(context));
}

export function clearBizuplyWorkspaceSession() {
  setBizuplyWorkspaceMode("admin");
  localStorage.removeItem(BIZUPLY_WORKSPACE_CONTEXT_KEY);
}

export function isBizuplyWorkspaceBusinessId(businessId: unknown) {
  const cached = getCachedBizuplyWorkspace();
  const id = String(businessId || "").trim();
  return Boolean(cached?.businessId && id && cached.businessId === id);
}

export function shouldOverlayBizuplyWorkspace(user: { role?: string } | null | undefined) {
  if (!user || user.role !== "admin") return false;
  if (getBizuplyWorkspaceMode() !== "workspace") return false;
  const cached = getCachedBizuplyWorkspace();
  if (!cached?.businessId) return false;
  const pathId = typeof window !== "undefined" ? getBusinessIdFromPath() : "";
  // A customer business the admin opened stays on the existing admin-view path.
  if (pathId && pathId !== cached.businessId) return false;
  return true;
}

export function applyBizuplyWorkspaceOverlay<T extends Record<string, unknown>>(user: T | null): T | null {
  if (!user || !shouldOverlayBizuplyWorkspace(user as { role?: string })) return user;
  const workspace = getCachedBizuplyWorkspace();
  if (!workspace) return user;
  return {
    ...user,
    businessId: workspace.businessId,
    businessName: workspace.businessName || "Bizuply",
    enabledModules: null,
    entitlements: workspace.entitlements || null,
    automationsAccessible: true,
    securityScannerAccess: true,
    hasAccess: true,
    planLimited: false,
    accountKind: "bizuply",
    internalBizuplyWorkspace: true,
  };
}

export async function fetchBizuplyWorkspace(): Promise<BizuplyWorkspaceContext> {
  const { data } = await API.get("/admin/bizuply-workspace");
  const context = data as BizuplyWorkspaceContext;
  if (!context?.businessId) {
    throw new Error("Bizuply workspace is missing a business id");
  }
  cacheBizuplyWorkspace(context);
  return context;
}

export async function enterBizuplyWorkspace() {
  const context = await fetchBizuplyWorkspace();
  setBizuplyWorkspaceMode("workspace");
  setAdminActiveBusinessId(context.businessId);
  return context;
}

export function leaveBizuplyWorkspace() {
  setBizuplyWorkspaceMode("admin");
  clearAdminActiveBusinessId();
}
