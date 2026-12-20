import { describe, expect, it } from "vitest";
import { automationRunLabel } from "./automationRunLabel";

describe("automation run label", () => {
  it("shows the waiting state and the exact send block", () => {
    const label = automationRunLabel(
      {
        state: "waiting",
        reason: "missing_send_permission",
        message: "אין הרשאת שליחה. לא נשלחה הודעת וואטסאפ",
      },
      (key, opts) => opts?.defaultValue || key
    );
    expect(label.state).toBe("waiting");
    expect(label.label).toBe("ממתינה");
    expect(label.text).toContain("אין הרשאת שליחה");
  });
});