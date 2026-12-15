import { describe, expect, it } from "vitest";
import { leadFormListPageId, usableFacebookPageId } from "./leadFormPage";

describe("lead form page selection", () => {
  it("skips placeholder page ids", () => {
    expect(usableFacebookPageId("page_1", "", "998877")).toBe("998877");
    expect(usableFacebookPageId("page_showcase_demo")).toBe("");
  });

  it("loads instant forms for the page selected on the ad", () => {
    expect(
      leadFormListPageId({
        usesInstantForms: true,
        adPageId: "222",
        adSetPageId: "111",
        connectedPageId: "333",
      })
    ).toBe("222");
  });

  it("falls through when the ad page is still a placeholder", () => {
    expect(
      leadFormListPageId({
        usesInstantForms: true,
        adPageId: "page_1",
        adSetPageId: "111",
      })
    ).toBe("111");
  });
});
