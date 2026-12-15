const GAP = 12;
const EDGE = 8;

export function readTranslate(value) {
  const parts = String(value || "").trim().split(/\s+/).filter(Boolean);
  const x = Number.parseFloat(parts[0]);
  const y = Number.parseFloat(parts[1] ?? parts[0]);
  return {
    x: Number.isFinite(x) ? x : 0,
    y: Number.isFinite(y) ? y : 0,
  };
}

function overlaps(a, b) {
  return a.left < b.right + GAP && a.right > b.left - GAP && a.top < b.bottom + GAP && a.bottom > b.top - GAP;
}

function shift(dock, x, y) {
  return {
    left: dock.left + x,
    right: dock.right + x,
    top: dock.top + y,
    bottom: dock.bottom + y,
  };
}

function snap(value) {
  if (!value) return 0;
  return value < 0 ? -Math.floor(-value) : Math.floor(value);
}

function horizontallyMeets(dock, button) {
  return dock.left < button.right + GAP && dock.right > button.left - GAP;
}

function slideAside(dock, buttons, viewport) {
  const goLeft = (dock.left + dock.right) / 2 >= viewport.width / 2;
  let dx = 0;
  for (const button of buttons) {
    const needed = goLeft ? button.left - GAP - dock.right : button.right + GAP - dock.left;
    dx = goLeft ? Math.min(dx, needed) : Math.max(dx, needed);
  }
  if (!dx) return 0;
  const moved = shift(dock, dx, 0);
  if (moved.left < EDGE || moved.right > viewport.width - EDGE) return 0;
  if (buttons.some((button) => overlaps(moved, button))) return 0;
  return snap(dx);
}

function gapsBeside(dock, buttons, viewport) {
  const rows = buttons
    .filter((button) => horizontallyMeets(dock, button))
    .slice()
    .sort((a, b) => a.top - b.top || a.left - b.left);
  const gaps = [];
  let cursor = EDGE;
  for (const button of rows) {
    const gapEnd = button.top - GAP;
    if (gapEnd > cursor) gaps.push({ top: cursor, bottom: gapEnd });
    cursor = Math.max(cursor, button.bottom + GAP);
  }
  if (viewport.height - EDGE > cursor) gaps.push({ top: cursor, bottom: viewport.height - EDGE });
  return gaps;
}

function placeInGap(dock, gap) {
  const maxHeight = Math.min(dock.height, Math.floor(gap.bottom - gap.top));
  return {
    x: 0,
    y: snap(gap.bottom - dock.bottom),
    maxHeight: maxHeight < dock.height - 0.5 ? maxHeight : 0,
  };
}

function nearestGap(gaps, dock, fullHeightOnly) {
  const pool = fullHeightOnly ? gaps.filter((gap) => gap.bottom - gap.top >= dock.height) : gaps;
  if (!pool.length) return null;
  return pool.slice().sort((a, b) => {
    if (!fullHeightOnly) {
      const room = (b.bottom - b.top) - (a.bottom - a.top);
      if (room) return room;
    }
    return Math.abs(a.bottom - dock.bottom) - Math.abs(b.bottom - dock.bottom);
  })[0];
}

export function planDockClearance(dock, buttons, viewport) {
  const visible = (buttons || []).filter((button) => (
    button
    && button.width > 0
    && button.height > 0
    && button.bottom > 0
    && button.top < viewport.height
    && button.right > 0
    && button.left < viewport.width
  ));
  if (!dock || dock.width <= 0 || dock.height <= 0 || !visible.length) {
    return { x: 0, y: 0, maxHeight: 0 };
  }
  if (!visible.some((button) => overlaps(dock, button))) {
    return { x: 0, y: 0, maxHeight: 0 };
  }

  const gaps = gapsBeside(dock, visible, viewport);
  const full = nearestGap(gaps, dock, true);
  if (full) return placeInGap(dock, full);

  const dx = slideAside(dock, visible, viewport);
  if (dx) return { x: dx, y: 0, maxHeight: 0 };

  const roomiest = nearestGap(gaps, dock, false);
  if (!roomiest) return { x: 0, y: 0, maxHeight: 0 };
  return placeInGap(dock, roomiest);
}
