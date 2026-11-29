import { describe, expect, it } from "vitest";
import { adminSoftphoneAllowed, staffSoftphoneAllowed } from "./softphoneAccess";

describe("softphone permission gate", () => {
  it("does not start the admin softphone for a business account", () => {
    expect(adminSoftphoneAllowed({ role: "business" }, true)).toBe(false);
    expect(
      adminSoftphoneAllowed(
        { role: "business", impersonatedBy: "stale-admin" },
        true
      )
    ).toBe(false);
    expect(adminSoftphoneAllowed({ role: "admin" }, false)).toBe(false);
  });

  it("allows an admin and an admin impersonation after auth", () => {
    expect(adminSoftphoneAllowed({ role: "admin" }, true)).toBe(true);
    expect(
      adminSoftphoneAllowed(
        {
          role: "business",
          impersonatedBy: "admin-1",
          impersonatorRole: "admin",
        },
        true
      )
    ).toBe(true);
    expect(
      adminSoftphoneAllowed(
        {
          role: "business",
          impersonatedBy: "marketer-1",
          impersonatorRole: "marketer",
        },
        true
      )
    ).toBe(false);
  });

  it("allows staff only for worker and manager", () => {
    expect(staffSoftphoneAllowed({ role: "worker" }, true)).toBe(true);
    expect(staffSoftphoneAllowed({ role: "manager" }, true)).toBe(true);
    expect(staffSoftphoneAllowed({ role: "business" }, true)).toBe(false);
    expect(staffSoftphoneAllowed({ role: "admin" }, true)).toBe(false);
    expect(staffSoftphoneAllowed({ role: "worker" }, false)).toBe(false);
  });
});