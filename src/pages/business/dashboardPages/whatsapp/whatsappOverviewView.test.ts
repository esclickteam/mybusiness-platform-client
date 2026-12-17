import { describe, expect, it } from "vitest";
import { messageWindowDelta } from "./whatsappOverviewView";

describe("messageWindowDelta", () => {
  it("hides a comparison when the previous window is empty", () => {
    expect(messageWindowDelta(12, 0)).toBeNull();
    expect(messageWindowDelta(12, undefined)).toBeNull();
  });

  it("rounds the change against the previous window", () => {
    expect(messageWindowDelta(48, 40)).toBe(20);
    expect(messageWindowDelta(30, 40)).toBe(-25);
  });
});
