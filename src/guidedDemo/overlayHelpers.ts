export type Hole = { top: number; left: number; width: number; height: number };
export type HandDirection = "left" | "right" | "up" | "down";
export type DemoStepKind = "navigation" | "input" | "commit" | "acknowledge";
export type HandPos = {
  x: number;
  y: number;
  rotation: number;
  flip: boolean;
  dx: number;
  dy: number;
  direction: HandDirection;
};

const HAND_SIZE = 40;
const CONTROL_SELECTOR = "input, textarea, select, button, [role='button'], [role='combobox']";
const ALLOW_LARGE_TARGETS = new Set([
  "website-editor-canvas",
  "website-headline",
  "website-demo-site",
  "website-lead-form",
  "automation-canvas",
  "meta-overview",
  "dashboard-kpi-section",
]);

export const DEMO_HEADER_OFFSET = 72;
export const DEMO_TOOLTIP_RESERVE = 240;

function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), max);
}

export type CardPos = { top: number; left: number; width: number };

function intersectionArea(
  card: { left: number; top: number; width: number; height: number },
  target: { left: number; top: number; right: number; bottom: number }
) {
  const width = Math.max(0, Math.min(card.left + card.width, target.right) - Math.max(card.left, target.left));
  const height = Math.max(0, Math.min(card.top + card.height, target.bottom) - Math.max(card.top, target.top));
  return width * height;
}

/** Keep the tour card on screen and off the highlighted control. */
export function placeDemoCard(
  hole: Hole | null,
  cardW: number,
  cardH: number,
  viewport: { width: number; height: number },
  preferBottom = false
): CardPos {
  const vw = viewport.width;
  const vh = viewport.height;
  const width = Math.min(cardW, Math.max(160, vw - 16));
  const maxLeft = Math.max(8, vw - width - 8);
  const maxTop = Math.max(8, vh - cardH - 8);
  const pinnedBottom = {
    top: maxTop,
    left: clamp((vw - width) / 2, 8, maxLeft),
    width,
  };
  if (preferBottom || !hole) return pinnedBottom;

  const target = {
    left: hole.left,
    top: hole.top,
    right: hole.left + hole.width,
    bottom: hole.top + hole.height,
  };
  const gap = 16;
  const seeds = [
    { left: target.right + gap, top: target.top },
    { left: target.left - width - gap, top: target.top },
    { left: target.left + (target.right - target.left) / 2 - width / 2, top: target.bottom + gap },
    { left: target.left + (target.right - target.left) / 2 - width / 2, top: target.top - cardH - gap },
    { left: 8, top: 8 },
    { left: maxLeft, top: 8 },
    { left: 8, top: maxTop },
    { left: maxLeft, top: maxTop },
  ];
  let best: { area: number; distance: number; pos: CardPos } | null = null;
  for (const seed of seeds) {
    const pos = {
      left: clamp(seed.left, 8, maxLeft),
      top: clamp(seed.top, 8, maxTop),
      width,
    };
    const area = intersectionArea({ ...pos, height: cardH }, target);
    const distance = Math.abs(pos.left - target.left) + Math.abs(pos.top - target.top);
    if (!best || area < best.area || (area === best.area && distance < best.distance)) {
      best = { area, distance, pos };
    }
  }
  const chosen = best?.pos || pinnedBottom;
  const stillCovers = intersectionArea({ ...chosen, height: cardH }, target) > 0;
  if (!stillCovers) return chosen;
  const below = clamp(target.bottom + gap, 8, maxTop);
  if (intersectionArea({ ...chosen, top: below, height: cardH }, target) === 0) {
    return { ...chosen, top: below };
  }
  const above = clamp(target.top - cardH - gap, 8, maxTop);
  if (intersectionArea({ ...chosen, top: above, height: cardH }, target) === 0) {
    return { ...chosen, top: above };
  }
  return chosen;
}

function isGiantContainer(
  rect: Pick<DOMRect, "width" | "height">,
  vw: number,
  vh: number
) {
  return rect.width > vw * 0.7 && rect.height > vh * 0.35;
}

