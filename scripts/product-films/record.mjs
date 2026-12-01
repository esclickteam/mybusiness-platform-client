/**
 * Records the current BizUply UI against the local demo API.
 * No production calls. Demo people only. No audio.
 */
import { chromium } from "playwright";
import { mkdir, rename, rm } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import { COPY } from "./demo-copy.mjs";

const OUT = path.resolve("public/demo-media/films");
const LOCALES = ["en", "he", "es", "pt-BR", "ar"];
const VIEWS = [
  { id: "desktop", width: 1440, height: 900 },
  { id: "tablet", width: 1024, height: 768 },
  { id: "mobile", width: 390, height: 844 },
];

const token = (() => {
  const b = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;
  return `${b({ alg: "none", typ: "JWT" })}.${b({ sub: "user-demo", role: "business", businessId: "biz-northwind", exp })}.demo`;
})();

function userFor(locale) {
  return {
    _id: "user-demo",
    userId: "user-demo",
    name: COPY[locale].owner,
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
    language: locale,
    automationsAccessible: true,
  };
}

const CURSOR = `(() => {
  if (document.getElementById("film-cursor")) return;
  const cursor = document.createElement("div");
  cursor.id = "film-cursor";
  cursor.style.cssText = "position:fixed;z-index:2147483647;width:18px;height:18px;margin-left:-3px;margin-top:-3px;border-radius:50%;pointer-events:none;background:#fff;border:2px solid #111827;box-shadow:0 1px 4px rgba(0,0,0,.35)";
  const ring = document.createElement("div");
  ring.id = "film-ring";
  ring.style.cssText = "position:fixed;z-index:2147483646;width:28px;height:28px;margin-left:-14px;margin-top:-14px;border-radius:50%;border:2px solid rgba(37,65,245,.65);pointer-events:none;opacity:0";
  document.documentElement.append(cursor, ring);
  const place = (node, x, y) => { node.style.left = x + "px"; node.style.top = y + "px"; };
  place(cursor, -40, -40);
  window.addEventListener("mousemove", (event) => place(cursor, event.clientX, event.clientY), true);
  window.addEventListener("mousedown", (event) => {
    place(ring, event.clientX, event.clientY);
    ring.animate(
      [{ opacity: 0.9, transform: "scale(.35)" }, { opacity: 0, transform: "scale(1.7)" }],
      { duration: 420, easing: "ease-out" }
    );
  }, true);
})();`;

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    child.stderr.on("data", (chunk) => {
      err += chunk.toString();
    });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} ${code} ${err.slice(-400)}`))));
  });
}

async function settle(page, ms = 700) {
  await page.waitForTimeout(ms);
}

async function clickText(page, text) {
  const target = page.getByText(text, { exact: false }).first();
  await target.waitFor({ state: "visible", timeout: 8000 });
  const box = await target.boundingBox();
  if (!box) return false;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 });
  await page.waitForTimeout(180);
  await page.mouse.down();
  await page.waitForTimeout(70);
  await page.mouse.up();
  await target.click({ force: true }).catch(() => {});
  return true;
}

const FLOWS = [
  {
    id: "dashboard",
    path: "/business/biz-northwind/dashboard/dashboard",
    async run(page) {
      await page.getByText("Northwind Studio").first().waitFor({ state: "attached", timeout: 15000 });
      await settle(page, 900);
      await page.getByRole("button", { name: /Month|חודש|Mes|Mês|شهر/ }).first().click({ timeout: 1500 }).catch(() => {});
      await settle(page, 700);
      await page.mouse.wheel(0, 420);
      await settle(page, 900);
    },
  },
  {
    id: "crm",
    path: "/business/biz-northwind/dashboard/crm/leads",
    async run(page) {
      await page.getByText(page.demo.noa).first().waitFor({ timeout: 15000 });
      await settle(page, 700);
      await clickText(page, page.demo.noa);
      const status = page.locator(".crm-status-select");
      if (await status.count()) {
        await status.scrollIntoViewIfNeeded().catch(() => {});
        const box = await status.boundingBox();
        if (box) await page.mouse.move(box.x + Math.min(40, box.width / 2), box.y + box.height / 2, { steps: 16 });
        await status.selectOption("contacted").catch(() => {});
        await settle(page, 700);
      }
      const tabs = page.locator(".crm-file-tabs button");
      if (await tabs.count()) {
        await tabs.last().click();
        await settle(page, 700);
        await tabs.nth(4).click();
      }
      const area = page.locator("textarea").first();
      if (await area.count()) {
        await area.click();
        await area.fill(page.demo.note);
        await settle(page, 500);
        const save = page.getByRole("button", { name: /save|שמור|guardar|salvar|حفظ/i }).last();
        if (await save.count()) await save.click();
      }
      await settle(page, 900);
    },
  },
  {
    id: "clients",
    path: "/business/biz-northwind/dashboard/crm/clients",
    async run(page) {
      await page.getByText(page.demo.noa).first().waitFor({ timeout: 15000 });
      await settle(page, 500);
      await clickText(page, page.demo.noa);
      await settle(page, 1200);
    },
  },
  {
    id: "whatsapp",
    path: "/business/biz-northwind/dashboard/whatsapp/inbox",
    async run(page) {
      await page.getByText(page.demo.noa).first().waitFor({ timeout: 15000 });
      await settle(page, 500);
      await clickText(page, page.demo.daniel);
      await settle(page, 700);
      await clickText(page, page.demo.noa);
      await settle(page, 400);
      const typed = page.getByRole("textbox");
      const placeholder = page.getByPlaceholder(/reply|respuesta|resposta|תשובה|رد/i);
      const box = (await typed.count()) ? typed.last() : placeholder.first();
      if (await box.count()) {
        const bounds = await box.boundingBox();
        if (bounds) await page.mouse.move(bounds.x + 24, bounds.y + bounds.height / 2, { steps: 16 });
        await box.click();
        await box.fill(page.demo.reply);
        await settle(page, 400);
      }
      const reply = page.getByRole("button", { name: /reply|respuesta|resposta|responder|תשובה|שלח|enviar|رد/i }).last();
      if (await reply.count()) {
        const bounds = await reply.boundingBox();
        if (bounds) {
          await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2, { steps: 12 });
          await page.mouse.down();
          await page.waitForTimeout(60);
          await page.mouse.up();
        }
        await reply.click().catch(() => {});
      }
      await settle(page, 1200);
    },
  },
  {
    id: "campaigns",
    path: "/business/biz-northwind/dashboard/meta-campaigns/campaigns",
    async run(page) {
      await page.getByText(/Campaigns|קמפיינים|Campañas|Campanhas|حملات/).first().waitFor({ timeout: 15000 });
      await settle(page, 800);
      await page.mouse.wheel(0, 520);
      await settle(page, 500);
      await clickText(page, page.demo.campaignSpring).catch(() => {});
      await settle(page, 900);
      await clickText(page, "Ad sets").catch(() => {});
      await settle(page, 700);
    },
  },
  {
    id: "automations",
    path: "/business/biz-northwind/dashboard/automations",
    async run(page) {
      await page.getByText(page.demo.autoName).first().waitFor({ state: "attached", timeout: 15000 });
      await settle(page, 500);
      await clickText(page, page.demo.autoName);
      await settle(page, 1400);
    },
  },
  {
    id: "appointments",
    path: "/business/biz-northwind/dashboard/crm/appointments",
    async run(page) {
      await page.getByText(/Appointments Calendar|יומן|Calendario|Calendário|جدول|التقويم/i).first().waitFor({ timeout: 15000 });
      await settle(page, 700);
      await page.getByRole("button", { name: /Month|חודש|Mes|Mês|شهر/ }).first().click().catch(() => {});
      await settle(page, 600);
      await clickText(page, page.demo.firstName).catch(() => {});
      await settle(page, 1000);
    },
  },
  {
    id: "services",
    path: "/business/biz-northwind/dashboard/crm/services",
    async run(page) {
      await page.getByText(page.demo.serviceA).first().waitFor({ timeout: 15000 });
      await settle(page, 500);
      await clickText(page, page.demo.serviceA);
      await settle(page, 1000);
    },
  },
  {
    id: "advisor",
    path: "/business/biz-northwind/dashboard/BizUply",
    async run(page) {
      await page.getByText("Northwind Studio").first().waitFor({ timeout: 15000 });
      await settle(page, 800);
      const box = page.locator("textarea, input[type='text']").first();
      if (await box.count()) {
        await box.click();
        await box.fill(page.demo.ask);
        await settle(page, 600);
      }
      await page.mouse.wheel(0, 280);
      await settle(page, 700);
    },
  },
  {
    id: "websites",
    path: "/business/biz-northwind/dashboard/website/templates",
    async run(page) {
      await page.locator(".tpl-picker").waitFor({ timeout: 20000 });
      await page.addStyleTag({ content: ".tpl-picker iframe{display:none !important}" });
      await page.getByText("IDO", { exact: true }).first().waitFor({ timeout: 20000 });
      await settle(page, 700);
      const sort = page.locator(".tpl-picker button").filter({ hasText: /.+/ }).last();
      if (await sort.count()) await sort.click().catch(() => {});
      await settle(page, 500);
      await page.mouse.wheel(0, 240);
      await settle(page, 800);
    },
  },
  {
    id: "reports",
    path: "/business/biz-northwind/dashboard/crm/reports",
    async run(page) {
      await page.getByText(/TOTAL LEADS|לידים|LEADS|clientes potenciales|leads/i).first().waitFor({ timeout: 15000 }).catch(() => {});
      await settle(page, 700);
      await page.mouse.wheel(0, 460);
      await settle(page, 900);
    },
  },
];

function probe(args) {
  return new Promise((resolve, reject) => {
    const child = spawn("ffprobe", args, { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (chunk) => { out += chunk.toString(); });
    child.on("exit", (code) => (code === 0 ? resolve(out.trim()) : reject(new Error(out))));
  });
}

function frameStats(file, ss) {
  const width = 120;
  const height = 68;
  return new Promise((resolve) => {
    const child = spawn("ffmpeg", [
      "-v", "error", "-ss", String(ss), "-i", file,
      "-frames:v", "1", "-vf", `scale=${width}:${height}`,
      "-f", "rawvideo", "-pix_fmt", "rgb24", "-",
    ], { stdio: ["ignore", "pipe", "ignore"] });
    const chunks = [];
    child.stdout.on("data", (chunk) => chunks.push(chunk));
    child.on("close", () => {
      const data = Buffer.concat(chunks);
      if (data.length < width * height * 3) return resolve(null);
      const xs = [];
      const ys = [];
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const index = (y * width + x) * 3;
          if (Math.min(data[index], data[index + 1], data[index + 2]) < 180) {
            xs.push(x);
            ys.push(y);
          }
        }
      }
      if (!xs.length) return resolve({ kind: "blank" });
      const boxW = (Math.max(...xs) - Math.min(...xs)) / width;
      const boxH = (Math.max(...ys) - Math.min(...ys)) / height;
      const centerX = xs.reduce((sum, value) => sum + value, 0) / xs.length / width;
      const centerY = ys.reduce((sum, value) => sum + value, 0) / ys.length / height;
      const logo = boxW < 0.62 && boxH < 0.5 && centerX > 0.3 && centerX < 0.7 && centerY > 0.3 && centerY < 0.7;
      const dark = data.reduce((sum, value, index) => sum + (index % 3 === 0 && value < 40 ? 1 : 0), 0) / (width * height);
      resolve({ kind: logo ? "logo" : dark > 0.55 ? "dark" : "ui", boxW, boxH });
    });
  });
}

function isSplash(stats) {
  return !stats || stats.kind !== "ui";
}

async function trimToInterface(mp4) {
  const duration = Number(await probe([
    "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", mp4,
  ]));
  let start = 0;
  let streak = 0;
  for (let time = 0; time < Math.min(duration - 0.4, 14); time += 0.25) {
    if (isSplash(await frameStats(mp4, time))) {
      streak = 0;
      continue;
    }
    streak += 1;
    if (streak === 2) {
      start = Math.max(0, time - 0.25);
      break;
    }
  }
  let end = duration;
  for (let time = duration - 0.15; time > start + 1.2; time -= 0.4) {
    const stats = await frameStats(mp4, time);
    if (stats && (stats.kind === "dark" || stats.kind === "blank" || stats.kind === "logo")) end = time;
    else break;
  }
  if (start < 0.15 && end > duration - 0.25) return;
  const trimmed = `${mp4}.trim.mp4`;
  await run("ffmpeg", [
    "-y", "-loglevel", "error",
    "-ss", start.toFixed(2), "-to", Math.max(start + 1, end - 0.05).toFixed(2),
    "-i", mp4,
    "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "28", "-preset", "veryfast",
    "-movflags", "+faststart",
    trimmed,
  ]);
  await rename(trimmed, mp4);
}

async function encode(webm, mp4, poster) {
  await run("ffmpeg", [
    "-y", "-i", webm,
    "-loglevel", "error",
    "-an",
    "-c:v", "libx264",
    "-pix_fmt", "yuv420p",
    "-crf", "28",
    "-preset", "veryfast",
    "-movflags", "+faststart",
    mp4,
  ]);
  await trimToInterface(mp4);
  await run("ffmpeg", ["-y", "-loglevel", "error", "-ss", "0.35", "-i", mp4, "-frames:v", "1", "-update", "1", "-q:v", "3", poster]);
  await rm(webm, { force: true });
}

const ORIGIN = process.env.FILM_ORIGIN || "http://127.0.0.1:3000";
const browser = await chromium.launch({ headless: true });
const only = (process.env.FILM_ONLY || "").split(",").map((item) => item.trim()).filter(Boolean);
const jobs = [];
for (const locale of LOCALES) {
  for (const view of VIEWS) {
    for (const flow of FLOWS) {
      const key = `${locale}/${view.id}/${flow.id}`;
      const wanted = !only.length || only.some((item) => item === key || item === flow.id || item === `${locale}/${flow.id}`);
      if (wanted) jobs.push({ locale, view, flow });
    }
  }
}
let nextJob = 0;
async function worker() {
  while (nextJob < jobs.length) {
    const { locale, view, flow } = jobs[nextJob];
    nextJob += 1;
      const dir = path.join(OUT, locale, view.id);
      await mkdir(dir, { recursive: true });
      const webm = path.join(dir, `${flow.id}.webm`);
      const mp4 = path.join(dir, `${flow.id}.mp4`);
      const poster = path.join(dir, `${flow.id}.jpg`);
      const context = await browser.newContext({
        viewport: { width: view.width, height: view.height },
        deviceScaleFactor: view.id === "desktop" ? 1 : 2,
        recordVideo: { dir: "/tmp/film-raw", size: { width: view.width, height: view.height } },
        locale: locale === "pt-BR" ? "pt-BR" : locale,
        extraHTTPHeaders: { "x-demo-locale": locale },
      });
      await context.addInitScript(({ token, user, locale, cursor }) => {
        localStorage.setItem("token", token);
        localStorage.setItem("businessDetails", JSON.stringify(user));
        localStorage.setItem("bizuply_lang_preference", locale);
        localStorage.setItem("i18nextLng", locale);
        localStorage.setItem("bizuply_remember_me", "1");
        document.cookie = "bizuply_session=1; Path=/";
        document.cookie = "bizuply_tracking=essential; Path=/";
        const hideLoader = () => {
          const style = document.getElementById("film-hide-loader") || document.createElement("style");
          style.id = "film-hide-loader";
          style.textContent = ".bizuply-loader,.bizuply-loader-screen{display:none!important;visibility:hidden!important}";
          (document.head || document.documentElement).appendChild(style);
          document.querySelectorAll(".bizuply-loader,.bizuply-loader-screen").forEach((node) => node.remove());
        };
        hideLoader();
        new MutationObserver(hideLoader).observe(document.documentElement, { childList: true, subtree: true });
        eval(cursor);
      }, { token, user: userFor(locale), locale, cursor: CURSOR });
      const page = await context.newPage();
      page.demo = COPY[locale];
      const started = Date.now();
      try {
        await page.goto(`${ORIGIN}${flow.path}`, { waitUntil: "domcontentloaded", timeout: 45000 });
        await page.evaluate(CURSOR);
        await flow.run(page);
      } catch (error) {
        console.error("FLOW", locale, view.id, flow.id, error.message);
        await page.waitForTimeout(600);
      }
      const video = page.video();
      await context.close();
      const raw = await video.path();
      await encode(raw, mp4, poster);
      console.log("OK", locale, view.id, flow.id, `${((Date.now() - started) / 1000).toFixed(1)}s`);
  }
}
await Promise.all([worker(), worker()]);
await browser.close();
