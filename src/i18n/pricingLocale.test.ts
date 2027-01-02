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
      expect(Object.keys(monthly)).toHaveLength(7);
      expect(Object.keys(yearly)).toHaveLength(7);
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

  it("does not mention website building on the visible package copy", () => {
    const websiteCopy =
      /בניית אתר|website building|creación de sitios|criação de sites|بناء المواقع|website builder/i;
    for (const locale of Object.keys(catalogs) as Array<keyof typeof catalogs>) {
      const pricing = catalogs[locale].pricing;
      const visible = JSON.stringify({
        seoDescription: pricing.seoDescription,
        platformSubtitle: pricing.platformSubtitle,
        monthly: pricing.packages.monthly,
        yearly: pricing.packages.yearly,
        crm_only: pricing.packages.crm_only,
        whatsapp_api: pricing.packages.whatsapp_api,
      });
      expect(visible, locale).not.toMatch(websiteCopy);
    }
  });

  it("keeps contact and addon copy market-agnostic via interpolation", () => {
    expect(en.pricing.websiteContactMessage).toContain("{{price}}");
    expect(es.pricing.websiteContactMessage).toContain("{{price}}");
    expect(en.pricing.websiteAddon.label).toContain("included");
    expect(es.pricing.websiteAddon.label).not.toContain("₪550");
    expect(en.pricing.websiteAddon.label).not.toContain("$99");
    expect(en.pricing.packages.yearly.note).toContain("{{savings}}");
  });

  it("names Dodo Payments on new checkout notices", () => {
    for (const locale of Object.keys(catalogs) as Array<keyof typeof catalogs>) {
      const catalog = catalogs[locale] as {
        billingNotice: { subscription: string };
        register: { identity: { checkoutNote: string; subtitlePaid: string }; stripeCheckoutNote?: string };
      };
      expect(catalog.billingNotice.subscription).toContain("Dodo Payments");
      expect(catalog.billingNotice.subscription).not.toContain("Lemon");
      expect(catalog.register.identity.checkoutNote).toContain("Dodo Payments");
      expect(catalog.register.identity.checkoutNote).not.toContain("Lemon");
      expect(catalog.register.identity.subtitlePaid).toMatch(/email|correo|e-mail|אימייל|بريد/);
      expect((catalog as { footer: { terms: string; privacy: string } }).footer.terms).toBeTruthy();
      expect((catalog as { footer: { terms: string; privacy: string } }).footer.privacy).toBeTruthy();
      if (catalog.register.stripeCheckoutNote) {
        expect(catalog.register.stripeCheckoutNote).toContain("Dodo Payments");
        expect(catalog.register.stripeCheckoutNote).not.toContain("Lemon");
      }
      const publicCheckout = JSON.stringify({
        terms: (catalog as { termsPage?: { s7?: { p1?: string } } }).termsPage?.s7?.p1,
        privacy: (catalog as { privacyPage?: { s6?: { list?: string[] } } }).privacyPage?.s6?.list?.[1],
      });
      expect(publicCheckout).toContain("Dodo Payments");
      expect(catalog.billingNotice.subscription).not.toContain("Stripe");
    }
  });
});
