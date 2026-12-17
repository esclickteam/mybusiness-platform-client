/**
 * Capture current-UI help screenshots against the local fictional demo API.
 * No production customer data.
 */
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { readFileSync } from "node:fs";
import sharp from "sharp";

const ORIGIN = process.env.HELP_SHOT_ORIGIN || "http://127.0.0.1:3000";
const LOCALES = ["he", "en", "es", "pt-BR", "ar"];
const OUT = path.resolve("public/help-guides");
const BIZ = "biz-northwind";

const token = (() => {
  const b = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;
  return `${b({ alg: "none", typ: "JWT" })}.${b({ sub: "user-demo", role: "business", businessId: BIZ, exp })}.demo`;
})();

const user = {
  _id: "user-demo",
  userId: "user-demo",
  name: "Demo Owner",
  email: "demo@northwind.example",
  role: "business",
  businessId: BIZ,
  businessName: "Northwind Studio",
  hasAccess: true,
  paymentStatus: "active",
  subscriptionPlan: "business",
  status: "active",
  automationsAccessible: true,
  isShowcaseDemo: true,
  enabledModules: ["dashboard", "crm", "automations", "whatsapp", "meta-campaigns", "website", "billing"],
  features: { whatsapp: true, appointments: true, campaigns: true, website: true },
};

function readLocale(locale) {
  const file = locale === "pt-BR" ? "pt-BR.json" : `${locale}.json`;
  return JSON.parse(readFileSync(path.resolve("src/i18n/locales", file), "utf8"));
}
const dictionaries = Object.fromEntries(LOCALES.map((locale) => [locale, readLocale(locale)]));
function label(locale, key) {
  const value = key.split(".").reduce((node, part) => (node == null ? undefined : node[part]), dictionaries[locale]);
  if (typeof value !== "string" || !value.trim()) throw new Error(`missing ${locale} ${key}`);
  return value;
}

