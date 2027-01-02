import { describe, it, expect, beforeEach } from "vitest";
import {
  abortAuthRefreshPipeline,
  isAccessTokenExpired,
  isBillingReturnSearch,
  isHardRefreshFailure,
  isTransientRefreshFailure,
  shouldAttemptRefresh,
} from "./tokenRefresh";

function makeToken(expInSeconds) {
  const payload = { exp: expInSeconds };
  const base64 = (obj) =>
    Buffer.from(JSON.stringify(obj)).toString("base64url");
  return `${base64({ alg: "HS256" })}.${base64(payload)}.signature`;
}

describe("isAccessTokenExpired", () => {
  it("returns true when there is no token", () => {
    expect(isAccessTokenExpired(null)).toBe(true);
    expect(isAccessTokenExpired(undefined)).toBe(true);
  });

  it("returns true for an already-expired token", () => {
    const pastExp = Math.floor(Date.now() / 1000) - 60;
    expect(isAccessTokenExpired(makeToken(pastExp))).toBe(true);
  });

  it("returns false for a token that is still valid", () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    expect(isAccessTokenExpired(makeToken(futureExp))).toBe(false);
  });

  it("returns true for a malformed token", () => {
    expect(isAccessTokenExpired("not-a-real-token")).toBe(true);
  });
});

describe("session-invalid hard refresh failures", () => {
  it("treats SESSION_REVOKED and AUTH_VERSION_MISMATCH as hard failures", () => {
    expect(isHardRefreshFailure({ code: "SESSION_REVOKED" })).toBe(true);
    expect(isHardRefreshFailure({ code: "AUTH_VERSION_MISMATCH" })).toBe(true);
    expect(
      isHardRefreshFailure({ response: { data: { code: "TOKEN_EXPIRED" } } })
    ).toBe(false);
  });

  it("treats network and 503 refresh failures as transient", () => {
    expect(isTransientRefreshFailure({ code: "NETWORK_ERROR", message: "Network error" })).toBe(true);
    expect(isTransientRefreshFailure({ response: { status: 503, data: { code: "REFRESH_UNAVAILABLE" } } })).toBe(true);
    expect(isTransientRefreshFailure({ code: "NO_REFRESH_TOKEN" })).toBe(false);
    expect(isHardRefreshFailure({ code: "NO_REFRESH_TOKEN" })).toBe(true);
  });

  it("abortAuthRefreshPipeline clears the access token", () => {
    localStorage.setItem("token", "abc");
    abortAuthRefreshPipeline();
    expect(localStorage.getItem("token")).toBeNull();
  });
});

describe("billing return refresh gate", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    document.cookie = "bizuply_session=; Path=/; Max-Age=0";
  });

  it("detects portal/plugin billing return query params", () => {
    expect(isBillingReturnSearch("?portalBilling=success&section=plugins")).toBe(
      true
    );
    expect(isBillingReturnSearch("?pluginBilling=cancel")).toBe(true);
    expect(isBillingReturnSearch("?section=plugins")).toBe(false);
  });

  it("allows refresh attempt on Stripe return without local token", () => {
    window.history.replaceState(
      {},
      "",
      "/business/x/dashboard/website/sites/y/manage?section=plugins&portalBilling=success"
    );
    expect(shouldAttemptRefresh()).toBe(true);
  });

  it("does not refresh for anonymous visits", () => {
    window.history.replaceState({}, "", "/login");
    expect(shouldAttemptRefresh()).toBe(false);
  });

  it("restores the session on a successful Google or Microsoft return", () => {
    window.history.replaceState({}, "", "/login?oauth=success");
    expect(shouldAttemptRefresh()).toBe(true);
  });

  it("refreshes when a session hint survives without a local access token", () => {
    document.cookie = "bizuply_session=1; Path=/";
    expect(shouldAttemptRefresh()).toBe(true);
  });
});
