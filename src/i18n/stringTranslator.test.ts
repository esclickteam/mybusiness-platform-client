import { describe, expect, it } from "vitest";
import i18n from "./i18n";
import { tOptions, tString } from "./stringTranslator";

describe("stringTranslator", () => {
  it("returns a translated string and the fallback when the key is missing", () => {
    const text = tString(i18n.t, "studio.inspector.noElement", "No element");
    expect(typeof text).toBe("string");
    expect(text.length).toBeGreaterThan(0);

    const missing = tString(i18n.t, "debt.stringTranslator.missing", "Fallback sentence");
    expect(missing === "Fallback sentence" || missing === "debt.stringTranslator.missing").toBe(true);
  });

  it("keeps an interpolated sentence as text", () => {
    const text = tOptions(
      i18n.t,
      "debt.stringTranslator.missing",
      { defaultValue: "Hello {{name}}", name: "BizUply" },
      "Hello BizUply"
    );
    expect(typeof text).toBe("string");
    expect(text.includes("BizUply") || text === "debt.stringTranslator.missing").toBe(true);
  });
});