const base = `/business/${BIZ}/dashboard`;
const shots = [
  ["crm/overview", `${base}/crm/leads`, "crm.leads.importLeads", "", ".crm-leads-table"],
  ["crm/new-lead", `${base}/crm/leads`, "crm.leads.importLeads"],
  ["crm/edit-lead", `${base}/crm/leads`, "crm.leads.listView", "click", ".crm-lead-name"],
  ["crm/search-filter", `${base}/crm/leads`, "crm.common.filter", "click", ".crm-filter-panel"],
  ["crm/pipeline", `${base}/crm/leads`, "crm.leads.listView", "", ".crm-leads-table"],
  ["crm/kanban", `${base}/crm/leads`, "crm.leads.boardView", "click", ".crm-kanban-card"],
  ["crm/clients-meetings", `${base}/crm/clients`, "crm.common.filter", "", "a[href$='/crm/clients']"],
  ["crm/sources", `${base}/crm/leads`, "crm.leads.filters.metaOnly", "", ".crm-source"],
  ["crm/reports", `${base}/crm/reports`, "crm.common.filter", "", "a[href$='/crm/reports']"],
  ["crm/troubleshooting", `${base}/crm/leads`, "crm.workspace.searchPlaceholder", "", ".crm-search input"],
  ["automations/overview", `${base}/automations`, "automations.home.new"],
  ["automations/from-scratch", `${base}/automations`, "automations.home.new"],
  ["automations/templates", `${base}/automations/templates`, "automations.home.templates"],
  ["automations/triggers", `${base}/automations/auto-1`, "automations.home.title"],
  ["automations/crm", `${base}/automations/auto-1`, "automations.home.title"],
  ["automations/whatsapp", `${base}/automations/auto-1`, "automations.home.title"],
  ["automations/publish", `${base}/automations/auto-1`, "automations.home.title"],
  ["automations/manage", `${base}/automations`, "automations.home.filterPaused"],
  ["automations/examples", `${base}/automations`, "automations.home.filterActive"],
  ["automations/troubleshooting", `${base}/automations`, "automations.home.filterFailed"],
  ["whatsapp/overview", `${base}/whatsapp/overview`, "whatsapp.hub.connectionStatus"],
  ["whatsapp/connect", `${base}/whatsapp/connection`, "whatsapp.hub.connectCta"],
  ["whatsapp/requirements", `${base}/whatsapp/connection`, "whatsapp.hub.registrationNeeded"],
  ["whatsapp/templates", `${base}/whatsapp/templates`, "whatsapp.templates.create"],
  ["whatsapp/approval", `${base}/whatsapp/templates`, "whatsapp.templates.pendingAutoHint"],
  ["whatsapp/messages", `${base}/whatsapp/messages/compose`, "whatsapp.compose.selectTemplate"],
  ["whatsapp/inbox", `${base}/whatsapp/inbox`, "whatsapp.nav.inbox"],
  ["whatsapp/statuses", `${base}/whatsapp/messages/history`, "whatsapp.history.messagesSubtitle"],
  ["whatsapp/window", `${base}/whatsapp/inbox`, "whatsapp.hub.sendLimit24"],
  ["whatsapp/limits", `${base}/whatsapp/billing`, "whatsapp.hub.sendLimit24"],
  ["whatsapp/troubleshooting", `${base}/whatsapp/connection`, "whatsapp.hub.manageConnection"],
  ["meta/connect-account", `${base}/meta-campaigns/settings`, "metaCampaigns.adsManager.createNewCampaign"],
  ["meta/page-instagram", `${base}/meta-campaigns/overview`, "metaCampaigns.adsManager.createNewCampaign"],
  ["meta/first-campaign", `${base}/meta-campaigns/create`, "metaCampaigns.adsManager.createNewCampaign"],
  ["meta/objectives", `${base}/meta-campaigns/create`, "metaCampaigns.adsManager.chooseObjective"],
  ["meta/audience", `${base}/meta-campaigns/campaigns`, "metaCampaigns.adsManager.createNewCampaign"],
  ["meta/budget", `${base}/meta-campaigns/campaigns`, "metaCampaigns.adsManager.newAdSetOrAd"],
  ["meta/creative", `${base}/meta-campaigns/campaigns`, "metaCampaigns.adsManager.createNewCampaign"],
  ["meta/lead-forms", `${base}/meta-campaigns/campaigns`, "metaCampaigns.adsManager.newAdSetOrAd"],
  ["meta/whatsapp", `${base}/meta-campaigns/create`, "metaCampaigns.adsManager.chooseObjective"],
  ["meta/crm-leads", `${base}/crm/leads`, "crm.leads.filters.metaOnly", "click", ".crm-filter-panel"],
  ["meta/metrics", `${base}/meta-campaigns/overview`, "metaCampaigns.adsManager.createNewCampaign"],
  ["meta/manage", `${base}/meta-campaigns/campaigns`, "metaCampaigns.adsManager.createNewCampaign"],
  ["meta/troubleshooting", `${base}/meta-campaigns/settings`, "metaCampaigns.adsManager.createNewCampaign"],
  ["websites/new-site", `${base}/website`, "mySites.newSite"],
  ["websites/ai", `${base}/website/create/ai`, "mySites.title"],
  ["websites/template", `${base}/website/templates`, "mySites.newSite"],
  ["websites/editor", `${base}/website/sites/site-1/edit`, "mySites.openInEditor"],
  ["websites/pages", `${base}/website/sites/site-1/edit`, "mySites.openInEditor"],
  ["websites/brand", `${base}/website/sites/site-1/edit`, "mySites.openInEditor"],
  ["websites/mobile", `${base}/website/sites/site-1/edit`, "mySites.openInEditor"],
  ["websites/domain", `${base}/website/sites/site-1/manage`, "mySites.card.manage"],
  ["websites/publish", `${base}/website`, "mySites.newSite"],
  ["websites/seo", `${base}/website/sites/site-1/edit`, "mySites.openInEditor"],
  ["websites/forms", `${base}/website/sites/site-1/edit`, "mySites.openInEditor"],
  ["websites/troubleshooting", `${base}/website`, "mySites.emptyTitle"],
];

const FORBIDDEN = /שיתופי פעולה|מועדון עסקים גלובלי|היועץ העסקי|עריכת עמוד עסקי|צפייה בפרופיל הציבורי|Global Business Club|Business Advisor|Edit Business Page|View Public Profile/;

