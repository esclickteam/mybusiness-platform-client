import { describe, expect, it } from "vitest";
import {
  calcHand,
  padHole,
  INTRO_CATEGORIES,
  resolveStepKind,
  inputValueSatisfied,
  holeOptionsForKind,
  findDemoTarget,
  findWebsiteHeadline,
  resolveTemplateEditorPath,
  isWebsiteEditorPath,
  isWebsiteEditorStayStep,
  isWebsiteHeadlineStep,
  isWebsitePublishStep,
  placeDemoCard,
} from "./overlayHelpers";

describe("guided demo hand orientation", () => {
  it("points right into a target on the right side of the screen", () => {
    const hole = padHole({ top: 200, left: 980, width: 140, height: 48 }, 1280, 720);
    const hand = calcHand(hole, 1280, 720);
    expect(hand.direction).toBe("right");
    expect(hand.flip).toBe(false);
    expect(hand.x).toBeLessThan(hole.left);
  });

  it("points left into a target on the left side of the screen", () => {
    const hole = padHole({ top: 200, left: 24, width: 140, height: 48 }, 1280, 720);
    const hand = calcHand(hole, 1280, 720);
    expect(hand.direction).toBe("left");
    expect(hand.flip).toBe(true);
    expect(hand.x).toBeGreaterThan(hole.left);
  });

  it("points down into a target near the bottom", () => {
    const hole = padHole({ top: 620, left: 480, width: 220, height: 64 }, 1280, 720);
    const hand = calcHand(hole, 1280, 720);
    expect(hand.direction).toBe("down");
    expect(hand.y).toBeLessThan(hole.top);
  });

  it("points up into a target near the top", () => {
    const hole = padHole({ top: 16, left: 480, width: 220, height: 64 }, 1280, 720);
    const hand = calcHand(hole, 1280, 720);
    expect(hand.direction).toBe("up");
    expect(hand.y).toBeGreaterThan(hole.top);
  });
});

describe("guided demo intro categories", () => {
  it("shows a short visual set instead of a long checklist", () => {
    expect(INTRO_CATEGORIES).toHaveLength(7);
    expect(INTRO_CATEGORIES.map((item) => item.title)).toEqual([
      "Dashboard",
      "CRM and leads",
      "Meta campaigns",
      "WhatsApp API",
      "Automations",
      "Website builder",
      "Help center",
    ]);
    expect(INTRO_CATEGORIES.map((item) => item.title)).not.toContain("עמוד עסקי");
    expect(INTRO_CATEGORIES.map((item) => item.moduleKey)).not.toContain("collab");
  });
});

