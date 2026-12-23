import { describe, expect, it } from "vitest";
import en from "./locales/en.json";
import he from "./locales/he.json";
import es from "./locales/es.json";
import ptBR from "./locales/pt-BR.json";
import ar from "./locales/ar.json";

const catalogs = { en, he, es, "pt-BR": ptBR, ar } as const;

describe("pricing package locales", () => {
  it("has translated feature lists for every product language", () => {
    for (const locale of Object.keys(catalogs) as Array<keyof typeof catalogs>) {
      const website = catalogs[locale].pricing.packages.website.features;
      const monthly = catalogs[locale].pricing.packages.monthly.features;
      const yearly = catalogs[locale].pricing.packages.yearly.features;
      expect(Object.keys(website)).toHaveLength(10);
      expect(Object.keys(monthly)).toHaveLength(8);
      expect(Object.keys(yearly)).toHaveLength(8);
      expect(monthly[5]).toBeTruthy();
      expect(yearly[5]).toBe(monthly[5]);
      expect(Object.keys(catalogs[locale].pricing.packages.crm_only.features)).toHaveLength(5);
      expect(Object.keys(catalogs[locale].pricing.packages.whatsapp_api.features)).toHaveLength(4);
      expect(catalogs[locale].pricing.packages.whatsapp_api.metaLink).toBeTruthy();
      expect(website[0]).toBeTruthy();
    }

    expect(es.pricing.packages.website.features[0]).not.toBe(
      en.pricing.packages.website.features[0]
    );
    expect(ptBR.pricing.packages.monthly.features[1]).not.toBe(
      en.pricing.packages.monthly.features[1]
    );
    expect(ar.pricing.packages.yearly.features[0]).toMatch(/[\u0600-\u06FF]/);
    expect(he.pricing.packages.website.features[0]).toMatch(/[\u0590-\u05FF]/);
  });

  it("keeps contact and addon copy market-agnostic via interpolation", () => {
    expect(en.pricing.websiteContactMessage).toContain("{{price}}");
    expect(es.pricing.websiteContactMessage).toContain("{{price}}");
    expect(en.pricing.websiteAddon.label).toContain("included");
    expect(es.pricing.websiteAddon.label).not.toContain("₪550");
    expect(en.pricing.websiteAddon.label).not.toContain("$99");
    expect(en.pricing.packages.yearly.note).toContain("{{savings}}");
  });

  it("names Paddle on new Bizuply platform checkout notices", () => {
    for (const locale of Object.keys(catalogs) as Array<keyof typeof catalogs>) {
      const catalog = catalogs[locale] as {
        billingNotice: { subscription: string };
        register: { identity: { checkoutNote: string }; stripeCheckoutNote?: string };
      };
      expect(catalog.billingNotice.subscription).toContain("Paddle");
      expect(catalog.billingNotice.subscription).not.toContain("Stripe");
      expect(catalog.billingNotice.subscription).not.toContain("Lemon");
      expect(catalog.register.identity.checkoutNote).toContain("Paddle");
      expect(catalog.register.identity.checkoutNote).not.toContain("Stripe");
      expect(catalog.register.identity.checkoutNote).not.toContain("Lemon");
      if (catalog.register.stripeCheckoutNote) {
        expect(catalog.register.stripeCheckoutNote).toContain("Paddle");
        expect(catalog.register.stripeCheckoutNote).not.toContain("Stripe");
        expect(catalog.register.stripeCheckoutNote).not.toContain("Lemon");
      }
      const publicCheckout = JSON.stringify({
        terms: (catalog as { termsPage?: { s7?: { p1?: string } } }).termsPage?.s7?.p1,
        privacy: (catalog as { privacyPage?: { s6?: { list?: string[] } } }).privacyPage?.s6?.list?.[1],
        wallet: (catalog as { whatsapp?: { funds?: { autoRechargeDesc?: string; minTopupHint?: string } } }).whatsapp?.funds,
      });
      expect(publicCheckout).toContain("Stripe");
      expect(publicCheckout).not.toContain("Lemon");
    }
  });
});
