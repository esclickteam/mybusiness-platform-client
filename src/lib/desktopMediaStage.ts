/** Keep product demos at desktop size inside a scrollable preview, with optional zoom. */

export const DESK_MEDIA_QUERY = "(max-width: 1279px)";
export const DESK_BASE_WIDTH = 1280;
export const DESK_MIN_ZOOM = 1;
export const DESK_MAX_ZOOM = 2;

export const DESK_STAGE_SELECTOR = [
  ".hx-hero-frame",
  ".hx-show-frame",
  ".hx-slide-frame",
  ".hx-crm-stage",
  ".hx-wa-frame",
  ".hx-camp-frame",
  ".hx-sites-visual",
  ".hx-step",
  ".hx-stack article",
  ".hx-modal",
  ".px-browser",
  ".saas-browser-clip",
  ".saas-film",
  ".saas-gallery-open",
  ".saas-preview-frame",
  ".saas-video",
  ".saas-row-shot",
  ".saas-audience-frame",
  ".ip-shot",
  ".crmx-shot",
  ".crmx-media",
  ".product-film-stage:not(.about-shot)",
  ".ht-device-desk .ht-device-screen",
  ".bz-shot",
].join(",");

export function nextDeskZoom(current: number, direction: 1 | -1) {
  const stepped = Math.round((current + direction * 0.25) * 100) / 100;
  return Math.min(DESK_MAX_ZOOM, Math.max(DESK_MIN_ZOOM, stepped));
}

export function clampDeskZoom(zoom: number) {
  if (!Number.isFinite(zoom)) return DESK_MIN_ZOOM;
  return Math.min(DESK_MAX_ZOOM, Math.max(DESK_MIN_ZOOM, zoom));
}

export function previewWidth(containerWidth: number, zoom: number) {
  const fitted = Math.max(1, Math.round(containerWidth));
  const next = clampDeskZoom(zoom);
  if (next === 1) return fitted;
  return Math.round(fitted * next);
}

function hint(dir: string, zoom: number) {
  if (dir === "rtl") {
    return zoom > 1
      ? "גררו בתוך התצוגה, או פתחו במסך מלא."
      : "כל מסך המערכת מוצג. אפשר להגדיל או לפתוח במסך מלא.";
  }
  return zoom > 1
    ? "Drag inside the preview, or open it full screen."
    : "The full desktop screen is shown. Zoom in or open it full screen.";
}

function zoomLabel(dir: string, kind: "in" | "out" | "full") {
  const hebrew = dir === "rtl";
  if (kind === "full") return hebrew ? "פתיחה במסך מלא" : "Open full screen";
  if (kind === "in") return hebrew ? "הגדלת התצוגה" : "Zoom in";
  return hebrew ? "הקטנה עד התצוגה המלאה" : "Zoom out to the full screen";
}

function applyZoom(stage: HTMLElement, zoom: number) {
  const next = clampDeskZoom(zoom);
  const width = next === 1 ? "100%" : `${previewWidth(stage.clientWidth, next)}px`;
  stage.dataset.deskZoom = String(next);
  if (stage.style.getPropertyValue("--biz-desk-w") !== width) {
    stage.style.setProperty("--biz-desk-w", width);
  }
  stage.classList.add("biz-desk-stage");
}

function clearZoom(stage: HTMLElement) {
  stage.style.removeProperty("--biz-desk-w");
  delete stage.dataset.deskZoom;
}

function visibleMedia(stage: HTMLElement) {
  const media = [...stage.querySelectorAll("img, video")] as Array<HTMLImageElement | HTMLVideoElement>;
  return media.find((node) => {
    const style = getComputedStyle(node);
    return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0.05;
  }) || media[0] || null;
}

function openFullscreen(doc: Document, stage: HTMLElement) {
  const source = visibleMedia(stage);
  if (!source || doc.querySelector(".biz-desk-full")) return;
  const dir = doc.documentElement.dir || "ltr";
  const overlay = doc.createElement("div");
  overlay.className = "biz-desk-full";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  const closeLabel = dir === "rtl" ? "סגירה" : "Close";
  overlay.setAttribute("aria-label", zoomLabel(dir, "full"));
  const bar = doc.createElement("div");
  bar.className = "biz-desk-full__bar";
  const close = doc.createElement("button");
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", closeLabel);
  const viewport = doc.createElement("div");
  viewport.className = "biz-desk-full__stage";
  const clone = source.cloneNode(true) as HTMLImageElement | HTMLVideoElement;
  clone.removeAttribute("style");
  if (clone instanceof HTMLVideoElement) {
    clone.controls = true;
    clone.playsInline = true;
    clone.muted = source instanceof HTMLVideoElement ? source.muted : true;
  }
  viewport.append(clone);
  bar.append(close);
  overlay.append(bar, viewport);
  const previousOverflow = doc.body.style.overflow;
  doc.body.style.overflow = "hidden";
  doc.body.append(overlay);
  close.focus();
  const finish = () => {
    overlay.remove();
    doc.body.style.overflow = previousOverflow;
    doc.removeEventListener("keydown", onKey);
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") finish();
  };
  close.addEventListener("click", finish);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) finish();
  });
  doc.addEventListener("keydown", onKey);
}

let started = false;