describe("guided demo step kinds and holes", () => {
  it("keeps input holes on the actual field instead of ballooning a container", () => {
    const hole = padHole(
      { top: 120, left: 80, width: 180, height: 44 },
      1280,
      720,
      holeOptionsForKind("input")
    );
    expect(hole.width).toBeLessThanOrEqual(196);
    expect(hole.height).toBeLessThanOrEqual(60);
    expect(hole.top).toBe(112);
    expect(hole.left).toBe(72);
  });

  it("caps a tall partner card so the tooltip still has room", () => {
    const hole = padHole(
      { top: 160, left: 720, width: 380, height: 560 },
      1280,
      720,
      holeOptionsForKind("acknowledge", "collab-partner-card")
    );
    expect(hole.height).toBeLessThanOrEqual(200);
    expect(hole.width).toBeLessThanOrEqual(560);
  });

  it("caps huge containers so the highlight does not swallow the page", () => {
    const hole = padHole(
      { top: 90, left: 24, width: 1100, height: 620 },
      1280,
      720,
      holeOptionsForKind("input")
    );
    expect(hole.width).toBeLessThanOrEqual(640);
    expect(hole.height).toBeLessThanOrEqual(220);
    expect(hole.top).toBe(82);
  });

  it("does not clip a normal input field to half its size", () => {
    const hole = padHole(
      { top: 200, left: 40, width: 720, height: 44 },
      1280,
      720,
      holeOptionsForKind("input")
    );
    expect(hole.width).toBeGreaterThanOrEqual(720);
    expect(hole.height).toBeGreaterThanOrEqual(44);
  });

  it("resolves navigation, input and commit without treating open as complete", () => {
    expect(resolveStepKind({ kind: "navigation", action: "click" })).toBe("navigation");
    expect(resolveStepKind({ completionRule: { type: "input" } })).toBe("input");
    expect(resolveStepKind({ kind: "commit", completionRule: { type: "event", event: "TASK_CREATED" } })).toBe(
      "commit"
    );
  });

  it("requires a real value before an input step is satisfied", () => {
    expect(inputValueSatisfied({ minLength: 3 }, "")).toBe(false);
    expect(inputValueSatisfied({ minLength: 3 }, "hi")).toBe(false);
    expect(inputValueSatisfied({ minLength: 3 }, "note")).toBe(true);
    expect(inputValueSatisfied({ match: { value: "task" } }, "note")).toBe(false);
    expect(inputValueSatisfied({ match: { value: "task" } }, "task")).toBe(true);
    expect(inputValueSatisfied({ numeric: true }, "abc")).toBe(false);
    expect(inputValueSatisfied({ numeric: true }, "90")).toBe(true);
    expect(inputValueSatisfied({ minLength: 2, requireChange: true }, "Hello", "Hello")).toBe(false);
    expect(inputValueSatisfied({ minLength: 2, requireChange: true }, "Hello there", "Hello")).toBe(true);
  });

  it("prefers the actual form control over a large wrapper", () => {
    document.body.innerHTML = `
      <section data-demo-target="crm-activity-text" class="wrap">
        <textarea data-demo-target="crm-activity-text"></textarea>
      </section>
    `;
    const wrap = document.querySelector("section") as HTMLElement;
    const field = document.querySelector("textarea") as HTMLElement;
    wrap.getBoundingClientRect = () =>
      ({ top: 80, left: 40, width: 900, height: 280, right: 940, bottom: 360, x: 40, y: 80, toJSON() {} }) as DOMRect;
    field.getBoundingClientRect = () =>
      ({ top: 120, left: 48, width: 420, height: 80, right: 468, bottom: 200, x: 48, y: 120, toJSON() {} }) as DOMRect;
    expect(findDemoTarget("crm-activity-text", "input")).toBe(field);
  });

  it("highlights the automation name instead of a disabled switch", () => {
    document.body.innerHTML = `
      <table><tbody><tr id="flow-row">
        <td><a data-demo-target="automations-demo-flow" id="flow-name">ליד חדש</a></td>
        <td><button role="switch" disabled id="flow-switch" aria-label="הפעלה">הפעלה</button></td>
      </tr></tbody></table>
    `;
    const name = document.getElementById("flow-name") as HTMLElement;
    const row = document.getElementById("flow-row") as HTMLElement;
    const toggle = document.getElementById("flow-switch") as HTMLElement;
    const rect = (top: number, left: number, width: number, height: number) =>
      ({ top, left, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() {} }) as DOMRect;
    row.getBoundingClientRect = () => rect(120, 20, 900, 64);
    name.getBoundingClientRect = () => rect(132, 32, 180, 28);
    toggle.getBoundingClientRect = () => rect(136, 640, 36, 22);
    expect(findDemoTarget("automations-demo-flow", "navigation")).toBe(name);
  });

  it("highlights the same automation name after the list order changes", () => {
    document.body.innerHTML = `
      <table><tbody>
        <tr id="other-row">
          <td><a id="other-name">קמפיין אחר</a></td>
          <td><button role="switch" id="other-switch" data-demo-target="automations-demo-toggle" data-demo-workflow-id="other">הפעלה</button></td>
        </tr>
        <tr id="story-row">
          <td><a id="story-name" data-demo-target="automations-demo-flow" data-demo-workflow-id="story">ליד חדש</a></td>
          <td><button role="switch" id="story-switch" data-demo-target="automations-demo-toggle" data-demo-workflow-id="story">הפעלה</button></td>
        </tr>
      </tbody></table>
    `;
    const rect = (top: number, left: number, width: number, height: number) =>
      ({ top, left, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() {} }) as DOMRect;
    const storyName = document.getElementById("story-name") as HTMLElement;
    const otherSwitch = document.getElementById("other-switch") as HTMLElement;
    const storySwitch = document.getElementById("story-switch") as HTMLElement;
    storyName.getBoundingClientRect = () => rect(80, 32, 180, 28);
    otherSwitch.getBoundingClientRect = () => rect(40, 640, 36, 22);
    storySwitch.getBoundingClientRect = () => rect(88, 640, 36, 22);
    sessionStorage.setItem("guidedDemo.salesWorkflowId", "story");
    expect(findDemoTarget("automations-demo-flow", "navigation")).toBe(storyName);
    expect(findDemoTarget("automations-demo-toggle", "navigation")).toBe(storySwitch);
    sessionStorage.removeItem("guidedDemo.salesWorkflowId");
  });

  it("prefers the visual editor publish button over other publish controls", () => {
    document.body.innerHTML = `
      <button data-demo-target="website-publish" id="studio-publish">פרסום</button>
      <div data-template-visual-editor="true">
        <button data-demo-target="website-publish" id="visual-publish">פרסום</button>
      </div>
    `;
    const visual = document.getElementById("visual-publish") as HTMLElement;
    const studio = document.getElementById("studio-publish") as HTMLElement;
    visual.getBoundingClientRect = () =>
      ({ top: 12, left: 24, width: 88, height: 40, right: 112, bottom: 52, x: 24, y: 12, toJSON() {} }) as DOMRect;
    studio.getBoundingClientRect = () =>
      ({ top: 12, left: 200, width: 88, height: 40, right: 288, bottom: 52, x: 200, y: 12, toJSON() {} }) as DOMRect;
    expect(findDemoTarget("website-publish", "navigation")).toBe(visual);
  });

  it("focuses the IDO hero title even when it is an h2, not an h1", () => {
    document.body.innerHTML = `
      <div data-visual-template-canvas="true">
        <h2 data-visual-edit-id="hero.title" data-visual-editable="true" id="hero">מומחה סושיאל</h2>
        <p>subtitle</p>
      </div>
    `;
    const hero = document.getElementById("hero") as HTMLElement;
    hero.getBoundingClientRect = () =>
      ({ top: 180, left: 80, width: 720, height: 220, right: 800, bottom: 400, x: 80, y: 180, toJSON() {} }) as DOMRect;
    expect(findWebsiteHeadline()).toBe(hero);
    expect(findDemoTarget("website-headline", "input")).toBe(hero);
  });
});

