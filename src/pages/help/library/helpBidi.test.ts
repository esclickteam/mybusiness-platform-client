import { describe, expect, it } from "vitest";
import { splitHelpText } from "./helpBidi";

describe("splitHelpText", () => {
  it("keeps English product names isolated inside Hebrew", () => {
    const parts = splitHelpText("ליד מ־CRM נכנס אחרי WhatsApp.", true);
    expect(parts.filter((part) => part.latin).map((part) => part.value)).toEqual(["CRM", "WhatsApp"]);
    expect(parts.map((part) => part.value).join("")).toBe("ליד מ־CRM נכנס אחרי WhatsApp.");
  });

  it("leaves an LTR sentence as one run", () => {
    expect(splitHelpText("Create a lead in the CRM.", false)).toEqual([
      { latin: false, value: "Create a lead in the CRM." },
    ]);
  });
});
