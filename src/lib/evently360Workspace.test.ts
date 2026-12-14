import { describe, expect, it } from "vitest";

import {
  EVENTLY_360_BUSINESS_ID,
  isEvently360WhatsappWorkspace,
} from "./evently360Workspace";

describe("isEvently360WhatsappWorkspace", () => {
  it("follows the existing business id after a rename", () => {
    expect(isEvently360WhatsappWorkspace(EVENTLY_360_BUSINESS_ID)).toBe(true);
    expect(
      isEvently360WhatsappWorkspace("other-business", {
        businessId: "other-business",
      })
    ).toBe(false);
    expect(
      isEvently360WhatsappWorkspace(null, {
        businessId: EVENTLY_360_BUSINESS_ID,
        whatsappOnlyWorkspace: true,
      })
    ).toBe(true);
  });

  it("does not restrict another business or the Bizuply workspace", () => {
    expect(isEvently360WhatsappWorkspace("6a452720016d081ad1d6e328")).toBe(false);
    expect(
      isEvently360WhatsappWorkspace(EVENTLY_360_BUSINESS_ID, {
        internalBizuplyWorkspace: true,
      })
    ).toBe(false);
  });
});