function pad(box, width, height) {
  const padX = 6;
  const padY = 4;
  const x = Math.max(0, box.x - padX);
  const y = Math.max(0, box.y - padY);
  const w = Math.min(width - x, box.width + padX * 2);
  const h = Math.min(height - y, box.height + padY * 2);
  const pct = (value, total) => `${((value / total) * 100).toFixed(2)}%`;
  return { top: pct(y, height), left: pct(x, width), width: pct(w, width), height: pct(h, height) };
}

async function findTarget(page, locale, key) {
  const text = label(locale, key);
  const named = page.getByRole("button", { name: text }).first();
  if (await named.count()) return named;
  const aria = page.locator(`[aria-label="${text.replace(/"/g, "")}"]`).first();
  if (await aria.count()) return aria;
  const placeholder = page.locator(`[placeholder="${text.replace(/"/g, "")}"]`).first();
  if (await placeholder.count()) return placeholder;
  const plain = page.getByText(text, { exact: true }).first();
  if (await plain.count()) return plain;
  return null;
}

const browser = await chromium.launch({ headless: true });
const figures = {};
const failures = [];

const only = process.env.HELP_SHOT_ONLY || "";
for (const locale of LOCALES) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: locale === "pt-BR" ? "pt-BR" : locale,
    extraHTTPHeaders: { "x-demo-locale": locale },
  });
  await context.addInitScript(({ token, user, locale }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("businessDetails", JSON.stringify({ ...user, language: locale }));
    localStorage.setItem("bizuply_lang_preference", locale);
    localStorage.setItem("i18nextLng", locale);
    localStorage.setItem("bizuply_remember_me", "1");
    localStorage.setItem("bizuply_tracking", "essential");
    document.cookie = "bizuply_session=1; Path=/";
    document.cookie = "bizuply_tracking=essential; Path=/";
  }, { token, user, locale });
  const page = await context.newPage();
  for (const [id, route, key, action, selector] of shots) {
    const [category, guide] = id.split("/");
    if (only && !`${locale}/${id}`.startsWith(only) && id !== only && locale !== only) continue;
    try {
      await page.goto(`${ORIGIN}${route}`, { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForTimeout(1200);
      const nav = page.locator("nav").first();
      const navText = (await nav.innerText().catch(() => "")) || "";
      if (FORBIDDEN.test(navText)) throw new Error(`retired nav visible: ${navText.slice(0, 180)}`);
      let target = await findTarget(page, locale, key);
      if (target && action === "click") {
        await target.click({ timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(500);
      }
      if (selector) {
        const located = page.locator(selector).first();
        if (await located.count()) target = located;
      } else if (action === "click") {
        target = await findTarget(page, locale, key);
      }
      const viewport = page.viewportSize();
      let mark = { top: "8%", left: "8%", width: "18%", height: "6%" };
      if (target) {
        const box = await target.boundingBox();
        if (box && viewport) mark = pad(box, viewport.width, viewport.height);
      } else {
        failures.push(`${locale} ${id} missing ${key}`);
      }
      const png = await page.screenshot({ type: "png" });
      const dir = path.join(OUT, locale, category);
      await mkdir(dir, { recursive: true });
      const file = path.join(dir, `${guide}.webp`);
      await sharp(png).webp({ quality: 62 }).toFile(file);
      figures[id] = figures[id] || {};
      figures[id][locale] = { src: `/help-guides/${locale}/${category}/${guide}.webp`, mark };
      console.log("OK", locale, id, target ? "marked" : "unmarked");
    } catch (error) {
      failures.push(`${locale} ${id} ${error.message}`);
      console.error("FAIL", locale, id, error.message);
    }
  }
  await context.close();
}

await browser.close();
const body = `import type { HelpLocale } from "./types";

export type HelpShot = {
  src: string;
  mark: { top: string; left: string; width: string; height: string };
};

export const HELP_SHOTS: Record<string, Partial<Record<HelpLocale, HelpShot>>> = ${JSON.stringify(figures, null, 2)};

export function helpShot(locale: HelpLocale, categoryId: string, guideId: string): HelpShot | null {
  return HELP_SHOTS[\`\${categoryId}/\${guideId}\`]?.[locale] || null;
}
`;
await writeFile(path.resolve("src/pages/help/library/figures.ts"), body);
console.log("figures", Object.keys(figures).length, "failures", failures.length);
if (failures.length) {
  console.log(failures.slice(0, 40).join("\n"));
}