export function padHole(
  rect: Pick<DOMRect, "top" | "left" | "width" | "height">,
  vw = 1280,
  vh = 720,
  opts?: { maxWidth?: number; maxHeight?: number }
): Hole {
  const pad = 8;
  const naturalW = Math.max(rect.width + pad * 2, 28);
  const naturalH = Math.max(rect.height + pad * 2, 28);
  let width = Math.min(naturalW, vw - 16);
  let height = Math.min(naturalH, vh - 16);
  const tall = rect.height > vh * 0.28;
  if (isGiantContainer(rect, vw, vh) || tall) {
    if (opts?.maxWidth) width = Math.min(width, opts.maxWidth);
    if (opts?.maxHeight) height = Math.min(height, opts.maxHeight);
  }
  return {
    top: rect.top - pad,
    left: rect.left - pad,
    width,
    height,
  };
}

export function holeOptionsForKind(
  kind: DemoStepKind,
  selector?: string | null
): { maxWidth?: number; maxHeight?: number } | undefined {
  if (selector && ALLOW_LARGE_TARGETS.has(selector)) return undefined;
  if (kind === "input" || kind === "commit") {
    return { maxWidth: 640, maxHeight: 220 };
  }
  if (kind === "acknowledge" || kind === "navigation") {
    return { maxWidth: 560, maxHeight: 200 };
  }
  return undefined;
}

