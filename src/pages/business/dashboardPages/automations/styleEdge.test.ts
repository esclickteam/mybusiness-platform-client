import { describe, expect, it } from "vitest";
import { styleEdge } from "./AutomationFlowEditor";

describe("automation branch edges", () => {
  it("paints the yes branch green and the no branch red", () => {
    const yes = styleEdge({ id: "e1", source: "a", target: "b", sourceHandle: "yes" });
    const no = styleEdge({ id: "e2", source: "a", target: "c", sourceHandle: "no" });
    expect(yes.style).toMatchObject({ stroke: "#059669" });
    expect(yes.labelStyle).toMatchObject({ fill: "#047857" });
    expect(no.style).toMatchObject({ stroke: "#dc2626" });
    expect(no.labelStyle).toMatchObject({ fill: "#b91c1c" });
    expect(yes.animated).toBe(false);
  });
});
