import { describe, expect, it } from "vitest";
import { toolById, workspaceChoiceReady } from "./partnerWorkspace";

describe("partner workspace choice", () => {
  it("requires an explicit client before client mode is ready", () => {
    expect(workspaceChoiceReady(null)).toBe(false);
    expect(workspaceChoiceReady({ mode: "client" })).toBe(false);
    expect(workspaceChoiceReady({ mode: "client", clientId: "abc" })).toBe(true);
    expect(workspaceChoiceReady({ mode: "own" })).toBe(true);
    expect(workspaceChoiceReady({ mode: "demo" })).toBe(true);
  });

  it("opens only known business modules", () => {
    expect(toolById("whatsapp")?.path).toBe("whatsapp/inbox");
    expect(toolById("appointments")?.path).toBe("crm/appointments");
    expect(toolById("../admin")).toBeNull();
    expect(toolById("billing")?.path).toBe("billing");
  });
});
