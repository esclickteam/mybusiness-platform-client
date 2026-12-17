import { describe, expect, it } from "vitest";
import { workflowSuccessRate } from "./automationUiHelpers";
import type { AutomationWorkflow } from "../../../../api/automationWorkflowApi";

function workflow(stats?: AutomationWorkflow["stats"]): AutomationWorkflow {
  return {
    _id: "w1",
    businessId: "b1",
    name: "Welcome",
    enabled: true,
    nodes: [],
    edges: [],
    stats,
  };
}

describe("workflowSuccessRate", () => {
  it("returns null when the automation has no runs", () => {
    expect(workflowSuccessRate(workflow())).toBeNull();
    expect(workflowSuccessRate(workflow({ runs: 0, success: 0, failed: 0 }))).toBeNull();
  });

  it("rounds successful runs as a percentage", () => {
    expect(workflowSuccessRate(workflow({ runs: 4, success: 3, failed: 1 }))).toBe(75);
    expect(workflowSuccessRate(workflow({ runs: 3, success: 1, failed: 2 }))).toBe(33);
  });
});
