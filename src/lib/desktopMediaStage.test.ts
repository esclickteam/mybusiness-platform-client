import { describe, expect, it } from "vitest";
import { clampDeskZoom, nextDeskZoom, previewWidth } from "./desktopMediaStage";

describe("desktop media zoom", () => {
  it("shows the whole frame first, then enlarges inside the same window", () => {
    expect(previewWidth(390, 1)).toBe(390);
    expect(nextDeskZoom(1, 1)).toBe(1.25);
    expect(previewWidth(390, 1.25)).toBe(488);
    expect(nextDeskZoom(2, 1)).toBe(2);
  });

  it("does not shrink the preview below the full-frame view", () => {
    expect(nextDeskZoom(1, -1)).toBe(1);
    expect(clampDeskZoom(0.2)).toBe(1);
    expect(clampDeskZoom(Number.NaN)).toBe(1);
  });
});