export function resetPageScroll() {
  if (typeof window === "undefined") return;
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export function isDemoPageLoading() {
  if (typeof document === "undefined") return false;
  return Boolean(document.querySelector('[data-demo-loading="true"]'));
}

export function targetLayoutKey(el: Element) {
  const rect = el.getBoundingClientRect();
  return `${Math.round(rect.top)}:${Math.round(rect.left)}:${Math.round(rect.width)}:${Math.round(rect.height)}`;
}

const MEDIA_OR_FIELD = "input, textarea, select, img, video, canvas, svg, iframe, picture";

function isStyleVisible(el: Element) {
  if (typeof window === "undefined") return true;
  const style = window.getComputedStyle(el);
  if (style.visibility === "hidden" || style.display === "none") return false;
  return Number(style.opacity) !== 0;
}

/**
 * A tour target must show something: text, a label, a form control or media.
 * Empty wrappers produce the blank highlight rectangle users complained about.
 */
export function hasMeaningfulContent(el: Element | null): boolean {
  if (!el || !el.isConnected) return false;
  if (el.matches(MEDIA_OR_FIELD)) return true;
  const html = el as HTMLElement;
  const text = String(html.innerText ?? html.textContent ?? "").trim();
  if (text) return true;
  if (html.getAttribute("aria-label") || html.getAttribute("title")) return true;
  return Boolean(el.querySelector(MEDIA_OR_FIELD));
}

export function isTargetReady(el: Element | null) {
  if (!el || isDemoPageLoading()) return false;
  if (!el.isConnected) return false;
  const rect = el.getBoundingClientRect();
  if (!(rect.width > 2 && rect.height > 2)) return false;
  return isStyleVisible(el) && hasMeaningfulContent(el);
}

export function scrollTargetFullyVisible(el: Element, headerOffset = DEMO_HEADER_OFFSET) {
  if (typeof window === "undefined") return;
  try {
    el.scrollIntoView({ block: "center", inline: "nearest", behavior: "auto" });
  } catch {
    /* ignore */
  }
  const rect = el.getBoundingClientRect();
  const safeTop = headerOffset + 88;
  const safeBottom = window.innerHeight - DEMO_TOOLTIP_RESERVE;
  if (rect.height >= Math.max(48, safeBottom - safeTop)) {
    const y = window.scrollY + rect.top - safeTop;
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    return;
  }
  if (rect.top < safeTop) {
    window.scrollBy({ top: rect.top - safeTop, behavior: "smooth" });
  } else if (rect.bottom > safeBottom) {
    window.scrollBy({ top: rect.bottom - safeBottom, behavior: "smooth" });
  }
}

/**
 * Place a pointing hand so it always aims INTO the highlighted element.
 * Direction is physical (viewport), so it stays correct in RTL.
 */
export function calcHand(hole: Hole, vw = 1280, vh = 720): HandPos {
  const cx = hole.left + hole.width / 2;
  const cy = hole.top + hole.height / 2;
  const spaceLeft = hole.left;
  const spaceRight = vw - (hole.left + hole.width);
  const spaceTop = hole.top;
  const spaceBottom = vh - (hole.top + hole.height);
  const preferHorizontal = Math.max(spaceLeft, spaceRight) >= Math.max(spaceTop, spaceBottom) - 8;

  let direction: HandDirection;
  if (preferHorizontal) {
    direction = spaceLeft >= spaceRight ? "right" : "left";
  } else {
    direction = spaceTop >= spaceBottom ? "down" : "up";
  }

  let x = 0;
  let y = 0;
  let rotation = 0;
  let flip = false;

  if (direction === "right") {
    x = hole.left - HAND_SIZE - 2;
    y = cy - HAND_SIZE / 2;
    rotation = 0;
    flip = false;
  } else if (direction === "left") {
    x = hole.left + hole.width + 2;
    y = cy - HAND_SIZE / 2;
    rotation = 0;
    flip = true;
  } else if (direction === "down") {
    x = cx - HAND_SIZE / 2;
    y = hole.top - HAND_SIZE - 2;
    rotation = 90;
    flip = false;
  } else {
    x = cx - HAND_SIZE / 2;
    y = hole.top + hole.height + 2;
    rotation = -90;
    flip = false;
  }

  x = clamp(x, 4, vw - HAND_SIZE - 4);
  y = clamp(y, 4, vh - HAND_SIZE - 4);

  const tipX = flip ? x : x + HAND_SIZE;
  const tipY = y + HAND_SIZE / 2;
  return {
    x,
    y,
    rotation,
    flip,
    dx: clamp(cx - tipX, -12, 12),
    dy: clamp(cy - tipY, -12, 12),
    direction,
  };
}

function controlHasLabel(el: Element) {
  if (el.matches("input, textarea, select")) return true;
  const html = el as HTMLElement;
  return Boolean(
    String(html.innerText ?? html.textContent ?? "").trim() ||
      html.getAttribute("aria-label") ||
      html.getAttribute("title"),
  );
}

function pickInnerControl(wrapper: Element): Element | null {
  const controls = Array.from(wrapper.querySelectorAll(CONTROL_SELECTOR));
  const usable = controls.filter((el) => {
    if (el.matches(":disabled, [aria-disabled='true']")) return false;
    if (el.getAttribute("role") === "switch") return false;
    const rect = el.getBoundingClientRect();
    return rect.width >= 20 && rect.height >= 18 && isStyleVisible(el) && hasMeaningfulContent(el);
  });
  if (!usable.length) return null;
  const rank = (el: Element) => {
    const rect = el.getBoundingClientRect();
    return rect.width * rect.height + (controlHasLabel(el) ? 0 : 1e9);
  };
  usable.sort((a, b) => rank(a) - rank(b));
  return usable[0];
}

function scoreDemoCandidate(el: Element, kind: DemoStepKind | undefined, viewport: number) {
  const rect = el.getBoundingClientRect();
  const area = Math.max(0, rect.width * rect.height);
  if (rect.width < 8 || rect.height < 8) return Number.POSITIVE_INFINITY;
  const giant = area > viewport * 0.42;
  const isControl = el.matches(CONTROL_SELECTOR);
  let score = area;
  if (giant) score += 1e12;
  if (kind === "input" || kind === "commit" || kind === "navigation") {
    if (!isControl) score += 5e8;
    if (isControl && rect.height < 22 && rect.width < 22) score += 1e7;
  }
  return score;
}

export function findWebsiteHeadline(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const tagged = document.querySelector(
    "[data-demo-target='website-headline']"
  ) as HTMLElement | null;
  if (tagged && isTargetReady(tagged)) return tagged;

  const canvas =
    document.querySelector("[data-visual-template-canvas='true']") ||
    document.querySelector("[data-template-visual-editor]");
  const root = canvas || document;
  const byEditId = root.querySelector(
    '[data-visual-edit-id="hero.title"]'
  ) as HTMLElement | null;
  if (byEditId && isTargetReady(byEditId)) return byEditId;

  const headings = Array.from(root.querySelectorAll("h1, h2")).filter((el) => {
    const rect = el.getBoundingClientRect();
    return rect.width > 40 && rect.height > 20;
  }) as HTMLElement[];
  headings.sort((a, b) => {
    const ar = a.getBoundingClientRect();
    const br = b.getBoundingClientRect();
    return br.width * br.height - ar.width * ar.height;
  });
  return headings[0] || null;
}

export function findDemoTarget(selector?: string | null, kind?: DemoStepKind): Element | null {
  if (!selector) return null;
  if (selector === "website-headline") {
    const heading = findWebsiteHeadline();
    if (heading) return heading;
  }
  if (selector === "website-publish") {
    const visual = document.querySelector(
      "[data-template-visual-editor] [data-demo-target='website-publish']"
    );
    if (visual) return visual;
  }
  if (selector === "website-lead-form") {
    const roots: ParentNode[] = [document];
    document.querySelectorAll("iframe").forEach((frame) => {
      try {
        if (frame.contentDocument) roots.push(frame.contentDocument);
      } catch {
        /* cross-origin preview */
      }
    });
    for (const root of roots) {
      const tagged = root.querySelector("[data-demo-target='website-lead-form']");
      if (tagged && isTargetReady(tagged as HTMLElement)) return tagged;
      const form = root.querySelector("form");
      if (form && isTargetReady(form as HTMLElement)) return form;
    }
  }
  if (selector === "automations-demo-flow" || selector === "automations-demo-toggle") {
    const preferredId =
      typeof sessionStorage !== "undefined"
        ? sessionStorage.getItem("guidedDemo.salesWorkflowId") || ""
        : "";
    const tagged = Array.from(document.querySelectorAll(`[data-demo-target="${selector}"]`));
    const sameWorkflow = preferredId
      ? tagged.filter((el) => el.getAttribute("data-demo-workflow-id") === preferredId)
      : tagged;
    const visible = (sameWorkflow.length ? sameWorkflow : tagged).filter((el) => {
      if (selector === "automations-demo-flow" && el.matches("button, [role='switch']")) return false;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 2 || rect.height <= 2) return false;
      return isStyleVisible(el) && hasMeaningfulContent(el);
    });
    if (visible[0]) return visible[0];
  }
  const matches = Array.from(document.querySelectorAll(`[data-demo-target="${selector}"]`));
  const pool = matches.filter((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 2 || rect.height <= 2) return false;
    return isStyleVisible(el) && hasMeaningfulContent(el);
  });
  const viewport =
    typeof window === "undefined" ? 1 : Math.max(1, window.innerWidth * window.innerHeight);
  const ranked = [...pool].sort(
    (a, b) => scoreDemoCandidate(a, kind, viewport) - scoreDemoCandidate(b, kind, viewport)
  );
  let best = ranked[0] || null;
  if (!best) {
    if (selector === "website-editor-canvas") {
      return document.querySelector("[data-visual-template-canvas='true']");
    }
    if (selector === "website-headline") {
      return findWebsiteHeadline();
    }
    return null;
  }
  if ((kind === "input" || kind === "commit" || kind === "navigation") && !best.matches(CONTROL_SELECTOR)) {
    const inner = pickInnerControl(best);
    if (inner) best = inner;
  }
  if (kind === "acknowledge" && !ALLOW_LARGE_TARGETS.has(selector)) {
    const rect = best.getBoundingClientRect();
    if (rect.width * rect.height > viewport * 0.45) return null;
  }
  return best;
}

