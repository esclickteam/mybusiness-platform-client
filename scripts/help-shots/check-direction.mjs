import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const ORIGIN = process.env.HELP_SHOT_ORIGIN || "http://127.0.0.1:3000";
const LOCALES = [
  ["he", "rtl"],
  ["ar", "rtl"],
  ["en", "ltr"],
  ["es", "ltr"],
  ["pt-BR", "ltr"],
];
const WIDTHS = [1440, 820, 390];
const browser = await chromium.launch({ headless: true });
const failures = [];
await mkdir("/opt/cursor/artifacts", { recursive: true });

for (const [locale, dir] of LOCALES) {
  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: width < 500 ? 844 : 900 } });
    await page.goto(`${ORIGIN}/dev/help-knowledge/meta/objectives?lang=${locale}`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".kb-article");
    const box = await page.evaluate(() => {
      const side = document.querySelector(".kb-side").getBoundingClientRect();
      const article = document.querySelector(".kb-article").getBoundingClientRect();
      const toc = document.querySelector(".kb-toc");
      const tocBox = toc ? toc.getBoundingClientRect() : null;
      const main = document.querySelector("main.help-hub");
      const content = document.querySelector(".kb-body > div");
      const contentBox = content ? content.getBoundingClientRect() : null;
      const ol = document.querySelector(".kb-steps");
      return {
        dir: main && main.getAttribute("dir"),
        lang: main && main.getAttribute("lang"),
        side: side.x,
        article: article.x,
        content: contentBox ? contentBox.x : null,
        toc: tocBox ? tocBox.x : null,
        textAlign: getComputedStyle(document.querySelector(".kb-article")).textAlign,
        listPadding: getComputedStyle(ol).paddingInlineStart,
      };
    });
    const wide = width >= 800;
    if (box.dir !== dir || box.lang !== locale) failures.push(`${locale} ${width} dir ${box.dir} lang ${box.lang}`);
    if (box.textAlign !== "start") failures.push(`${locale} ${width} align ${box.textAlign}`);
    if (wide) {
      if (dir === "rtl" && !(box.side > box.article)) failures.push(`${locale} ${width} sidebar not on the right`);
      if (dir === "ltr" && !(box.side < box.article)) failures.push(`${locale} ${width} sidebar not on the left`);
      if (width >= 1024 && dir === "rtl" && box.toc != null && box.content != null && !(box.toc < box.content)) failures.push(`${locale} ${width} toc not on the left`);
      if (width >= 1024 && dir === "ltr" && box.toc != null && box.content != null && !(box.toc > box.content)) failures.push(`${locale} ${width} toc not on the right`);
    }
    if ((locale === "he" || locale === "en") && (width === 1440 || width === 390)) {
      await page.screenshot({ path: `/opt/cursor/artifacts/help-dir-${locale}-${width}.png`, fullPage: false });
    }
    console.log(locale, width, JSON.stringify(box));
    await page.close();
  }
}
await browser.close();
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("direction ok");
