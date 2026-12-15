import { describe, expect, it } from "vitest";
import { showPlatformAccessibilityWidget } from "./platformAccessibility";

describe("platform accessibility button", () => {
  it("stays on the public homepage and other public pages", () => {
    expect(showPlatformAccessibilityWidget({})).toBe(true);
    expect(showPlatformAccessibilityWidget({ cinematicHome: true })).toBe(true);
  });

  it("stays off dashboards, customer sites, and private surfaces", () => {
    expect(showPlatformAccessibilityWidget({ dashboard: true })).toBe(false);
    expect(showPlatformAccessibilityWidget({ saasPublicSite: true })).toBe(false);
    expect(showPlatformAccessibilityWidget({ privateOwner: true })).toBe(false);
    expect(showPlatformAccessibilityWidget({ scanFilm: true })).toBe(false);
  });
});
