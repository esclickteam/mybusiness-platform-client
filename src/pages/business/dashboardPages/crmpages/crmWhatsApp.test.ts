import { describe, expect, it } from "vitest";
import {
  canUseCrmWhatsApp,
  crmWhatsAppPath,
  externalWhatsAppHref,
  matchInboxConversation,
  whatsappHubConnectionPath,
} from "./crmWhatsApp";

describe("crm WhatsApp helpers", () => {
  it("builds an in-app CRM inbox path from a lead phone", () => {
    expect(
      crmWhatsAppPath("biz1", { phone: "+972501234567", leadId: "lead9" })
    ).toBe(
      "/business/biz1/dashboard/crm/whatsapp?phone=%2B972501234567&leadId=lead9"
    );
  });

  it("keeps wa.me as a secondary external action with a country code", () => {
    expect(externalWhatsAppHref("050-123-4567")).toBe("https://wa.me/972501234567");
    expect(externalWhatsAppHref("+97252-444-1122")).toBe("https://wa.me/972524441122");
  });

  it("matches a thread by national Israeli phone even when the query uses a leading 0", () => {
    const rows = [
      { phone: "972582005661", leadId: "other" },
      { phone: "972524441122", leadId: "lead-yael", crmClientId: "c1" },
    ];
    expect(
      matchInboxConversation(rows, { phone: "052-444-1122", leadId: "missing-on-desk" })?.phone
    ).toBe("972524441122");
  });

  it("matches a thread by lead when the phone is missing from the query", () => {
    const rows = [
      { phone: "+1555", leadId: "a" },
      { phone: "+97250111", leadId: "lead9", crmClientId: "c1" },
    ];
    expect(matchInboxConversation(rows, { leadId: "lead9" })?.phone).toBe("+97250111");
    expect(matchInboxConversation(rows, { clientId: "c1" })?.phone).toBe("+97250111");
  });

  it("points disconnected businesses at the existing WhatsApp hub", () => {
    expect(whatsappHubConnectionPath("biz1")).toBe(
      "/business/biz1/dashboard/whatsapp/connection"
    );
  });

  it("hides CRM WhatsApp for the CRM-only plan", () => {
    expect(
      canUseCrmWhatsApp({
        subscriptionPlan: "crm_only",
        enabledModules: ["dashboard", "billing", "crm"],
      })
    ).toBe(false);
  });

  it("keeps CRM WhatsApp for a paid Business plan", () => {
    expect(
      canUseCrmWhatsApp({
        subscriptionPlan: "monthly",
        enabledModules: ["dashboard", "billing", "crm", "whatsapp"],
      })
    ).toBe(true);
  });
});
