import { describe, expect, it } from "vitest";
import { FINDING_PHRASES, FINDING_TITLES, phraseFor } from "./findingLocale";
import { pick } from "./copy";

const stored = {
  ruleId: "seo.title",
  titleHe: "כותרת העמוד",
  titleEn: "Page title",
  explanationHe: "עמוד בלי תגית כותרת.",
  explanationEn: "A page has no title tag.",
  recommendationEn: "Write a title that describes that page. There is no fixed character limit in this check.",
};

describe("search visibility finding languages", () => {
  it("keeps the stored Hebrew and English text", () => {
    expect(pick(stored, "he", "titleHe", "titleEn")).toBe("כותרת העמוד");
    expect(pick(stored, "en", "titleHe", "titleEn")).toBe("Page title");
    expect(stored).not.toHaveProperty("titleEs");
  });

  it("shows Spanish, Portuguese, and Arabic without changing the stored finding", () => {
    expect(pick(stored, "es", "titleHe", "titleEn")).toBe("Título de la página");
    expect(pick(stored, "pt-BR", "titleHe", "titleEn")).toBe("Título da página");
    expect(pick(stored, "ar", "explanationHe", "explanationEn")).toBe("صفحة بلا وسم title.");
    expect(pick(stored, "es", "recommendationHe", "recommendationEn")).toContain("título");
    expect(stored).not.toHaveProperty("titleEs");
  });

  it("covers every catalog title and phrase in three languages", () => {
    expect(Object.keys(FINDING_TITLES)).toHaveLength(56);
    for (const row of Object.values(FINDING_TITLES)) {
      expect(row.es).toBeTruthy();
      expect(row["pt-BR"]).toBeTruthy();
      expect(row.ar).toBeTruthy();
    }
    expect(Object.keys(FINDING_PHRASES).length).toBeGreaterThan(170);
    for (const row of Object.values(FINDING_PHRASES)) {
      expect(row.es).toBeTruthy();
      expect(row["pt-BR"]).toBeTruthy();
      expect(row.ar).toBeTruthy();
    }
  });

  it("translates counted sentences and older system wording", () => {
    expect(phraseFor("Found 12 URLs in sitemaps.", "es")).toBe("Se encontraron 12 URLs en los sitemaps.");
    expect(phraseFor("HTML weight was measured. Largest seen: 2400 bytes.", "ar")).toBe(
      "قِيس حجم HTML. الأكبر الذي ظهر: 2400 بايت.",
    );
    expect(pick(
      { explanationEn: "A title is missing, or there is more than one title." },
      "pt-BR",
      "explanationHe",
      "explanationEn",
    )).toBe("Falta um título, ou há mais de um título.");
    expect(phraseFor("Evidence quoted from the customer site.", "es")).toBe("");
  });
});