export function resolveStepKind(step: any): DemoStepKind {
  const kind = String(step?.kind || "");
  if (kind === "navigation" || kind === "input" || kind === "commit" || kind === "acknowledge") {
    return kind;
  }
  const ruleType = String(step?.completionRule?.type || "");
  const action = String(step?.action || "");
  if (ruleType === "input" || action === "input") return "input";
  if (ruleType === "event") {
    if (action === "select") return "input";
    return "commit";
  }
  if (ruleType === "click" || action === "click") return "navigation";
  return "acknowledge";
}

export function readDemoInputValue(el: Element | null): string {
  if (!el) return "";
  if (
    el instanceof HTMLInputElement ||
    el instanceof HTMLTextAreaElement ||
    el instanceof HTMLSelectElement
  ) {
    return String(el.value || "");
  }
  const inner = el.querySelector("input, textarea, select");
  if (inner) return readDemoInputValue(inner);
  return String((el as HTMLElement).innerText || "").trim();
}

export function inputValueSatisfied(
  rule: {
    minLength?: number;
    match?: Record<string, unknown> | null;
    numeric?: boolean;
    requireChange?: boolean;
  } | null | undefined,
  value: string,
  previousValue?: string | null
) {
  const trimmed = String(value || "").trim();
  if (rule?.requireChange && String(previousValue || "").trim() === trimmed) {
    return false;
  }
  if (rule?.match && typeof rule.match === "object") {
    const expected =
      rule.match.value ??
      rule.match.status ??
      Object.values(rule.match)[0];
    if (expected != null && expected !== "") {
      return trimmed === String(expected);
    }
  }
  if (rule?.numeric) {
    const n = Number(trimmed);
    return trimmed.length > 0 && Number.isFinite(n) && n >= 0;
  }
  const minLength = Number(rule?.minLength ?? 1);
  return trimmed.length >= minLength;
}

