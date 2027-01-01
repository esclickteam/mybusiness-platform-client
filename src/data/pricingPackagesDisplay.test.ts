import { describe, expect, it } from "vitest";
import { BILLING_MARKETS, planAmount } from "../billing/billingMarkets";
import { getCrmCopy } from "../lib/crmMarketingCopy.mjs";
import { PRICE_PER_NUMBER_USD } from "../pages/public/whatsapp/siteConfig";
import {
  PRICING_PACKAGES,
  PRICING_PAGE_PACKAGES,
  visiblePricingPagePackages,
} from "./pricingPackagesData";
import { applyLiveSalesCatalog } from "./liveSalesPackages";

describe("pricing page cards", () => {
  it("keeps the existing prices and adds CRM and WhatsApp only on the pricing page", () => {
    expect(PRICING_PACKAGES.map((item) => item.price)).toEqual([59, 590]);
    expect(PRICING_PACKAGES.map((item) => item.nameEn)).toEqual([
      "Bizuply Business monthly",
      "Bizuply Business yearly",
    ]);
    expect(PRICING_PACKAGES.find((item) => item.type === "yearly")?.noteEn).toContain("$118");
    expect(PRICING_PACKAGES.find((item) => item.type === "yearly")?.noteEn).toContain("two months free");
    expect(PRICING_PAGE_PACKAGES.map((item) => [item.type, item.price])).toEqual([
      ["monthly", 59],
      ["yearly", 590],
      ["crm_only", 39],
      ["whatsapp_api", 29],
    ]);
    const crm = PRICING_PAGE_PACKAGES.find((item) => item.type === "crm_only");
    const whatsapp = PRICING_PAGE_PACKAGES.find((item) => item.type === "whatsapp_api");
    expect(crm?.checkoutPlan).toBe("crm_only");
    expect(whatsapp?.checkoutPlan).toBe("whatsapp_api");
    expect(whatsapp?.externalHref).toBeUndefined();
    expect(whatsapp?.price).toBe(PRICE_PER_NUMBER_USD);
    expect(planAmount("crm_only", BILLING_MARKETS.usa)).toBe(39);
    expect(planAmount("monthly", BILLING_MARKETS.usa)).toBe(59);
    expect(planAmount("yearly", BILLING_MARKETS.usa)).toBe(590);
    expect(visiblePricingPagePackages().map((item) => [item.type, item.price])).toEqual([
      ["monthly", 59],
      ["yearly", 590],
      ["whatsapp_api", 29],
      ["crm_only", 39],
    ]);
  });

  it("says the Business connection is included and the API subscription is separate", () => {
    const monthly = PRICING_PACKAGES.find((item) => item.type === "monthly");
    const whatsapp = PRICING_PAGE_PACKAGES.find((item) => item.type === "whatsapp_api");
    expect(monthly?.featuresEn.join(" ")).toContain("no extra Bizuply fee");
    expect(monthly?.featuresEn.join(" ")).toContain("not the standalone WhatsApp Business API");
    expect(whatsapp?.featuresEn.join(" ")).toContain("same subscription");
    expect(whatsapp?.noteEn).toContain("separately");
    expect(whatsapp?.noteEn).toContain("no free trial");
  });

  it("does not mention website building on the visible package cards", () => {
    const visible = JSON.stringify(
      visiblePricingPagePackages().map((item) => ({
        descriptionHe: item.descriptionHe,
        descriptionEn: item.descriptionEn,
        featuresHe: item.featuresHe,
        featuresEn: item.featuresEn,
      }))
    );
    expect(visible).not.toMatch(/בניית אתר|website building/i);
  });

  it("uses the live catalog amounts when the site catalog loads", () => {
    const updated = applyLiveSalesCatalog(PRICING_PAGE_PACKAGES, {
      yearlySavings: 118,
      packages: [
        { key: "monthly", title: "Bizuply Business חודשי", cadence: "לחודש", currency: "USD", amount: 59, purchaseUrl: "https://bizuply.com/register?plan=monthly" },
        { key: "yearly", title: "Bizuply Business שנתי", cadence: "לשנה", currency: "USD", amount: 590, purchaseUrl: "https://bizuply.com/register?plan=yearly" },
        { key: "crm_only", title: "CRM בלבד", cadence: "לחודש", currency: "USD", amount: 39, purchaseUrl: "https://bizuply.com/register?plan=crm_only" },
        { key: "whatsapp_api", title: "WhatsApp Business API", cadence: "לחודש למספר מחובר", currency: "USD", amount: 29, purchaseUrl: "https://bizuply.com/register?plan=whatsapp_api" },
      ],
    });
    expect(updated.map((item) => [item.type, item.price])).toEqual([
      ["monthly", 59],
      ["yearly", 590],
      ["crm_only", 39],
      ["whatsapp_api", 29],
    ]);
    expect(updated.find((item) => item.type === "whatsapp_api")?.externalHref).toBeUndefined();
    expect(updated.find((item) => item.type === "whatsapp_api")?.checkoutPlan).toBe("whatsapp_api");
  });

  it("translates the yearly price label on the CRM page", () => {
    expect(getCrmCopy("he").pricing.businessAlt).toBe("או 590$ לשנה");
    expect(getCrmCopy("es").pricing.businessAlt).toBe("o $590 al año");
    expect(getCrmCopy("pt-BR").pricing.businessAlt).toBe("ou US$ 590 por ano");
    expect(getCrmCopy("ar").pricing.businessAlt).toBe("أو 590$ في السنة");
    expect(getCrmCopy("en").pricing.businessAlt).toBe("or $590 / year");
  });
});
