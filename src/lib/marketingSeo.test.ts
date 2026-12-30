import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { HOME_FAQ } from "./homeFaq.mjs";
import { legalCrawl } from "./legalCrawl.mjs";
import packedLegal from "./publicLegalPacks.mjs";
import { packs as edgeAnnex } from "./legalAnnexEdge.mjs";
import { SCOPE as edgeScope, SIGNATURES } from "./publicLegalConsent.mjs";
import { SCOPE, TERMS_CHAPTER } from "./complianceConsentCopy";
import { AI_VISIBILITY_COPY } from "../pages/product/aiVisibilityCopy.mjs";
import {
  MARKETING_PAGES,
  buildMarketingDocumentHead,
  buildMarketingPrerender,
  buildMarketingRobotsTxt,
  buildMarketingSitemapXml,
  findMarketingPage,
  isMarketingNoindexPath,
  isSeoDiscoveryPath,
  isUnknownMarketingPath,
  marketingLegacyRedirectPath,
  marketingPublicRedirect,
} from "./marketingSeo.mjs";

const root = path.resolve(import.meta.dirname, "../..");

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

describe("marketing crawl files", () => {
  it("keeps robots and sitemap discovery out of the static-asset bypass", () => {
    expect(isSeoDiscoveryPath("/robots.txt")).toBe(true);
    expect(isSeoDiscoveryPath("/sitemap.xml")).toBe(true);
    expect(isSeoDiscoveryPath("/crm")).toBe(false);
    const middleware = readFileSync(path.join(root, "middleware.js"), "utf8");
    expect(middleware).toContain("!isSeoDiscoveryPath(pathname)");
    expect(middleware).toMatch(
      /isStaticAsset\(pathname\)[\s\S]{0,180}!isSeoDiscoveryPath\(pathname\)/,
    );
  });

  it("lists every live product route and leaves the SaaS marketplace unlisted", () => {
    const sitemap = buildMarketingSitemapXml();
    for (const page of ["/crm", "/appointments", "/automations", "/agents", "/website-builder", "/collaborations", "/business"]) {
      expect(sitemap).toContain(`<loc>https://bizuply.com${page}</loc>`);
    }
    expect(sitemap).toContain("<loc>https://bizuply.com/partners</loc>");
    expect(sitemap).toContain("<loc>https://bizuply.com/he/partners</loc>");
    expect(isUnknownMarketingPath("/partners")).toBe(false);
    expect(isUnknownMarketingPath("/he/partners")).toBe(false);
    expect(buildMarketingDocumentHead("/partners") || "").toContain('href="https://bizuply.com/partners"');
    expect(buildMarketingDocumentHead("/partners") || "").toContain('hreflang="he" href="https://bizuply.com/he/partners"');
    expect(buildMarketingDocumentHead("/he/partners") || "").toContain('rel="canonical" href="https://bizuply.com/he/partners"');
    expect(buildMarketingPrerender("/partners")?.inner || "").toContain(
      "/partner/register?planKey=partner_international"
    );
    expect(buildMarketingPrerender("/he/partners")?.inner || "").toContain(
      "בנו את העסק שלכם עם Bizuply"
    );
    expect(sitemap).not.toContain("bizuply.com/saas");
    expect(sitemap).not.toContain("bizuply.com/join");
    expect(sitemap).not.toContain("privacy-policy");
    expect(buildMarketingRobotsTxt()).toContain("Sitemap: https://bizuply.com/sitemap.xml");
    expect(buildMarketingRobotsTxt()).toContain("Disallow: /api/");
  });

  it("gives each indexable page a unique title, description, and canonical", () => {
    const titles = MARKETING_PAGES.map((page) => page.title);
    expect(new Set(titles).size).toBe(titles.length);
    for (const page of MARKETING_PAGES) {
      const head = buildMarketingDocumentHead(page.path) || "";
      expect(head).toContain(`<title>${escapeHtml(page.title)}</title>`);
      expect(head).toContain(`content="${escapeHtml(page.description)}"`);
      expect(head).toContain('content="index, follow"');
      expect(head).toContain('"@type":"Organization"');
      expect(head).toContain('"legalName":"Bizuply LLC"');
      expect(head).toContain('"name":"Bizuply"');
      expect(head).not.toContain("aggregateRating");
    }
  });

  it("canonicalizes the privacy alias and redirects duplicate legacy paths", () => {
    const head = buildMarketingDocumentHead("/privacy-policy") || "";
    expect(head).toContain('href="https://bizuply.com/privacy"');
    expect(findMarketingPage("/privacy-policy")?.canonicalPath).toBe("/privacy");
    expect(marketingLegacyRedirectPath("/join")).toBe("/business");
    expect(marketingLegacyRedirectPath("/Pricing/")).toBe("/pricing");
    expect(marketingLegacyRedirectPath("/pricing")).toBe("");
    expect(marketingLegacyRedirectPath("/en/security-scanner")).toBe("/security-scanner");
    expect(marketingPublicRedirect("/en/security-scanner")).toBe("/security-scanner");
    expect(isUnknownMarketingPath("/en/security-scanner")).toBe(false);
    expect(marketingLegacyRedirectPath("/en")).toBe("/");
    expect(marketingLegacyRedirectPath("/en/")).toBe("/");
    expect(marketingLegacyRedirectPath("/en/pricing")).toBe("/pricing");
    expect(marketingLegacyRedirectPath("/en/en/crm")).toBe("/crm");
    expect(marketingPublicRedirect("/en/pricing")).toBe("/pricing");
    expect(isUnknownMarketingPath("/en/pricing")).toBe(false);
    expect(marketingLegacyRedirectPath("/english")).toBe("");
    expect(buildMarketingDocumentHead("/crm") || "").toContain('hreflang="en" href="https://bizuply.com/crm"');
    expect(buildMarketingDocumentHead("/crm") || "").not.toContain("/en/crm");
  });

  it("marks private app routes noindex and leaves dynamic public routes untouched", () => {
    expect(buildMarketingDocumentHead("/login")).toContain("noindex, nofollow");
    expect(buildMarketingDocumentHead("/admin/dashboard")).toContain("noindex, nofollow");
    expect(buildMarketingDocumentHead("/business/123/dashboard")).toContain("noindex, nofollow");
    expect(isMarketingNoindexPath("/business")).toBe(false);
    expect(isMarketingNoindexPath("/partners")).toBe(false);
    expect(isMarketingNoindexPath("/partner")).toBe(true);
    expect(isMarketingNoindexPath("/partner/register")).toBe(true);
    expect(buildMarketingDocumentHead("/partner/register") || "").toContain("noindex, nofollow");
    expect(buildMarketingDocumentHead("/book/abc")).toBeNull();
    expect(buildMarketingDocumentHead("/") || "").toContain('"name":"Bizuply"');
    expect(buildMarketingDocumentHead("/") || "").toContain('"legalName":"Bizuply LLC"');
    expect(buildMarketingDocumentHead("/") || "").toContain('"alternateName":["ביזאפלי"]');
    expect(buildMarketingDocumentHead("/") || "").not.toContain('"alternateName":["Bizuply LLC","ביזאפלי"]');
    expect(buildMarketingDocumentHead("/") || "").toContain('name="application-name" content="Bizuply"');
    expect(buildMarketingDocumentHead("/") || "").toContain('"alternateName":["ביזאפלי","bizuply.com"]');
    expect(buildMarketingDocumentHead("/") || "").toContain('"@id":"https://bizuply.com/#organization"');
    expect(buildMarketingDocumentHead("/") || "").toContain("https://www.linkedin.com/company/bizuply");
    expect(buildMarketingDocumentHead("/") || "").not.toContain("facebook.com/bizuply");
    expect(buildMarketingDocumentHead("/") || "").not.toContain("instagram.com/bizuply");
    expect(buildMarketingDocumentHead("/") || "").toContain('sizes="192x192"');
    expect(buildMarketingDocumentHead("/") || "").toContain("/brand/mark-icon-512.png?v=7");
    expect(buildMarketingDocumentHead("/") || "").toContain('sizes="48x48"');
    expect(buildMarketingDocumentHead("/") || "").not.toContain("favicon-v2");
    expect(buildMarketingDocumentHead("/") || "").toContain('content="Bizuply"');
    expect(marketingLegacyRedirectPath("/privacy-policy")).toBe("/privacy");
    expect(buildMarketingDocumentHead("/") || "").toContain("ביזאפלי");
    expect(buildMarketingDocumentHead("/he/") || "").toContain(
      "<title>ביזאפלי (Bizuply) | מערכת CRM, וואטסאפ עסקי ואוטומציות</title>",
    );
    expect(buildMarketingDocumentHead("/he/") || "").toContain('rel="canonical" href="https://bizuply.com/he"');
    expect(buildMarketingSitemapXml()).toContain("<loc>https://bizuply.com/he</loc>");
    expect(buildMarketingSitemapXml()).not.toContain("<loc>https://bizuply.com/he/</loc>");
    expect(buildMarketingSitemapXml()).not.toContain("<loc>https://bizuply.com/es/</loc>");
    expect(buildMarketingSitemapXml()).not.toContain("<loc>https://bizuply.com/pt-br/</loc>");
    expect(buildMarketingSitemapXml()).not.toContain("<loc>https://bizuply.com/ar/</loc>");
    expect(buildMarketingDocumentHead("/") || "").toContain('"@id":"https://bizuply.com/#website"');
    expect(buildMarketingDocumentHead("/") || "").toContain('"publisher":{"@id":"https://bizuply.com/#organization"}');
    for (const page of MARKETING_PAGES) {
      expect(page.title).not.toContain("Bizamply");
      expect(page.title).not.toContain("Bizimply");
      expect(page.description).not.toContain("Bizamply");
      expect(page.description).not.toContain("Bizimply");
    }
    expect(isUnknownMarketingPath("/this-page-does-not-exist-xyz")).toBe(true);
    expect(isUnknownMarketingPath("/crm")).toBe(false);
    expect(isUnknownMarketingPath("/login")).toBe(false);
    expect(isUnknownMarketingPath("/pay")).toBe(false);
    expect(isMarketingNoindexPath("/pay")).toBe(true);
    expect(isUnknownMarketingPath("/book/abc")).toBe(false);
    expect(isUnknownMarketingPath("/compliance")).toBe(false);
    expect(isUnknownMarketingPath("/compliance/report/1")).toBe(false);
    expect(isUnknownMarketingPath("/business/123/dashboard")).toBe(false);
    expect(isUnknownMarketingPath("/saas-studio/cliny/example")).toBe(false);
    expect(isUnknownMarketingPath("/he/saas-studio/cliny/example")).toBe(false);
    expect(isMarketingNoindexPath("/home-preview")).toBe(true);
    expect(isUnknownMarketingPath("/home-preview")).toBe(false);
    expect(buildMarketingDocumentHead("/home-preview") || "").toContain("noindex, nofollow");
    expect(buildMarketingSitemapXml()).not.toContain("/home-preview");
    expect(isMarketingNoindexPath("/demo-sketches")).toBe(true);
    expect(isMarketingNoindexPath("/demo-ux-sketches")).toBe(true);
    expect(isMarketingNoindexPath("/demo-site-sketches")).toBe(true);
    expect(isUnknownMarketingPath("/demo-site-sketches")).toBe(false);
    expect(buildMarketingSitemapXml()).not.toContain("/demo-site-sketches");
    expect(isUnknownMarketingPath("/demo-ux-sketches")).toBe(false);
    expect(buildMarketingSitemapXml()).not.toContain("/demo-ux-sketches");
    expect(isUnknownMarketingPath("/demo-sketches")).toBe(false);
    expect(buildMarketingSitemapXml()).not.toContain("/demo-sketches");
    expect(isMarketingNoindexPath("/mobile-demo-sketch")).toBe(true);
    expect(isUnknownMarketingPath("/mobile-demo-sketch")).toBe(false);
    expect(buildMarketingDocumentHead("/mobile-demo-sketch") || "").toContain("noindex, nofollow");
    expect(buildMarketingSitemapXml()).not.toContain("/mobile-demo-sketch");
    const hebrew = buildMarketingDocumentHead("/he/crm") || "";
    expect(hebrew).toContain("<title>מערכת CRM לניהול לידים ולקוחות | Bizuply</title>");
    expect(hebrew).toContain('hreflang="he" href="https://bizuply.com/he/crm"');
    expect(hebrew).toContain('hreflang="en" href="https://bizuply.com/crm"');
    expect(hebrew).toContain('hreflang="x-default" href="https://bizuply.com/crm"');
    expect(hebrew).toContain('"inLanguage":"he"');
    const english = buildMarketingDocumentHead("/crm") || "";
    expect(english).toContain('hreflang="he" href="https://bizuply.com/he/crm"');
    expect(buildMarketingDocumentHead("/about") || "").toContain('hreflang="he" href="https://bizuply.com/he/about"');
    expect(buildMarketingSitemapXml()).toContain("<loc>https://bizuply.com/he/crm</loc>");
    expect(buildMarketingSitemapXml()).toContain("<loc>https://bizuply.com/he/whatsapp-api</loc>");
    expect(buildMarketingSitemapXml()).toContain("<loc>https://bizuply.com/he/about</loc>");
    expect(buildMarketingSitemapXml()).toContain("<loc>https://bizuply.com/he/terms</loc>");
    expect(buildMarketingPrerender("/crm")?.inner).toContain("CRM only is $39 per month");
    expect(buildMarketingPrerender("/crm")?.inner).toContain("<h1>A CRM that connects leads, customers and everyday work</h1>");
    expect(buildMarketingPrerender("/he/crm")?.inner).toContain("39 דולר");
    expect(buildMarketingDocumentHead("/he/whatsapp-api") || "").toContain("מה כוללים 29 הדולר?");
    expect(buildMarketingDocumentHead("/crm") || "").toContain("How much does Bizuply CRM cost?");
    expect(buildMarketingDocumentHead("/about") || "").toContain("Our Mission, Approach");
    expect(buildMarketingDocumentHead("/about") || "").toContain("images/about/og.png");
    expect(buildMarketingPrerender("/about")?.inner).toContain("Meet Bizuply");
    expect(buildMarketingPrerender("/about")?.inner).toContain("Ready-Made SaaS Solutions");
    expect(buildMarketingPrerender("/he/about")?.inner).toContain("הכירו את ביזאפלי");
    expect(buildMarketingPrerender("/he/terms")?.dir).toBe("rtl");
    const spanish = buildMarketingDocumentHead("/es/crm") || "";
    expect(spanish).toContain('hreflang="es" href="https://bizuply.com/es/crm"');
    expect(spanish).toContain('hreflang="pt-BR" href="https://bizuply.com/pt-br/crm"');
    expect(spanish).toContain('hreflang="ar" href="https://bizuply.com/ar/crm"');
    expect(spanish).toContain("39 dólares");
    expect(buildMarketingPrerender("/ar/crm")?.dir).toBe("rtl");
    expect(buildMarketingPrerender("/pt-br/whatsapp-api")?.inner).toContain("29 dólares");
    expect(buildMarketingDocumentHead("/meta-campaigns") || "").toContain("Meta Campaign Management");
    expect(buildMarketingSitemapXml()).toContain("<loc>https://bizuply.com/guides/what-is-a-crm</loc>");
    expect(buildMarketingSitemapXml()).toContain("<loc>https://bizuply.com/he/guides/whatsapp-cloud-api-cost</loc>");
    expect(buildMarketingDocumentHead("/es/terms") || "").toContain('content="index, follow"');
    expect(buildMarketingDocumentHead("/es/terms") || "").not.toContain("noindex");
    expect(buildMarketingDocumentHead("/p/acme")).toBeNull();
    expect(buildMarketingDocumentHead("/s/northwind")).toBeNull();
  });

  it("keeps Spanish and Portuguese titles distinct where the wording used to match", () => {
    const pairs = [
      ["/es/agents", "/pt-br/agents", "Agentes humanos para leads y seguimiento | Bizuply", "Agentes humanos para leads e acompanhamento | Bizuply"],
      ["/es/solutions/restaurants", "/pt-br/solutions/restaurants", "Restaurantes: consultas en el CRM | Bizuply", "Restaurantes: contatos no CRM | Bizuply"],
      ["/es/whatsapp-api", "/pt-br/whatsapp-api", "WhatsApp Business API para empresas | Bizuply", "API do WhatsApp Business para empresas | Bizuply"],
    ];
    for (const [esPath, ptPath, esTitle, ptTitle] of pairs) {
      const esHead = buildMarketingDocumentHead(esPath) || "";
      const ptHead = buildMarketingDocumentHead(ptPath) || "";
      expect(esHead).toContain(`<title>${escapeHtml(esTitle)}</title>`);
      expect(ptHead).toContain(`<title>${escapeHtml(ptTitle)}</title>`);
      expect(esHead).toContain('hreflang="pt-BR"');
      expect(ptHead).toContain('hreflang="es"');
      expect(esHead).toContain('content="index, follow"');
      expect(ptHead).not.toContain("noindex");
    }
  });

  it("uses the visible homepage FAQ in structured data for every language", () => {
    const locales = [
      ["en", "/"],
      ["he", "/he/"],
      ["es", "/es/"],
      ["pt-BR", "/pt-br/"],
      ["ar", "/ar/"],
    ];
    for (const [locale, route] of locales) {
      const home = JSON.parse(readFileSync(path.join(process.cwd(), "src/i18n/locales", `${locale}.json`), "utf8")).home;
      const head = buildMarketingDocumentHead(route) || "";
      const body = buildMarketingPrerender(route)?.inner || "";
      expect(head.match(/"@type":"FAQPage"/g)?.length).toBe(1);
      expect(head.match(/"@type":"Question"/g)?.length).toBe(HOME_FAQ[locale].length);
      expect(head).toContain(HOME_FAQ[locale][0][0]);
      expect(head).toContain(HOME_FAQ[locale][0][1]);
      if (locale === "he" || locale === "en") {
        expect(HOME_FAQ[locale]).toHaveLength(8);
        expect(head).not.toContain(home.faq10a);
      } else {
        expect(head).toContain(home.faq10a);
      }
      expect(body).toContain('class="hx-hero"');
      expect(body).toContain('data-home-design="sketch"');
      expect(body).toContain('class="hx-display"');
      expect(body).not.toContain('class="home-hero"');
      expect(body).not.toContain("home-hero__title");
      if (locale === "he") {
        expect(body).toContain(">הפלטפורמה</span>");
        expect(body).toContain(">העסק</span>");
        expect(body).toContain("כל העסק שלכם במקום אחד");
        expect(body).toContain("Bizuply");
      } else if (locale === "es") {
        expect(body).toContain(">plataforma</span>");
        expect(body).toContain(">negocio</span>");
      } else if (locale === "pt-BR") {
        expect(body).toContain(">plataforma</span>");
        expect(body).toContain(">negócio</span>");
      } else if (locale === "ar") {
        expect(body).toContain(">المنصة</span>");
        expect(body).toContain(">العمل</span>");
      } else {
        expect(body).toContain(">platform</span>");
        expect(body).toContain(">business</span>");
      }
      const crawl = buildMarketingPrerender(route)?.crawl || "";
      expect(crawl).toContain(home.faqTitle);
      expect(crawl).toContain(HOME_FAQ[locale][7][1]);
    }
  });

  it("reads the canonical privacy and terms from the locale source", () => {
    expect(existsSync(path.join(root, "public/legal"))).toBe(false);
    const flatten = (node: unknown, out: string[]) => {
      if (typeof node === "string") {
        const value = node.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        if (value) out.push(value);
      } else if (node && typeof node === "object") Object.values(node).forEach((value) => flatten(value, out));
    };
    const en = JSON.parse(readFileSync(path.join(root, "src/i18n/locales/en.json"), "utf8"));
    const privacyText: string[] = [];
    const termsText: string[] = [];
    flatten(en.privacyPage, privacyText);
    flatten(en.termsPage, termsText);
    const privacy = new Set(privacyText);
    const terms = new Set(termsText);
    expect(legalCrawl.privacy.title).toBe(en.privacyPage.title);
    expect(legalCrawl.terms.title).toBe(en.termsPage.title);
    expect(legalCrawl.privacy.paragraphs.length).toBeGreaterThan(20);
    expect(legalCrawl.terms.paragraphs.length).toBeGreaterThan(20);
    for (const paragraph of legalCrawl.privacy.paragraphs) expect(privacy.has(paragraph)).toBe(true);
    for (const paragraph of legalCrawl.terms.paragraphs) expect(terms.has(paragraph)).toBe(true);
    const privacyHtml = buildMarketingPrerender("/privacy")?.inner || "";
    const termsHtml = buildMarketingPrerender("/terms")?.inner || "";
    expect(privacyHtml).toContain("Privacy Policy");
    expect(privacyHtml.length).toBeGreaterThan(4000);
    expect(termsHtml).toContain("Terms of Service");
    expect(termsHtml.length).toBeGreaterThan(4000);
    expect(buildMarketingPrerender("/privacy-policy")?.inner).toBe(privacyHtml);
    const hebrewPrivacy = buildMarketingPrerender("/he/privacy");
    const hebrewTerms = buildMarketingPrerender("/he/terms");
    expect(hebrewPrivacy?.dir).toBe("rtl");
    expect(hebrewPrivacy?.inner).toContain("אינם משמשים בשום אופן לאימון");
    expect(hebrewPrivacy?.inner).toContain("https://bizuply.com/he/legal/subprocessors");
    expect(hebrewPrivacy?.inner).not.toContain("For clarity, data received through Google Workspace APIs");
    expect(hebrewTerms?.inner.length || 0).toBeGreaterThan(4000);
    expect(hebrewTerms?.inner).not.toContain("Terms of Service");
    const spanishPrivacy = buildMarketingDocumentHead("/es/privacy") || "";
    expect(spanishPrivacy).toContain('rel="canonical" href="https://bizuply.com/es/privacy"');
    expect(spanishPrivacy).toContain('hreflang="he" href="https://bizuply.com/he/privacy"');
    expect(spanishPrivacy).toContain('hreflang="en" href="https://bizuply.com/privacy"');
    expect(spanishPrivacy).toContain('hreflang="x-default" href="https://bizuply.com/privacy"');
    expect(buildMarketingDocumentHead("/ar/accessibility") || "").toContain('content="index, follow"');
    expect(buildMarketingPrerender("/he/products/ai-visibility-scanner")?.inner).toContain("גלו איך האתר שלכם נראה בגוגל ובמנועי AI");
    expect(buildMarketingDocumentHead("/privacy") || "").toContain('rel="canonical" href="https://bizuply.com/privacy"');
    expect(buildMarketingDocumentHead("/terms") || "").toContain('rel="canonical" href="https://bizuply.com/terms"');
    expect(buildMarketingDocumentHead("/es/terms") || "").toContain('content="index, follow"');
    expect(buildMarketingDocumentHead("/es/terms") || "").not.toContain("noindex");
    for (const locale of ["he", "en", "es", "pt-BR", "ar"]) {
      const messages = JSON.parse(readFileSync(path.join(root, "src/i18n/locales", `${locale}.json`), "utf8"));
      expect(messages.privacyPage.title.length).toBeGreaterThan(3);
      expect(messages.termsPage.title.length).toBeGreaterThan(3);
    }
  });

  it("serves legal annexes and redirects the old scanner path", () => {
    expect(marketingLegacyRedirectPath("/seo-scanner")).toBe("");
    expect(marketingPublicRedirect("/seo-scanner")).toBe("");
    expect(isUnknownMarketingPath("/seo-scanner")).toBe(false);
    const scanner = buildMarketingDocumentHead("/es/seo-scanner") || "";
    expect(scanner).toContain('content="index, follow"');
    expect(scanner).toContain('rel="canonical" href="https://bizuply.com/es/seo-scanner"');
    expect(scanner).toContain('hreflang="ar" href="https://bizuply.com/ar/seo-scanner"');
    expect(buildMarketingPrerender("/es/seo-scanner")?.inner).toContain("Escanear un sitio gratis");
    expect(buildMarketingPrerender("/he/seo-scanner")?.inner).toContain("סריקת אתר בחינם");
    expect(buildMarketingSitemapXml()).toContain("<loc>https://bizuply.com/seo-scanner</loc>");
    expect(buildMarketingSitemapXml()).toContain("<loc>https://bizuply.com/ar/seo-scanner</loc>");

    expect(isUnknownMarketingPath("/search-visibility")).toBe(false);
    expect(buildMarketingDocumentHead("/search-visibility") || "").toContain("noindex, nofollow");
    expect(buildMarketingSitemapXml()).not.toContain("/search-visibility");

    expect(isUnknownMarketingPath("/legal")).toBe(true);
    expect(isUnknownMarketingPath("/legal/nope")).toBe(true);
    expect(isUnknownMarketingPath("/legal/partner")).toBe(false);
    const head = buildMarketingDocumentHead("/he/legal/dpa") || "";
    expect(head).toContain("<title>");
    expect(head).toContain('rel="canonical" href="https://bizuply.com/he/legal/dpa"');
    expect(head).toContain('hreflang="he" href="https://bizuply.com/he/legal/dpa"');
    expect(head).toContain('hreflang="en" href="https://bizuply.com/legal/dpa"');
    expect(head).toContain('hreflang="x-default" href="https://bizuply.com/legal/dpa"');
    expect(head).toContain('"@type":"WebPage"');
    expect(head).not.toContain('href="https://bizuply.com/"');
    const body = buildMarketingPrerender("/he/legal/subprocessors");
    expect(body?.lang).toBe("he");
    expect(body?.dir).toBe("rtl");
    expect(body?.inner).toContain("מסד הנתונים של האפליקציה");
    expect(body?.inner).not.toContain("Application database");
    const english = buildMarketingPrerender("/legal/subprocessors");
    expect(english?.inner).toContain("Application database");
    expect(buildMarketingSitemapXml()).toContain("<loc>https://bizuply.com/legal/partner</loc>");
    expect(buildMarketingSitemapXml()).toContain("<loc>https://bizuply.com/ar/legal/subscriptions</loc>");
    expect(isUnknownMarketingPath("/this-page-does-not-exist-xyz")).toBe(true);
  });

  it("keeps the edge legal packs identical to the locale files", () => {
    for (const locale of ["en", "he", "es", "pt-BR", "ar"]) {
      const messages = JSON.parse(readFileSync(path.join(root, "src/i18n/locales", `${locale}.json`), "utf8"));
      const annex = JSON.parse(readFileSync(path.join(root, "src/legal-annex", `${locale}.json`), "utf8"));
      expect(packedLegal[locale].privacy).toEqual(messages.privacyPage);
      expect(packedLegal[locale].terms).toEqual(messages.termsPage);
      expect(packedLegal[locale].accessibility).toEqual(messages.accessibilityPage);
      expect(edgeAnnex[locale]).toEqual(annex);
      expect(edgeScope[locale]).toEqual(SCOPE[locale]);
      expect(SIGNATURES[locale]).toEqual(TERMS_CHAPTER[locale].blocks[10].p);
    }
  });

  it("indexes the AI visibility product page only when that language has the full copy", () => {
    const englishKeys = Object.keys(AI_VISIBILITY_COPY.en).sort();
    const urls = {
      en: "https://bizuply.com/products/ai-visibility-scanner",
      he: "https://bizuply.com/he/products/ai-visibility-scanner",
      es: "https://bizuply.com/es/products/ai-visibility-scanner",
      "pt-BR": "https://bizuply.com/pt-br/products/ai-visibility-scanner",
      ar: "https://bizuply.com/ar/products/ai-visibility-scanner",
    };
    for (const locale of Object.keys(urls)) {
      const copy = AI_VISIBILITY_COPY[locale];
      expect(Object.keys(copy).sort()).toEqual(englishKeys);
      expect(copy.areas).toHaveLength(copy.areas.length && AI_VISIBILITY_COPY.en.areas.length);
      expect(copy.steps).toHaveLength(AI_VISIBILITY_COPY.en.steps.length);
      expect(copy.planItems).toHaveLength(AI_VISIBILITY_COPY.en.planItems.length);
      expect(copy.faq).toHaveLength(AI_VISIBILITY_COPY.en.faq.length);
      for (const value of Object.values(copy)) {
        if (typeof value === "string") expect(value.trim().length).toBeGreaterThan(1);
      }
      const head = buildMarketingDocumentHead(urls[locale].replace("https://bizuply.com", "") || "/") || "";
      const body = buildMarketingPrerender(urls[locale].replace("https://bizuply.com", "") || "/");
      expect(head).toContain('content="index, follow"');
      expect(head).not.toContain("noindex");
      expect(head).toContain(`rel="canonical" href="${urls[locale]}"`);
      expect(head).toContain('hreflang="es" href="https://bizuply.com/es/products/ai-visibility-scanner"');
      expect(head).toContain('hreflang="pt-BR" href="https://bizuply.com/pt-br/products/ai-visibility-scanner"');
      expect(head).toContain('hreflang="ar" href="https://bizuply.com/ar/products/ai-visibility-scanner"');
      expect(head).toContain('"@type":"FAQPage"');
      expect(head).toContain('"@type":"SoftwareApplication"');
      expect(body?.inner).toContain(copy.hero);
      expect(body?.inner).toContain(copy.scan);
      expect(body?.inner).toContain(copy.faq[0][0]);
      expect(body?.inner).toContain(copy.planItems[0][0]);
      expect(buildMarketingSitemapXml()).toContain(`<loc>${urls[locale]}</loc>`);
    }
    const spanish = buildMarketingPrerender("/es/products/ai-visibility-scanner");
    expect(spanish?.dir).toBe("ltr");
    expect(spanish?.inner).not.toContain(AI_VISIBILITY_COPY.en.hero);
    expect(spanish?.inner).not.toContain(AI_VISIBILITY_COPY.he.hero);
    const arabic = buildMarketingPrerender("/ar/products/ai-visibility-scanner");
    expect(arabic?.dir).toBe("rtl");
    expect(arabic?.lang).toBe("ar");
    expect(arabic?.inner).toContain("كيف يعمل");
    const englishHead = buildMarketingDocumentHead("/products/ai-visibility-scanner") || "";
    expect(englishHead).toContain("Scan any public website for SEO, GEO and AEO readiness.");
  });

  it("publishes the remaining public pages in every language without indexing search results", () => {
    const sitemap = buildMarketingSitemapXml();
    for (const path of ["/security-scanner", "/partners", "/search"]) {
      for (const prefix of ["", "/he", "/es", "/pt-br", "/ar"]) {
        expect(sitemap).toContain(`<loc>https://bizuply.com${prefix}${path}</loc>`);
        const head = buildMarketingDocumentHead(`${prefix}${path}`) || "";
        expect(head, prefix + path).toContain('content="index, follow"');
        expect(head, prefix + path).toContain('hreflang="ar"');
        expect(buildMarketingPrerender(`${prefix}${path}`)?.inner || "").toContain("<h1>");
      }
    }
    expect(buildMarketingPrerender("/es/security-scanner")?.inner).toContain("¿Qué tan seguro está su sitio, de verdad?");
    expect(buildMarketingPrerender("/ar/security-scanner")?.dir).toBe("rtl");
    expect(buildMarketingPrerender("/pt-br/partners")?.inner).toContain("299 dólares por mês");
    expect(buildMarketingPrerender("/es/partners")?.inner).toContain("partner_international");
    expect(buildMarketingDocumentHead("/he/search") || "").toContain("מציאת עסק");
    expect(buildMarketingPrerender("/search")?.inner).toContain("Find a business");
    expect(sitemap).not.toContain("?name=");
    expect(marketingPublicRedirect("/whatsapp-api")).toBe("https://whatsapp.bizuply.com/");
    expect(marketingPublicRedirect("/es/whatsapp-api")).toBe("");
    const spanishWhatsapp = buildMarketingPrerender("/es/whatsapp-api")?.inner || "";
    expect(spanishWhatsapp).toContain("29 dólares");
    expect(spanishWhatsapp).toContain("No hay prueba gratuita");
  });
});
