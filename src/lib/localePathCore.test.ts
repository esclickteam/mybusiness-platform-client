import { afterEach, describe, expect, it } from "vitest";
import { browserMarketingPath, isGuidedDemoEntryPath, isRegisterPath, splitMarketingLocale } from "./localePathCore.mjs";

describe("browserMarketingPath", () => {
  afterEach(() => {
    window.history.pushState({}, "", "/");
  });

  it("keeps the language prefix that the router basename removes", () => {
    window.history.pushState({}, "", "/es/legal/subprocessors");
    const path = browserMarketingPath("/legal/subprocessors");
    expect(splitMarketingLocale(path).locale).toBe("es");
    expect(splitMarketingLocale(path).path).toBe("/legal/subprocessors");

    window.history.pushState({}, "", "/he/seo-scanner");
    expect(splitMarketingLocale(browserMarketingPath("/seo-scanner")).locale).toBe("he");
  });

  it("recognizes a demo invitation link with or without a language prefix", () => {
    expect(isGuidedDemoEntryPath("/demo/abc_123")).toBe(true);
    expect(isGuidedDemoEntryPath("/he/demo/abc_123")).toBe(true);
    expect(isGuidedDemoEntryPath("/business/1/dashboard/dashboard")).toBe(false);
    expect(isGuidedDemoEntryPath("/demo")).toBe(false);
  });

  it("recognizes sales register URLs with or without a language prefix", () => {
    expect(isRegisterPath("/register")).toBe(true);
    expect(isRegisterPath("/register/monthly")).toBe(true);
    expect(isRegisterPath("/register/choose/6b28f3024a510f8aaef47b86")).toBe(true);
    expect(isRegisterPath("/he/register/yearly/6b28f3024a510f8aaef47b86")).toBe(true);
    expect(isRegisterPath("/demo/abc")).toBe(false);
    expect(isRegisterPath("/pricing")).toBe(false);
  });
});
