import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { helpLocale } from "./library/types";

describe("help center direction", () => {
  it("maps the five product languages to rtl or ltr", () => {
    expect(helpLocale("he")).toBe("he");
    expect(helpLocale("ar")).toBe("ar");
    expect(helpLocale("en")).toBe("en");
    expect(helpLocale("es")).toBe("es");
    expect(helpLocale("pt-BR")).toBe("pt-BR");
  });

  it("uses logical CSS for the shared help layout", () => {
    const css = readFileSync("src/pages/help/helpKnowledge.css", "utf8");
    expect(css).toContain("text-align: start");
    expect(css).toContain("padding-inline-start");
    expect(css).toContain("border-inline-start");
    expect(css).not.toMatch(/(?:^|\s)(?:left|right|margin-left|margin-right|padding-left|padding-right|text-align:\s*(?:left|right))\s*:/);
  });
});
