import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";

function pixelScript(html: string): string {
  const marker = "Meta Pixel";
  const at = html.indexOf(marker);
  const start = html.indexOf("<script>", at);
  const end = html.indexOf("</script>", start);
  return html.slice(start + "<script>".length, end);
}

function runPixel(script: string, initialCookie: string, publicSite = false) {
  const inserted: string[] = [];
  const listeners: Array<(event: { detail?: string }) => void> = [];
  let jar = initialCookie;
  const document = {
    get cookie() {
      return jar;
    },
    set cookie(value: string) {
      const pair = value.split(";")[0];
      const name = pair.split("=")[0].trim();
      const parts = jar.split("; ").filter((part) => part && !part.startsWith(`${name}=`));
      if (!/Max-Age=0/i.test(value) && pair.includes("=") && pair.split("=")[1]) parts.push(pair.trim());
      jar = parts.join("; ");
    },
    createElement() {
      return { async: false, src: "" };
    },
    getElementsByTagName() {
      return [{ parentNode: { insertBefore(node: { src?: string }) { if (node.src) inserted.push(node.src); } } }];
    },
  };
  const sandbox: {
    __BIZUPLY_PUBLIC_SITE__: boolean;
    requestIdleCallback: (fn: () => void) => void;
    addEventListener: (_type: string, fn: (event: { detail?: string }) => void) => void;
    location: { hostname: string };
    document: typeof document;
    window: Record<string, unknown>;
    decodeURIComponent: typeof decodeURIComponent;
    fbq?: (...args: unknown[]) => unknown;
  } = {
    __BIZUPLY_PUBLIC_SITE__: publicSite,
    requestIdleCallback(fn: () => void) {
      fn();
    },
    addEventListener(_type: string, fn: (event: { detail?: string }) => void) {
      listeners.push(fn);
    },
    location: { hostname: "bizuply.com" },
    document,
    window: {},
    decodeURIComponent,
  };
  sandbox.window = sandbox;
  vm.runInNewContext(script, sandbox);
  return {
    inserted,
    get cookie() {
      return jar;
    },
    choose(detail: string) {
      document.cookie = `bizuply_tracking=${detail}; Path=/; Max-Age=15552000; SameSite=Lax`;
      for (const listener of listeners) listener({ detail });
    },
    win: sandbox,
  };
}

const root = resolve(process.cwd());
const shells = ["index.html", "marketing.html"].map((name) => ({
  name,
  script: pixelScript(readFileSync(resolve(root, name), "utf8")),
}));

describe("pixel shells", () => {
  it("uses the same measurement gate on the homepage and on the other pages", () => {
    expect(shells[0].script.replace(/\s+/g, " ").trim()).toBe(shells[1].script.replace(/\s+/g, " ").trim());
  });

  for (const shell of shells) {
    it(`${shell.name} does not load the pixel before measurement is allowed`, () => {
      expect(runPixel(shell.script, "").inserted).toEqual([]);
      expect(runPixel(shell.script, "bizuply_tracking=essential").inserted).toEqual([]);
      expect(runPixel(shell.script, "bizuply_lang=he").inserted).toEqual([]);
    });

    it(`${shell.name} loads the pixel only after an explicit all choice, including a later visit`, () => {
      const first = runPixel(shell.script, "");
      first.choose("all");
      expect(first.inserted).toEqual(["https://connect.facebook.net/en_US/fbevents.js"]);
      const returned = runPixel(shell.script, "bizuply_tracking=all");
      expect(returned.inserted).toEqual(["https://connect.facebook.net/en_US/fbevents.js"]);
    });

    it(`${shell.name} stops a new load when the visitor refuses`, () => {
      const page = runPixel(shell.script, "bizuply_tracking=all; _fbp=1");
      expect(page.inserted).toHaveLength(1);
      const before = page.inserted.length;
      const queued = () => (page.inserted.length);
      const calls: unknown[][] = [];
      const loaded = page.win.fbq;
      page.win.fbq = (...args: unknown[]) => {
        calls.push(args);
        return loaded(...args);
      };
      page.choose("essential");
      page.win.fbq("track", "PageView");
      expect(calls).toEqual([["consent", "revoke"]]);
      expect(page.inserted).toHaveLength(before);
      expect(page.cookie.includes("_fbp=")).toBe(false);
      expect(queued()).toBe(before);
    });

    it(`${shell.name} does not load or track again after withdrawal, refresh, or another page`, () => {
      const page = runPixel(shell.script, "bizuply_tracking=all");
      expect(page.inserted).toHaveLength(1);
      const calls: unknown[][] = [];
      const loaded = page.win.fbq;
      page.win.fbq = (...args: unknown[]) => {
        calls.push(args);
        return typeof loaded === "function" ? loaded(...args) : undefined;
      };
      page.choose("essential");
      page.win.fbq("track", "Purchase");
      expect(calls).toEqual([["consent", "revoke"]]);
      const refreshed = runPixel(shell.script, page.cookie);
      expect(refreshed.inserted).toEqual([]);
      const navigated = runPixel(shell.script, "bizuply_tracking=essential");
      expect(navigated.inserted).toEqual([]);
    });

    it(`${shell.name} treats a category choice separately from a legacy all value`, () => {
      expect(runPixel(shell.script, "bizuply_tracking=v2:ad:2026-11-07").inserted).toEqual([
        "https://connect.facebook.net/en_US/fbevents.js",
      ]);
      expect(runPixel(shell.script, "bizuply_tracking=v2:none:2026-11-07").inserted).toEqual([]);
      const page = runPixel(shell.script, "bizuply_tracking=v2:none:2026-11-07");
      page.choose("v2:ad:2026-11-07");
      expect(page.inserted).toEqual(["https://connect.facebook.net/en_US/fbevents.js"]);
    });

    it(`${shell.name} loads measurement again when consent is given after a withdrawal`, () => {
      const page = runPixel(shell.script, "bizuply_tracking=all");
      page.choose("essential");
      const stopped = page.inserted.length;
      page.choose("all");
      expect(page.inserted.length).toBeGreaterThan(stopped);
    });

    it(`${shell.name} does not load the pixel on a published customer site`, () => {
      expect(runPixel(shell.script, "bizuply_tracking=all", true).inserted).toEqual([]);
    });
  }
});