export function resolveTemplateEditorPath(
  pathname: string,
  businessId?: string | null,
  fallbackKey?: string | null,
) {
  const id = String(businessId || "").trim();
  if (!id) return null;
  const match = String(pathname || "").match(
    /\/website\/templates\/([^/?#]+)\/(?:preview|edit)\/?$/i
  );
  const key = String(match?.[1] || fallbackKey || "").trim();
  if (!key) return null;
  return `/business/${id}/dashboard/website/templates/${encodeURIComponent(key)}/edit`;
}

export function isWebsiteEditorPath(pathname: string) {
  return /\/website\/(?:templates\/[^/]+|sites\/[^/]+)\/edit(?:\/|$)/i.test(
    String(pathname || "")
  );
}

export function isWebsiteEditorStayStep(step: { id?: string; keepEditor?: boolean } | null) {
  if (!step) return false;
  if (step.keepEditor) return true;
  return ["site-editor-open", "site-headline", "site-publish", "sales-headline", "sales-form"].includes(String(step.id || ""));
}

export function isWebsiteHeadlineStep(step: { id?: string; target?: string } | null) {
  if (!step) return false;
  return step.id === "site-headline" || step.target === "website-headline";
}

export function isWebsitePublishStep(step: { id?: string; target?: string } | null) {
  if (!step) return false;
  return step.id === "site-publish" || step.target === "website-publish";
}

export const INTRO_CATEGORIES = [
  { key: "dash", moduleKey: "dashboard", title: "Dashboard", titleKey: "leftover.guided.introDash", hint: "Metrics and activity", hintKey: "leftover.guided.introDashHint", icon: "dashboard" },
  { key: "crm", moduleKey: "crm", title: "CRM and leads", titleKey: "leftover.guided.introCrm", hint: "Inquiries and follow-up", hintKey: "leftover.guided.introCrmHint", icon: "crm" },
  { key: "campaigns", moduleKey: "meta-campaigns", title: "Meta campaigns", titleKey: "leftover.guided.introCampaigns", hint: "Ads, leads, and performance", hintKey: "leftover.guided.introCampaignsHint", icon: "growth" },
  { key: "whatsapp", moduleKey: "whatsapp", title: "WhatsApp API", titleKey: "leftover.guided.introWhatsapp", hint: "Inbox, templates, and CRM", hintKey: "leftover.guided.introWhatsappHint", icon: "growth" },
  { key: "auto", moduleKey: "automations", title: "Automations", titleKey: "leftover.guided.introAuto", hint: "Triggers and actions", hintKey: "leftover.guided.introAutoHint", icon: "auto" },
  { key: "web", moduleKey: "website-builder", title: "Website builder", titleKey: "leftover.guided.introWeb", hint: "Templates and publish", hintKey: "leftover.guided.introWebHint", icon: "web" },
  { key: "help", moduleKey: "help-center", title: "Help center", titleKey: "leftover.guided.introHelp", hint: "Guides for every module", hintKey: "leftover.guided.introHelpHint", icon: "growth" },
];
