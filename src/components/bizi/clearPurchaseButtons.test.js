import { describe, expect, it } from "vitest";
import { planDockClearance, readTranslate } from "./clearPurchaseButtons";

const view = { width: 1440, height: 900 };
const row = [
  { left: 32, right: 361, top: 820, bottom: 868, width: 329, height: 48 },
  { left: 381, right: 710, top: 820, bottom: 868, width: 329, height: 48 },
  { left: 730, right: 1059, top: 820, bottom: 868, width: 329, height: 48 },
  { left: 1079, right: 1408, top: 820, bottom: 868, width: 329, height: 48 },
];

describe("planDockClearance", () => {
  it("leaves the dock when it does not meet a purchase button", () => {
    const dock = { left: 1108, right: 1416, top: 500, bottom: 572, width: 308, height: 72 };
    expect(planDockClearance(dock, row, view)).toEqual({ x: 0, y: 0, maxHeight: 0 });
  });

  it("lifts a corner launcher above the button it covers", () => {
    const dock = { left: 1108, right: 1416, top: 804, bottom: 876, width: 308, height: 72 };
    const plan = planDockClearance(dock, row, view);
    expect(plan.x).toBe(0);
    expect(plan.maxHeight).toBe(0);
    expect(dock.bottom + plan.y).toBeLessThanOrEqual(row[3].top - 12);
    expect(dock.top + plan.y).toBeGreaterThanOrEqual(8);
  });

  it("lifts the opposite corner for a right-to-left page", () => {
    const dock = { left: 24, right: 332, top: 804, bottom: 876, width: 308, height: 72 };
    const plan = planDockClearance(dock, row, view);
    expect(plan.x).toBe(0);
    expect(dock.bottom + plan.y).toBeLessThanOrEqual(row[0].top - 12);
  });

  it("keeps a tall open panel off every button in the row", () => {
    const dock = { left: 1000, right: 1416, top: 176, bottom: 876, width: 416, height: 700 };
    const plan = planDockClearance(dock, row, view);
    const bottom = dock.bottom + plan.y;
    const top = bottom - (plan.maxHeight || dock.height);
    for (const button of row) {
      const hits = plan.x + dock.left < button.right + 12
        && plan.x + dock.right > button.left - 12
        && top < button.bottom + 12
        && bottom > button.top - 12;
      expect(hits).toBe(false);
    }
    expect(top).toBeGreaterThanOrEqual(8);
  });

  it("shortens a bottom-anchored panel when a full lift would leave the screen", () => {
    const dock = { left: 1000, right: 1416, top: 176, bottom: 876, width: 416, height: 700 };
    const buttons = row.map((button) => ({ ...button, top: 702, bottom: 756 }));
    const plan = planDockClearance(dock, buttons, view);
    const bottom = dock.bottom + plan.y;
    const top = bottom - plan.maxHeight;
    expect(plan.maxHeight).toBeGreaterThan(0);
    expect(bottom).toBeLessThanOrEqual(702 - 12);
    expect(top).toBeGreaterThanOrEqual(8);
  });

  it("places a full-width panel in a gap between stacked buttons", () => {
    const tablet = { width: 768, height: 1024 };
    const buttons = [
      { left: 24, right: 360, top: 420, bottom: 468, width: 336, height: 48 },
      { left: 384, right: 744, top: 420, bottom: 468, width: 360, height: 48 },
      { left: 24, right: 360, top: 860, bottom: 908, width: 336, height: 48 },
      { left: 384, right: 744, top: 860, bottom: 908, width: 360, height: 48 },
    ];
    const dock = { left: 8, right: 760, top: 316, bottom: 1016, width: 752, height: 700 };
    const plan = planDockClearance(dock, buttons, tablet);
    const bottom = dock.bottom + plan.y;
    const top = bottom - (plan.maxHeight || dock.height);
    for (const button of buttons) {
      const hits = dock.left < button.right && dock.right > button.left && top < button.bottom && bottom > button.top;
      expect(hits).toBe(false);
    }
    expect(top).toBeGreaterThanOrEqual(8);
    expect(bottom).toBeLessThanOrEqual(tablet.height - 8);
  });

  it("moves a short launcher above stacked tablet buttons", () => {
    const tablet = { width: 800, height: 1100 };
    const buttons = [
      { left: 24, right: 386, top: 980, bottom: 1028, width: 362, height: 48 },
      { left: 410, right: 772, top: 980, bottom: 1028, width: 362, height: 48 },
    ];
    const dock = { left: 726, right: 784, top: 1026, bottom: 1084, width: 58, height: 58 };
    const plan = planDockClearance(dock, buttons, tablet);
    expect(dock.bottom + plan.y).toBeLessThanOrEqual(buttons[1].top - 12);
  });

  it("ignores buttons that are scrolled off screen", () => {
    const dock = { left: 1108, right: 1416, top: 804, bottom: 876, width: 308, height: 72 };
    const gone = row.map((button) => ({ ...button, top: -400, bottom: -352 }));
    expect(planDockClearance(dock, gone, view)).toEqual({ x: 0, y: 0, maxHeight: 0 });
  });

  it("reads the dock's own translate without touching other transforms", () => {
    expect(readTranslate("-12px 40px")).toEqual({ x: -12, y: 40 });
    expect(readTranslate("")).toEqual({ x: 0, y: 0 });
  });
});