describe("resolveTemplateEditorPath", () => {
  it("turns a preview URL into the same-template editor path", () => {
    expect(
      resolveTemplateEditorPath(
        "/business/biz1/dashboard/website/templates/ido/preview",
        "biz1"
      )
    ).toBe("/business/biz1/dashboard/website/templates/ido/edit");
  });

  it("uses the selected template key when the path is not a preview", () => {
    expect(
      resolveTemplateEditorPath("/business/biz1/dashboard/website/templates", "biz1", "aeline")
    ).toBe("/business/biz1/dashboard/website/templates/aeline/edit");
  });
});

describe("website editor stay", () => {
  it("detects template and site editor paths", () => {
    expect(isWebsiteEditorPath("/business/biz1/dashboard/website/templates/ido/edit")).toBe(true);
    expect(isWebsiteEditorPath("/business/biz1/dashboard/website/sites/abc/edit")).toBe(true);
    expect(isWebsiteEditorPath("/business/biz1/dashboard/website/templates")).toBe(false);
    expect(isWebsiteEditorPath("/business/biz1/dashboard/website")).toBe(false);
  });

  it("keeps the editor steps on the editor", () => {
    expect(isWebsiteEditorStayStep({ id: "site-editor-open" })).toBe(true);
    expect(isWebsiteEditorStayStep({ id: "site-headline" })).toBe(true);
    expect(isWebsiteEditorStayStep({ id: "site-publish" })).toBe(true);
    expect(isWebsiteEditorStayStep({ id: "site-demo-card" })).toBe(false);
    expect(isWebsiteEditorStayStep({ id: "site-choose-template", keepEditor: true })).toBe(true);
    expect(isWebsiteHeadlineStep({ id: "site-headline" })).toBe(true);
    expect(isWebsiteHeadlineStep({ target: "website-headline" })).toBe(true);
    expect(isWebsitePublishStep({ id: "site-publish" })).toBe(true);
    expect(isWebsitePublishStep({ target: "website-publish" })).toBe(true);
  });
});

describe("placeDemoCard", () => {
  const viewport = { width: 1440, height: 900 };
  const card = { width: 420, height: 280 };

  function overlaps(pos: { top: number; left: number; width: number }, hole: { top: number; left: number; width: number; height: number }) {
    const cardBox = { left: pos.left, top: pos.top, right: pos.left + pos.width, bottom: pos.top + card.height };
    const target = { left: hole.left, top: hole.top, right: hole.left + hole.width, bottom: hole.top + hole.height };
    const width = Math.max(0, Math.min(cardBox.right, target.right) - Math.max(cardBox.left, target.left));
    const height = Math.max(0, Math.min(cardBox.bottom, target.bottom) - Math.max(cardBox.top, target.top));
    return width * height;
  }

  it("does not cover a wide row when the old centered fallback would", () => {
    const hole = { top: 430, left: 80, width: 1280, height: 52 };
    const pos = placeDemoCard(hole, card.width, card.height, viewport);
    expect(overlaps(pos, hole)).toBe(0);
    expect(pos.top + card.height).toBeLessThanOrEqual(viewport.height - 8);
  });

  it("keeps the card clear of a control on the right edge", () => {
    const hole = { top: 480, left: 1180, width: 180, height: 36 };
    const pos = placeDemoCard(hole, card.width, card.height, viewport);
    expect(overlaps(pos, hole)).toBe(0);
  });
});
