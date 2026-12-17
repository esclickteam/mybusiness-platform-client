import { describe, expect, it } from "vitest";

import { summarizeLeadFunnel } from "./leadFunnelSummary";

describe("summarizeLeadFunnel", () => {
  it("counts real pipeline stages and ignores empty columns", () => {
    expect(
      summarizeLeadFunnel([
        { key: "new", mapsToStatus: "new", count: 4 },
        { key: "talking", mapsToStatus: "contacted", count: 2 },
        { key: "won", mapsToStatus: "converted", count: 1 },
        { key: "lost", mapsToStatus: "lost", count: 3 },
      ])
    ).toEqual({ total: 10, fresh: 4, progress: 2, converted: 1 });
  });
});