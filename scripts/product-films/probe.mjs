import { chromium } from "playwright";

const token = (() => {
  const b = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;
  return `${b({ alg: "none", typ: "JWT" })}.${b({ sub: "user-demo", role: "business", businessId: "biz-northwind", exp })}.demo`;
})();

const user = {
  _id: "user-demo",
  userId: "user-demo",
  name: "Demo Owner",
  email: "demo@northwind.example",
  role: "business",
  businessId: "biz-northwind",
  businessName: "Northwind Studio",
  hasAccess: true,
  paymentStatus: "active",
  subscriptionPlan: "business",
  subscriptionStart: "2026-01-01T00:00:00.000Z",
  subscriptionEnd: "2027-01-01T00:00:00.000Z",
  status: "active",
  language: "en",
  automationsAccessible: true,
};

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.addInitScript(({ token, user }) => {
  localStorage.setItem("token", token);
  localStorage.setItem("businessDetails", JSON.stringify(user));
  localStorage.setItem("bizuply_lang_preference", "en");
  localStorage.setItem("i18nextLng", "en");
  localStorage.setItem("bizuply_remember_me", "1");
  document.cookie = "bizuply_session=1; Path=/";
  document.cookie = "bizuply_tracking=essential; Path=/";
}, { token, user });
page.on("console", () => {});
const routes = [
  ["wa", "/business/biz-northwind/dashboard/whatsapp/inbox"],
  ["ads", "/business/biz-northwind/dashboard/meta-campaigns/campaigns"],
  ["svc", "/business/biz-northwind/dashboard/crm/services"],
  ["cal", "/business/biz-northwind/dashboard/crm/appointments"],
  ["reports", "/business/biz-northwind/dashboard/crm/reports"],
  ["clients", "/business/biz-northwind/dashboard/crm/clients"],
];
for (const [name, path] of routes) {
  await page.goto(`http://127.0.0.1:3000${path}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(2500);
  console.log("\n==", name, page.url());
  const text = await page.locator("body").innerText();
  console.log(text.replace(/\n+/g, " | ").slice(0, 500));
  await page.screenshot({ path: `/tmp/probe-${name}.png` });
}
await browser.close();
