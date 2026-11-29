import { describe, expect, it } from "vitest";
import en from "./en.json";
import he from "./he.json";
import es from "./es.json";
import pt from "./pt-BR.json";
import ar from "./ar.json";
import registry from "./subprocessors.registry.json";
import { registryDisplay } from "./registryDisplay";

const packs = [en, he, es, pt, ar];
const ids = ["partner", "dpa", "subprocessors", "transfers", "use", "ai", "subscriptions"];

describe("legal annex", () => {
  it("keeps the same documents and the catalog figures in every language", () => {
    for (const pack of packs) {
      expect(Object.keys(pack.docs)).toEqual(ids);
      const text = JSON.stringify(pack.docs);
      for (const token of ["499", "5,000", "10", "30", "35", "40", "99", "990", "49", "129", "support@bizuply.com"]) {
        expect(text).toContain(token);
      }
      expect(text).toContain("Lemon Squeezy");
      expect(text).toContain("Bizuply LLC");
    }
  });

  it("shows the subprocessors table in the page language", () => {
    for (const row of registry.rows) {
      expect(registryDisplay("en", row).service).toBe(row.service);
      for (const language of ["he", "es", "pt-BR", "ar"]) {
        const shown = registryDisplay(language, row);
        expect(shown.service).not.toBe(row.service);
        expect(shown.status).not.toBe(row.status);
        expect(shown.region).not.toBe(row.region);
      }
    }
  });

  it("does not treat a public vendor page as a signed acceptance or a known region", () => {
    expect(registry.rows.length).toBeGreaterThan(0);
    for (const row of registry.rows) {
      expect(row.status).not.toBe("PASS");
      expect(row.region.toLowerCase()).not.toContain("united states only");
      expect(row.dpa).toMatch(/^https:\/\//);
    }
  });
});
