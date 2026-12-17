import { describe, expect, it } from "vitest";

import {
  buildDashboardActivity,
  isOpenWorkspaceTask,
  sortOpenTasks,
} from "./dashboardActivity";
import { readDashboardWidgets } from "./dashboardWidgets";

describe("dashboard activity feed", () => {
  it("merges CRM, WhatsApp, and automation events without exposing a full phone", () => {
    const items = buildDashboardActivity({
      basePath: "/business/b1/dashboard",
      crm: [
        {
          id: "1",
          module: "crm",
          type: "note",
          at: "2026-04-01T10:00:00.000Z",
          leadId: "lead-1",
          leadName: "Noa",
          text: "Follow up",
        },
      ],
      whatsapp: [
        {
          _id: "m1",
          recipientPhone: "972501234567",
          direction: "inbound",
          status: "read",
          createdAt: "2026-04-02T10:00:00.000Z",
        },
      ],
      automations: [
        {
          executionId: "run-1",
          workflowName: "Welcome",
          status: "failed",
          failedNodeId: "send",
          createdAt: "2026-04-03T10:00:00.000Z",
        },
      ],
    });

    expect(items.map((item) => item.module)).toEqual(["automations", "whatsapp", "crm"]);
    expect(items[1].title).toBe("···4567");
    expect(items[1].title.includes("972501234567")).toBe(false);
    expect(items[2].href).toContain("leadId=lead-1");
    expect(items[0].href).toContain("/automations/runs");
  });

  it("keeps open tasks and puts overdue ones first", () => {
    expect(isOpenWorkspaceTask({ status: "completed" })).toBe(false);
    expect(isOpenWorkspaceTask({ status: "todo" })).toBe(true);
    const sorted = sortOpenTasks(
      [
        { id: "later", dueAt: "2026-05-02T00:00:00.000Z" },
        { id: "none" },
        { id: "overdue", dueAt: "2026-04-01T00:00:00.000Z" },
      ],
      Date.parse("2026-04-15T00:00:00.000Z")
    );
    expect(sorted.map((item) => item.id)).toEqual(["overdue", "later", "none"]);
  });

  it("ignores unknown widget preferences and broken storage", () => {
    expect(readDashboardWidgets('{"sources":false,"extra":true}').sources).toBe(false);
    expect(readDashboardWidgets('{"sources":false}').tasks).toBe(true);
    expect(readDashboardWidgets("{").activity).toBe(true);
  });
});
