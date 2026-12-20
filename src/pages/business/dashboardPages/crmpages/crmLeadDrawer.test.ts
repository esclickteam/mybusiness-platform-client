import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const css = readFileSync(path.join(root, "pages/business/dashboardPages/crmpages/crmDesign.css"), "utf8");
const card = readFileSync(
  path.join(root, "pages/business/dashboardPages/crmpages/workspace/CRMLeadCard.tsx"),
  "utf8"
);

describe("CRM lead drawer", () => {
  it("opens beside the list and closes from the scrim or Escape", () => {
    const panel = css.match(/\.crm-dossier-panel\s*\{[^}]+\}/)?.[0] || "";
    expect(panel).toContain("margin-inline-start: auto");
    expect(panel).toContain("width: min(440px, 100%)");
    expect(panel).not.toContain("min(1180px");
    expect(card).toContain('role="dialog"');
    expect(card).toContain('event.key !== "Escape"');
    expect(card).toContain("onClose()");
    expect(card).toContain("event.target === event.currentTarget");
  });
});