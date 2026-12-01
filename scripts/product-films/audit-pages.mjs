/**
 * Checks public pages for leftover product screenshots and video behavior.
 */
import { chromium } from "playwright";

const PAGES = [
  "/",
  "/he",
  "/es",
  "/pt-br",
  "/ar",
  "/features",
  "/how-it-works",
  "/platform",
  "/about",
  "/crm",
  "/appointments",
  "/automations",
  "/meta-campaigns",
  "/website-builder",
  "/whatsapp-api",
  "/guides",
  "/guides/what-is-a-crm",
  "/resources",
  "/solutions",
];

const OLD = [
  "/demo-media/home/screens/",
  "/demo-media/crm/",
  "/demo-media/whatsapp/",
  "/demo-media/automations/",
  "/demo-media/campaigns/",
  "/demo-media/appointments/",
  "/demo-media/websites/",
  "/images/about/shot-",
  "/crm-page/",
  ".vtt",
];

const browser = await chromium.launch({ headless: true });
let failed = 0;

for (const path of PAGES) {
  const locale = path.startsWith("/he") ? "he" : path.startsWith("/es") ? "es" : path.startsWith("/pt-br") ? "pt-BR" : path.startsWith("/ar") ? "ar" : "en";
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale });
  await context.addInitScript((language) => {
    localStorage.setItem("bizuply_lang_preference", language);
    localStorage.setItem("i18nextLng", language);
    localStorage.setItem("bizuply_tracking", "essential");
  }, locale);
  const page = await context.newPage();
  try {
    await page.goto(`http://127.0.0.1:3000${path}`, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(1600);
  } catch (error) {
    console.log(JSON.stringify({ path, error: String(error).split("\n")[0] }));
    await context.close();
    continue;
  }
  const report = await page.evaluate((oldNeedles) => {
    const sources = [
      ...[...document.querySelectorAll("img")].map((node) => node.currentSrc || node.src),
      ...[...document.querySelectorAll("source")].map((node) => node.src),
      ...[...document.querySelectorAll("video")].map((node) => node.currentSrc || node.poster || ""),
    ];
    const old = sources.filter((src) => oldNeedles.some((needle) => src.includes(needle)));
    const videos = [...document.querySelectorAll("video")].map((video) => ({
      src: video.currentSrc || video.querySelector("source")?.getAttribute("src") || "",
      poster: video.poster || "",
      muted: video.muted,
      loop: video.loop,
      tracks: video.querySelectorAll("track").length,
      controls: video.controls,
    }));
    return { old, videos: videos.slice(0, 8), videoCount: videos.length };
  }, OLD);
  const film = page.locator("video").first();
  let played = "no-video";
  if (await film.count()) {
    await film.scrollIntoViewIfNeeded().catch(() => {});
    await page.waitForTimeout(800);
    played = await film.evaluate((video) => (video.paused ? "paused" : "playing"));
  }
  const problem = report.old.length || report.videos.some((video) => !video.muted || video.tracks || video.controls);
  if (problem) failed += 1;
  console.log(JSON.stringify({
    path,
    url: page.url(),
    old: report.old,
    videoCount: report.videoCount,
    played,
    sample: report.videos[0] || null,
  }));
  await context.close();
}

const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
const mobilePage = await mobileContext.newPage();
await mobilePage.goto("http://127.0.0.1:3000/", { waitUntil: "domcontentloaded" });
await mobilePage.waitForTimeout(1000);
const mobile = await mobilePage.evaluate(() => {
  const source = document.querySelector("video source, video");
  return source ? (source.getAttribute("src") || source.poster || "") : "";
});
console.log(JSON.stringify({ path: "/ mobile", video: mobile }));
await browser.close();
if (failed) process.exitCode = 1;
