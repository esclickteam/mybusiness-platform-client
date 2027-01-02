import { describe, expect, it } from "vitest";
import {
  isRetiredBusinessNavKey,
  isRetiredBusinessPath,
  isRetiredBusinessPricingLine,
  stripRetiredBusinessCopy,
} from "./retiredBusinessModules";

describe("retired business modules", () => {
  it("hides collaborations, the business page editor, the public profile, and website building", () => {
    expect(isRetiredBusinessNavKey("businessNav.collaborations")).toBe(true);
    expect(isRetiredBusinessNavKey("businessNav.editBusinessPage")).toBe(true);
    expect(isRetiredBusinessNavKey("businessNav.viewPublicProfile")).toBe(true);
    expect(isRetiredBusinessNavKey("businessNav.buildWebsite")).toBe(true);
    expect(isRetiredBusinessNavKey("businessNav.crmSystem")).toBe(false);
    expect(isRetiredBusinessNavKey("businessNav.bizuplyAdvisor")).toBe(true);
  });

  it("blocks the direct screens without blocking the website builder", () => {
    expect(isRetiredBusinessPath("/business/abc/dashboard/collab/messages")).toBe(true);
    expect(isRetiredBusinessPath("/business/abc/dashboard/build")).toBe(true);
    expect(isRetiredBusinessPath("/business/abc/dashboard/edit")).toBe(true);
    expect(isRetiredBusinessPath("/business/abc")).toBe(true);
    expect(isRetiredBusinessPath("/business-profile/abc")).toBe(true);
    expect(isRetiredBusinessPath("/business/abc/dashboard/BizUply")).toBe(true);
    expect(isRetiredBusinessPath("/business/abc/dashboard/website")).toBe(false);
    expect(isRetiredBusinessPath("/business/abc/dashboard/crm")).toBe(false);
    expect(isRetiredBusinessPath("/business/abc/dashboard/dashboard")).toBe(false);
  });

  it("drops pricing lines that only sell the retired modules", () => {
    expect(isRetiredBusinessPricingLine("רשת שיתופי פעולה עסקיים")).toBe(true);
    expect(isRetiredBusinessPricingLine("Professional business page on the platform")).toBe(true);
    expect(isRetiredBusinessPricingLine("CRM לניהול לידים ולקוחות")).toBe(false);
    expect(stripRetiredBusinessCopy("CRM, תורים, שיתופים, אוטומציות ו־AI")).toContain("CRM");
    expect(stripRetiredBusinessCopy("CRM, תורים, שיתופים, אוטומציות ו־AI")).not.toContain("שיתופים");
  });
});
