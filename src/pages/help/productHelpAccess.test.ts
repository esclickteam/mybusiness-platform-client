import { describe, expect, it } from "vitest";
import { visibleProductHelp } from "./productHelpAccess";

describe("visibleProductHelp", () => {
  it("shows the five modules in order for a full internal workspace", () => {
    const categories = visibleProductHelp(
      {
        enabledModules: null,
        internalBizuplyWorkspace: true,
        businessId: "biz-internal",
      },
      "biz-internal"
    );
    expect(categories.map((category) => category.id)).toEqual([
      "crm",
      "automations",
      "whatsapp",
      "meta",
      "websites",
    ]);
    expect(categories.find((category) => category.id === "crm")?.guides).toHaveLength(10);
    expect(categories.find((category) => category.id === "automations")?.guides).toHaveLength(10);
    expect(categories.find((category) => category.id === "whatsapp")?.guides).toHaveLength(11);
    expect(categories.find((category) => category.id === "meta")?.guides).toHaveLength(13);
    expect(categories.find((category) => category.id === "websites")?.guides).toHaveLength(12);
  });

  it("hides modules the plan does not include", () => {
    const categories = visibleProductHelp(
      {
        enabledModules: ["dashboard", "crm"],
        entitlements: {
          crm: { enabled: true, includedInPlan: true },
          appointments: { enabled: false, includedInPlan: false },
        },
        businessId: "biz-crm",
      },
      "biz-crm"
    );
    expect(categories.map((category) => category.id)).toEqual(["crm"]);
    expect(categories[0].guides.map((guide) => guide.id)).not.toContain("appointments");
  });

  it("keeps WhatsApp help for a WhatsApp-only account", () => {
    const categories = visibleProductHelp(
      {
        enabledModules: ["dashboard", "whatsapp"],
        businessId: "biz-wa",
      },
      "biz-wa"
    );
    expect(categories.map((category) => category.id)).toEqual(["whatsapp"]);
  });
});
