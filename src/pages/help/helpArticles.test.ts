import { describe, expect, it } from "vitest";
import { HELP_ARTICLES } from "./library/articles";
import { HELP_LOCALES } from "./library/types";
import { PRODUCT_HELP_CATEGORY_ORDER, visibleProductHelp } from "./productHelpAccess";

const FORBIDDEN = /יועץ העסקי|business advisor|יצירת קמפיין באמצעות|AI campaign creation|create-ai/i;

describe("help knowledge articles", () => {
  const categories = visibleProductHelp({
    enabledModules: null,
    internalBizuplyWorkspace: true,
    businessId: "biz-internal",
  });

  it("covers every visible guide in five languages", () => {
    const ids = categories.flatMap((category) =>
      category.guides.map((guide) => `${category.id}/${guide.id}`)
    );
    expect(ids).toHaveLength(44);
    expect(new Set(ids).size).toBe(44);
    expect(ids.some((id) => id.startsWith("websites/"))).toBe(false);
    for (const id of ids) {
      for (const locale of HELP_LOCALES) {
        const copy = HELP_ARTICLES[id]?.[locale];
        expect(copy?.title.length, id).toBeGreaterThan(4);
        expect(copy?.steps.length, `${id} ${locale}`).toBeGreaterThanOrEqual(2);
        expect(copy?.faq.length, id).toBeGreaterThanOrEqual(2);
        expect(copy?.before.length, id).toBeGreaterThan(0);
        expect(FORBIDDEN.test(JSON.stringify(copy)), `${id} ${locale}`).toBe(false);
        if (locale !== "he") {
          expect(JSON.stringify(copy), `${id} ${locale}`).not.toMatch(/[\u0590-\u05FF]/);
        }
      }
    }
  });

  it("keeps the visible categories in order", () => {
    expect(categories.map((category) => category.id)).toEqual([...PRODUCT_HELP_CATEGORY_ORDER]);
  });
});
