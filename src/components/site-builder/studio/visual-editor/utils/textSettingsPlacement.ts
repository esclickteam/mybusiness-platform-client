export const TEXT_SETTINGS_PANEL_WIDTH = 320;
export const TEXT_SETTINGS_PANEL_GAP = 20;
export const TEXT_SETTINGS_VIEWPORT_PAD = 12;
export const TEXT_SETTINGS_TOP_SAFE = 88;

export type TextSettingsPlacementSide = "right" | "left" | "below" | "above";

export type TextSettingsPlacement = {
  top: number;
  left: number;
  side: TextSettingsPlacementSide;
};

export type RectLike = {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(min, value), Math.max(min, max));
}

export function narrowAnchorRect(
  rect: RectLike,
  viewportWidth: number,
  maxWidth = 280,
): RectLike {
  if (rect.width <= Math.max(maxWidth, viewportWidth * 0.45)) return rect;
  const width = Math.min(maxWidth, rect.width);
  const center = rect.left + rect.width / 2;
  const left = center - width / 2;
  return {
    top: rect.top,
    bottom: rect.bottom,
    height: rect.height,
    width,
    left,
    right: left + width,
  };
}

export function isElementInViewport(
  rect: RectLike,
  viewport: { width: number; height: number },
) {
  return (
    rect.bottom > 0 &&
    rect.top < viewport.height &&
    rect.right > 0 &&
    rect.left < viewport.width &&
    rect.width > 0 &&
    rect.height > 0
  );
}

export function clampPanelToViewport(
  position: { top: number; left: number },
  panel: { width: number; height: number },
  viewport: { width: number; height: number },
  pad = TEXT_SETTINGS_VIEWPORT_PAD,
  padTop = TEXT_SETTINGS_TOP_SAFE,
) {
  const maxLeft = Math.max(pad, viewport.width - panel.width - pad);
  const maxTop = Math.max(padTop, viewport.height - panel.height - pad);
  return {
    top: clamp(position.top, padTop, maxTop),
    left: clamp(position.left, pad, maxLeft),
  };
}

export function placeTextSettingsPanel(input: {
  element: RectLike;
  panel: { width: number; height: number };
  viewport: { width: number; height: number };
  gap?: number;
  pad?: number;
}): TextSettingsPlacement {
  const gap = input.gap ?? TEXT_SETTINGS_PANEL_GAP;
  const pad = input.pad ?? TEXT_SETTINGS_VIEWPORT_PAD;
  const { element, panel, viewport } = input;

  const spaceRight = viewport.width - element.right - pad;
  const spaceLeft = element.left - pad;
  const spaceBelow = viewport.height - element.bottom - pad;
  const spaceAbove = element.top - TEXT_SETTINGS_TOP_SAFE;

  let side: TextSettingsPlacementSide = "right";
  let left = element.right + gap;
  let top = element.top;

  if (spaceRight >= panel.width + gap) {
    side = "right";
    left = element.right + gap;
    top = element.top;
  } else if (spaceLeft >= panel.width + gap) {
    side = "left";
    left = element.left - gap - panel.width;
    top = element.top;
  } else if (spaceBelow >= Math.min(panel.height, 240) + gap) {
    side = "below";
    left = element.left;
    top = element.bottom + gap;
  } else if (spaceAbove >= Math.min(panel.height, 240) + gap) {
    side = "above";
    left = element.left;
    top = element.top - gap - panel.height;
  } else {
    const ranked: Array<{ side: TextSettingsPlacementSide; space: number }> = [
      { side: "right", space: spaceRight },
      { side: "left", space: spaceLeft },
      { side: "below", space: spaceBelow },
      { side: "above", space: spaceAbove },
    ];
    ranked.sort((a, b) => b.space - a.space);
    const rankedSide = ranked[0]?.side;
    side =
      rankedSide === "left" ||
      rankedSide === "below" ||
      rankedSide === "above" ||
      rankedSide === "right"
        ? rankedSide
        : "right";
    if (side === "right") {
      left = element.right + gap;
      top = element.top;
    } else if (side === "left") {
      left = element.left - gap - panel.width;
      top = element.top;
    } else if (side === "below") {
      left = element.left;
      top = element.bottom + gap;
    } else {
      left = element.left;
      top = element.top - gap - panel.height;
    }
  }

  const clamped = clampPanelToViewport(
    { top, left },
    panel,
    viewport,
    pad,
  );

  const overlaps = (nextTop: number, nextLeft: number, box: { width: number; height: number }) =>
    nextLeft < element.right &&
    nextLeft + box.width > element.left &&
    nextTop < element.bottom &&
    nextTop + box.height > element.top;

  if (!overlaps(clamped.top, clamped.left, panel)) {
    return { top: clamped.top, left: clamped.left, side };
  }

  // A tall panel gets pulled back over the selection on a phone. Dock a
  // shorter panel in the gap that actually clears the text.
  const shortHeight = Math.min(
    panel.height,
    Math.max(180, Math.floor(viewport.height * 0.36)),
  );
  const shortPanel = {
    width: Math.min(panel.width, Math.max(160, viewport.width - pad * 2)),
    height: shortHeight,
  };
  const docks: Array<{ side: TextSettingsPlacementSide; top: number; left: number }> = [
    { side: "below", top: element.bottom + gap, left: pad },
    { side: "above", top: element.top - gap - shortHeight, left: pad },
  ];
  for (const dock of docks) {
    const next = clampPanelToViewport(dock, shortPanel, viewport, pad);
    if (!overlaps(next.top, next.left, shortPanel)) {
      return { top: next.top, left: next.left, side: dock.side };
    }
  }

  return { top: clamped.top, left: clamped.left, side };
}
