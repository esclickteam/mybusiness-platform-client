import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const css = readFileSync(path.join(root, "pages/business/dashboardPages/crmpages/crmDesign.css"), "utf8");
const tab = readFileSync(path.join(root, "pages/business/dashboardPages/crmpages/CRMClientsTab.tsx"), "utf8");
const dossier = readFileSync(path.join(root, "pages/business/dashboardPages/crmpages/CRMClientDossier.tsx"), "utf8");
const leads = readFileSync(
  path.join(root, "pages/business/dashboardPages/crmpages/workspace/CRMLeadsWorkspace.tsx"),
  "utf8"
);
const vercel = JSON.parse(readFileSync(path.join(root, "../vercel.json"), "utf8")) as {
  git?: { deploymentEnabled?: Record<string, boolean> };
  ignoreCommand?: string;
};

describe("CRM client drawer", () => {
  it("keeps the client list on screen and closes from the scrim or Escape", () => {
    expect(tab).toContain('className="crm-dossier crm-client-drawer fixed inset-0 z-[90]"');
    expect(tab).toContain("event.target === event.currentTarget");
    expect(tab).toContain('event.key === "Escape"');
    expect(tab).toContain("{clientDrawer}");
    expect(dossier).not.toContain("client-file fixed inset-0");
    expect(dossier).toContain('id="crm-client-drawer-title"');
    expect(css).toContain(".crm-client-drawer .crm-dossier-panel");
    expect(css).toContain("width: min(960px, 72vw)");
  });

  it("shows status, source, and owner filters without opening the extra filter panel", () => {
    expect(leads).toContain('className="crm-inline-filters"');
    expect(leads).toContain('t("crm.common.status")');
    expect(leads).toContain('t("crm.workspace.cols.source")');
    expect(leads).toContain('t("crm.workspace.cols.assignedToName")');
  });

  it("deploys production from main and skips every other branch", () => {
    expect(vercel.git?.deploymentEnabled?.main).toBe(true);
    expect(vercel.git?.deploymentEnabled?.["**"]).toBe(false);
    expect(vercel.git?.deploymentEnabled?.["*"]).toBe(false);
    expect(vercel.git?.deploymentEnabled?.["*/*"]).toBe(false);
    expect(vercel.ignoreCommand).toBe("node scripts/vercel-ignore-non-main.mjs");
    const script = path.join(root, "../scripts/vercel-ignore-non-main.mjs");
    const run = (env: Record<string, string>) =>
      spawnSync(process.execPath, [script], {
        env: { ...process.env, VERCEL_GIT_COMMIT_REF: "", VERCEL_ENV: "", VERCEL_TARGET_ENV: "", ...env },
      }).status;
    expect(run({ VERCEL_GIT_COMMIT_REF: "main", VERCEL_ENV: "production" })).toBe(1);
    expect(run({ VERCEL_ENV: "production" })).toBe(1);
    expect(run({ VERCEL_GIT_COMMIT_REF: "main" })).toBe(0);
    expect(run({ VERCEL_GIT_COMMIT_REF: "main", VERCEL_ENV: "preview" })).toBe(0);
    expect(run({ VERCEL_GIT_COMMIT_REF: "cursor/crm-client-drawer-1ab7", VERCEL_ENV: "preview" })).toBe(0);
  });
});
