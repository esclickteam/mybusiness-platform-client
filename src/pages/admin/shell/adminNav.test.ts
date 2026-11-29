import { describe, expect, it } from "vitest";
import { getTextDirection } from "../../../i18n/languages";
import { NAV_GROUPS, findNavMatch, isNavItemActive } from "./adminNav";
import { adminNavPaths, adminShellCopy } from "./adminShellCopy";

describe("admin nav active state", () => {
  it("highlights the dashboard only on the dashboard route", () => {
    expect(isNavItemActive("/admin/dashboard", "/admin/dashboard")).toBe(true);
    expect(isNavItemActive("/admin/dashboard", "/admin")).toBe(true);
    expect(isNavItemActive("/admin/dashboard", "/admin/users")).toBe(false);
  });

  it("does not let the CRM overview steal nested CRM screens", () => {
    expect(isNavItemActive("/admin/crm", "/admin/crm")).toBe(true);
    expect(isNavItemActive("/admin/crm", "/admin/crm/customers")).toBe(false);
    expect(isNavItemActive("/admin/crm/customers", "/admin/crm/customers/abc")).toBe(true);
  });

  it("keeps partner list, referrals, and a dossier distinct", () => {
    expect(isNavItemActive("/admin/partners", "/admin/partners")).toBe(true);
    expect(isNavItemActive("/admin/partners", "/admin/partners/referrals")).toBe(false);
    expect(isNavItemActive("/admin/partners/referrals", "/admin/partners/referrals")).toBe(true);
    expect(isNavItemActive("/admin/partners", "/admin/partners/64b0a1")).toBe(true);
  });

  it("picks the most specific breadcrumb", () => {
    expect(findNavMatch("/admin/settings/legal")?.item.path).toBe("/admin/settings/legal");
    expect(findNavMatch("/admin/crm/whatsapp")?.group.id).toBe("whatsapp");
    expect(findNavMatch("/admin/plans")?.group.id).toBe("billing");
    expect(findNavMatch("/admin/saas-deals")?.item.path).toBe("/admin/saas-deals");
    expect(findNavMatch("/admin/saas-deals")?.group.id).toBe("saasSales");
    expect(findNavMatch("/admin/saas")?.item.path).toBe("/admin/saas");
    expect(isNavItemActive("/admin/saas", "/admin/saas-deals")).toBe(false);
  });

  it("keeps every admin menu in Hebrew no matter which business language is active", () => {
    expect(getTextDirection("he")).toBe("rtl");
    for (const code of ["he", "en", "es", "pt-BR", "ar"]) {
      const copy = adminShellCopy(code);
      expect(copy.chrome.adminCrumb).toBe("אדמין");
      expect(copy.chrome.search).toBe("חיפוש");
      for (const group of NAV_GROUPS) {
        expect(copy.groups[group.id]).toBe(group.label);
        for (const item of group.items) expect(copy.items[item.path]).toBe(item.label);
      }
    }
    expect(adminNavPaths()).toHaveLength(NAV_GROUPS.reduce((sum, group) => sum + group.items.length, 0));
  });
});
