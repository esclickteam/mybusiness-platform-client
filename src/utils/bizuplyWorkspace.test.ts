import { beforeEach, describe, expect, it } from "vitest";
import {
  applyBizuplyWorkspaceOverlay,
  cacheBizuplyWorkspace,
  clearBizuplyWorkspaceSession,
  isBizuplyWorkspaceBusinessId,
  setBizuplyWorkspaceMode,
  shouldOverlayBizuplyWorkspace,
} from "./bizuplyWorkspace";

describe("bizuply workspace session", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, "", "/business/biz-workspace/dashboard/dashboard");
  });

  it("overlays the internal workspace onto the admin session only in workspace mode", () => {
    cacheBizuplyWorkspace({
      businessId: "biz-workspace",
      businessName: "Bizuply",
      entitlements: { crm: { enabled: true } },
    });
    setBizuplyWorkspaceMode("workspace");
    window.history.replaceState({}, "", "/business/biz-workspace/dashboard/crm");

    const admin = { role: "admin", businessId: null as string | null, hasAccess: false };
    expect(shouldOverlayBizuplyWorkspace(admin)).toBe(true);
    const overlaid = applyBizuplyWorkspaceOverlay(admin) as typeof admin & {
      enabledModules: string[] | null;
      internalBizuplyWorkspace?: boolean;
    };
    expect(overlaid?.businessId).toBe("biz-workspace");
    expect(overlaid?.hasAccess).toBe(true);
    expect(overlaid?.enabledModules).toBeNull();
    expect(overlaid?.internalBizuplyWorkspace).toBe(true);
    expect(isBizuplyWorkspaceBusinessId("biz-workspace")).toBe(true);
  });

  it("overlays while the admin is still on the admin shell after choosing the workspace", () => {
    cacheBizuplyWorkspace({ businessId: "biz-workspace" });
    setBizuplyWorkspaceMode("workspace");
    window.history.replaceState({}, "", "/admin/dashboard");
    expect(shouldOverlayBizuplyWorkspace({ role: "admin" })).toBe(true);
  });

  it("does not overlay a customer business the admin is viewing", () => {
    cacheBizuplyWorkspace({ businessId: "biz-workspace" });
    setBizuplyWorkspaceMode("workspace");
    window.history.replaceState({}, "", "/business/customer-biz/dashboard/crm");

    const admin = { role: "admin", businessId: null };
    expect(shouldOverlayBizuplyWorkspace(admin)).toBe(false);
    expect(applyBizuplyWorkspaceOverlay(admin)).toEqual(admin);
  });

  it("clears workspace mode without touching a business user", () => {
    cacheBizuplyWorkspace({ businessId: "biz-workspace" });
    setBizuplyWorkspaceMode("workspace");
    clearBizuplyWorkspaceSession();
    expect(shouldOverlayBizuplyWorkspace({ role: "business" })).toBe(false);
    expect(localStorage.getItem("bizuplyAdminWorkspaceMode")).toBeNull();
  });
});
