import { describe, expect, it } from "vitest";

import {
  clampPanelToViewport,
  isElementInViewport,
  narrowAnchorRect,
  placeTextSettingsPanel,
} from "./textSettingsPlacement";

const panel = { width: 320, height: 480 };

describe("placeTextSettingsPanel", () => {
  it("narrows a full-bleed heading so the panel can sit to the side", () => {
    const wide = { top: 200, left: 80, right: 1360, bottom: 280, width: 1280, height: 80 };
    const narrow = narrowAnchorRect(wide, 1440);
    const placed = placeTextSettingsPanel({
      element: narrow,
      panel,
      viewport: { width: 1440, height: 900 },
    });
    expect(narrow.width).toBeLessThan(300);
    expect(placed.side).toBe("right");
  });

  it("opens to the right when there is room", () => {
    const placed = placeTextSettingsPanel({
      element: { top: 160, left: 120, right: 360, bottom: 220, width: 240, height: 60 },
      panel,
      viewport: { width: 1440, height: 900 },
    });
    expect(placed.side).toBe("right");
    expect(placed.left).toBe(380);
    expect(placed.top).toBe(160);
  });

  it("flips to the left when the right side is tight", () => {
    const placed = placeTextSettingsPanel({
      element: { top: 160, left: 980, right: 1320, bottom: 220, width: 340, height: 60 },
      panel,
      viewport: { width: 1400, height: 900 },
    });
    expect(placed.side).toBe("left");
    expect(placed.left).toBeLessThan(980);
  });

  it("opens below when both sides are tight", () => {
    const placed = placeTextSettingsPanel({
      element: { top: 80, left: 40, right: 1360, bottom: 160, width: 1320, height: 80 },
      panel,
      viewport: { width: 1400, height: 900 },
    });
    expect(placed.side).toBe("below");
    expect(placed.top).toBeGreaterThan(160);
  });

  it("opens above when only the top has room", () => {
    const placed = placeTextSettingsPanel({
      element: { top: 620, left: 40, right: 1360, bottom: 860, width: 1320, height: 240 },
      panel,
      viewport: { width: 1400, height: 900 },
    });
    expect(placed.side).toBe("above");
    expect(placed.top).toBeLessThan(620);
  });

  it("clamps into the viewport", () => {
    const placed = placeTextSettingsPanel({
      element: { top: 20, left: 20, right: 80, bottom: 60, width: 60, height: 40 },
      panel: { width: 320, height: 800 },
      viewport: { width: 390, height: 700 },
    });
    expect(placed.left).toBeGreaterThanOrEqual(12);
    expect(placed.top).toBeGreaterThanOrEqual(12);
    expect(placed.left + 320).toBeLessThanOrEqual(390);
    expect(placed.top).toBe(88);
    const clamped = clampPanelToViewport(placed, { width: 320, height: 800 }, { width: 390, height: 700 });
    expect(clamped.top).toBe(88);
    expect(clamped.left).toBeGreaterThanOrEqual(12);
  });

  it("keeps a tall phone panel off the heading", () => {
    const heading = { top: 280, left: 16, right: 370, bottom: 340, width: 354, height: 60 };
    const placed = placeTextSettingsPanel({
      element: heading,
      panel: { width: 320, height: 680 },
      viewport: { width: 390, height: 844 },
    });
    const height = Math.min(680, Math.max(180, Math.floor(844 * 0.36)));
    const covers =
      placed.left < heading.right &&
      placed.left + 320 > heading.left &&
      placed.top < heading.bottom &&
      placed.top + height > heading.top;
    expect(covers).toBe(false);
    expect(placed.top).toBeGreaterThanOrEqual(88);
  });

  it("treats offscreen elements as not in the viewport", () => {
    expect(
      isElementInViewport(
        { top: -80, left: 20, right: 80, bottom: -20, width: 60, height: 60 },
        { width: 1200, height: 800 },
      ),
    ).toBe(false);
  });
});