export function installDesktopMediaStage(doc: Document = document) {
  if (started || typeof doc === "undefined" || doc.querySelector(".biz-desk-dock")) return () => undefined;
  started = true;
  const narrow = () => window.matchMedia(DESK_MEDIA_QUERY).matches;
  const dock = doc.createElement("div");
  dock.className = "biz-desk-dock";
  dock.hidden = true;
  const hintNode = doc.createElement("p");
  const out = doc.createElement("button");
  const inn = doc.createElement("button");
  const full = doc.createElement("button");
  out.type = "button";
  inn.type = "button";
  full.type = "button";
  out.textContent = "−";
  inn.textContent = "+";
  full.textContent = "⛶";
  dock.append(hintNode, out, inn, full);
  doc.body.append(dock);

  let active: HTMLElement | null = null;

  const syncChrome = () => {
    const dir = doc.documentElement.dir || "ltr";
    const zoom = Number(active?.dataset.deskZoom || "1");
    hintNode.textContent = hint(dir, zoom);
    out.setAttribute("aria-label", zoomLabel(dir, "out"));
    inn.setAttribute("aria-label", zoomLabel(dir, "in"));
    full.setAttribute("aria-label", zoomLabel(dir, "full"));
    if (!narrow()) {
      dock.hidden = true;
      doc.querySelectorAll<HTMLElement>(DESK_STAGE_SELECTOR).forEach(clearZoom);
      return;
    }
    const modal = doc.querySelector(".hx-modal");
    const target = active && doc.contains(active) ? active : null;
    dock.hidden = !target || Boolean(modal);
  };

  const pickActive = () => {
    if (!narrow()) {
      active = null;
      syncChrome();
      return;
    }
    doc.querySelectorAll<HTMLElement>(DESK_STAGE_SELECTOR).forEach((stage) => {
      applyZoom(stage, Number(stage.dataset.deskZoom || "1"));
    });
    const viewHeight = window.innerHeight || 1;
    let best: HTMLElement | null = null;
    let bestArea = 0;
    doc.querySelectorAll<HTMLElement>(DESK_STAGE_SELECTOR).forEach((stage) => {
      const box = stage.getBoundingClientRect();
      const visible = Math.min(box.bottom, viewHeight) - Math.max(box.top, 0);
      if (visible > bestArea && visible > 80) {
        best = stage;
        bestArea = visible;
      }
    });
    active = best;
    if (best) {
      const box = best.getBoundingClientRect();
      const top = Math.min(Math.max(box.top + 8, 8), window.innerHeight - 52);
      dock.style.top = `${top}px`;
      dock.style.bottom = "auto";
      dock.style.left = "auto";
      dock.style.right = `${Math.max(8, window.innerWidth - box.right + 8)}px`;
    }
    syncChrome();
  };

  const change = (direction: 1 | -1) => {
    if (!active) return;
    const current = Number(active.dataset.deskZoom || "1");
    applyZoom(active, nextDeskZoom(current, direction));
  };

  out.addEventListener("click", () => change(-1));
  inn.addEventListener("click", () => change(1));
  full.addEventListener("click", () => {
    if (active) openFullscreen(doc, active);
  });

  const pointers = new Map<number, { x: number; y: number }>();
  let pinchStart = 0;
  let pinchZoom = 1;

  const onPointerDown = (event: PointerEvent) => {
    const stage = (event.target as Element | null)?.closest?.(DESK_STAGE_SELECTOR) as HTMLElement | null;
    if (!stage || !narrow()) return;
    active = stage;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchStart = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      pinchZoom = Number(stage.dataset.deskZoom || "1");
    }
    syncChrome();
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size < 2 || !active) return;
    const [a, b] = [...pointers.values()];
    const distance = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    applyZoom(active, pinchZoom * (distance / pinchStart));
  };

  const onPointerEnd = (event: PointerEvent) => {
    pointers.delete(event.pointerId);
  };

  let scheduled = 0;
  const schedule = () => {
    if (scheduled) return;
    scheduled = requestAnimationFrame(() => {
      scheduled = 0;
      pickActive();
    });
  };

  const onMediaLoad = (event: Event) => {
    const stage = (event.target as Element | null)?.closest?.(DESK_STAGE_SELECTOR);
    if (!(stage instanceof HTMLElement) || !narrow()) return;
    applyZoom(stage, Number(stage.dataset.deskZoom || "1"));
  };

  doc.addEventListener("load", onMediaLoad, true);
  doc.addEventListener("pointerdown", onPointerDown, true);
  doc.addEventListener("pointermove", onPointerMove, true);
  doc.addEventListener("pointerup", onPointerEnd, true);
  doc.addEventListener("pointercancel", onPointerEnd, true);
  doc.addEventListener("scroll", schedule, true);
  window.addEventListener("resize", schedule);
  const observer = new MutationObserver(schedule);
  observer.observe(doc.body, { childList: true, subtree: true });
  schedule();

  return () => {
    started = false;
    if (scheduled) cancelAnimationFrame(scheduled);
    observer.disconnect();
    dock.remove();
    doc.removeEventListener("load", onMediaLoad, true);
    doc.removeEventListener("scroll", schedule, true);
    window.removeEventListener("resize", schedule);
    doc.removeEventListener("pointerdown", onPointerDown, true);
    doc.removeEventListener("pointermove", onPointerMove, true);
    doc.removeEventListener("pointerup", onPointerEnd, true);
    doc.removeEventListener("pointercancel", onPointerEnd, true);
  };
}
