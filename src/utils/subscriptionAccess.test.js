import { describe, expect, it } from "vitest";
import {
  computeSubscriptionAccess,
  isLivePlatformSubscription,
  isPurchaseMarketingPath,
} from "./subscriptionAccess.js";

const future = new Date(Date.now() + 86400000);

describe("subscriptionAccess", () => {
  it("does not treat overlay or Paddle ids as access", () => {
    expect(
      computeSubscriptionAccess({
        hasPaid: false,
        billingProvider: "paddle",
        paddleSubscriptionId: "sub_01abc",
        subscriptionPlan: "monthly",
      }).hasAccess
    ).toBe(false);
    expect(
      isLivePlatformSubscription({
        hasPaid: false,
        paddleCustomerId: "ctm_01abc",
      })
    ).toBe(false);
  });

  it("grants access from server hasPaid for a live Paddle plan", () => {
    const access = computeSubscriptionAccess({
      hasPaid: true,
      paymentStatus: "none",
      subscriptionStatus: "active",
      billingProvider: "paddle",
      subscriptionPlan: "monthly",
    });
    expect(access.hasPaid).toBe(true);
    expect(access.hasAccess).toBe(true);
  });

  it("still treats paymentStatus active as paid", () => {
    expect(
      computeSubscriptionAccess({
        paymentStatus: "active",
        subscriptionStart: new Date(Date.now() - 1000),
        subscriptionEnd: future,
      }).hasAccess
    ).toBe(true);
  });

  it("treats locale pricing paths as purchase marketing pages", () => {
    expect(isPurchaseMarketingPath("/he/pricing")).toBe(true);
    expect(isPurchaseMarketingPath("/checkout")).toBe(true);
  });
});
