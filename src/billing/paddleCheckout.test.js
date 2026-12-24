import { expect, test } from "vitest";
import {
  capturePaddleWaitFromHash,
  closePaddleOverlay,
  fetchPaddleSignupStatus,
  initializeSandboxPaddle,
  rememberPaddleSignupWait,
  languageFromSearch,
  openPaddleCheckoutFromQuery,
  paddleCheckoutCompletedDoesNotGrantAccess,
  paddleOverlayLocale,
  pollPaddleSignupStatus,
  transactionIdFromSearch,
  waitForPaddleSignupReady,
} from "./paddleCheckout.js";

test("ready without accessToken is not a login grant", async () => {
  const granted = await pollPaddleSignupStatus("txn_01abc", {
    fetchStatus: async () => ({
      ready: true,
      session: false,
      reason: "wait_secret_required",
    }),
    maxAttempts: 2,
    delayMs: 1,
    sleep: async () => {},
  });
  expect(granted.ready).toBe(false);
  expect(granted.grantedByWebhook).toBe(false);
});

test("stores wait secret from hash and sends it as a header, never treating txn as a session", async () => {
  rememberPaddleSignupWait("");
  capturePaddleWaitFromHash("#pw=wait_secret_1");
  let header = "";
  await fetchPaddleSignupStatus("txn_01abc", async (url, init) => {
    header = init && init.headers && init.headers["x-paddle-signup-wait"];
    return { ready: true, session: false, reason: "wait_secret_required" };
  });
  expect(header).toBe("wait_secret_1");
});

test("reads _ptxn transaction ids", () => {
  expect(transactionIdFromSearch("?_ptxn=txn_01abc")).toBe("txn_01abc");
  expect(transactionIdFromSearch("?foo=1")).toBe("");
  expect(transactionIdFromSearch("?_ptxn=live_secret")).toBe("");
});

test("reads site language from lng without treating overlay as grant", () => {
  expect(languageFromSearch("?_ptxn=txn_01abc&lng=he")).toBe("he");
  expect(paddleOverlayLocale("he")).toBe("en");
  expect(paddleOverlayLocale("es")).toBe("es");
  expect(paddleOverlayLocale("ar")).toBe("ar");
  expect(paddleOverlayLocale("pt-BR")).toBe("pt-BR");
  expect(paddleCheckoutCompletedDoesNotGrantAccess()).toBe(true);
});

test("never treats overlay success as entitlement grant", () => {
  expect(paddleCheckoutCompletedDoesNotGrantAccess()).toBe(true);
});

test("refuses live client tokens", async () => {
  const paddle = {
    Environment: { set() {} },
    Initialize() {},
    Checkout: { open() {} },
  };
  const result = await initializeSandboxPaddle(
    { enabled: true, environment: "sandbox", clientToken: "live_nope" },
    paddle
  );
  expect(result).toBe(null);
});

test("initializes sandbox and opens checkout from _ptxn without granting", async () => {
  const calls = [];
  const paddle = {
    Environment: { set(v) { calls.push(["env", v]); } },
    Initialize(cfg) { calls.push(["init", cfg.token, cfg.checkout.settings.locale]); },
    Checkout: {
      open(cfg) { calls.push(["open", cfg.transactionId, cfg.settings.locale]); },
      close() { calls.push(["close"]); },
    },
  };
  const result = await openPaddleCheckoutFromQuery("?_ptxn=txn_01pay&lng=he", {
    fetchConfig: async () => ({
      enabled: true,
      environment: "sandbox",
      clientToken: "test_staging",
    }),
    paddleImpl: paddle,
  });
  expect(calls).toEqual([
    ["env", "sandbox"],
    ["init", "test_staging", "en"],
    ["open", "txn_01pay", "en"],
  ]);
  expect(result.granted).toBe(false);
  expect(result.opened).toBe(true);
});

test("overlay completed callback does not grant and poll waits for webhook token", async () => {
  let overlay = null;
  let closed = 0;
  const paddle = {
    Environment: { set() {} },
    Initialize(cfg) {
      overlay = cfg.eventCallback;
    },
    Checkout: {
      open() {},
      close() {
        closed += 1;
      },
    },
  };
  const opened = await openPaddleCheckoutFromQuery("?_ptxn=txn_01pay", {
    fetchConfig: async () => ({
      enabled: true,
      environment: "sandbox",
      clientToken: "test_staging",
    }),
    paddleImpl: paddle,
    onOverlayCompleted: (payload) => {
      expect(payload.granted).toBe(false);
    },
  });
  expect(opened.granted).toBe(false);
  overlay({ name: "checkout.completed" });
  expect(closed).toBe(1);
  expect(closePaddleOverlay(paddle)).toBe(true);
  const pending = await pollPaddleSignupStatus("txn_01pay", {
    fetchStatus: async () => ({ ready: false, awaitingWebhook: true }),
    maxAttempts: 2,
    delayMs: 1,
    sleep: async () => {},
  });
  expect(pending.ready).toBe(false);
  expect(pending.grantedByWebhook).toBe(false);
  const paid = await pollPaddleSignupStatus("txn_01pay", {
    fetchStatus: async () => ({
      ready: true,
      accessToken: "tok",
      user: { _id: "u1" },
      next: "/business/b1/dashboard",
    }),
    maxAttempts: 1,
    delayMs: 1,
    sleep: async () => {},
  });
  expect(paid.grantedByWebhook).toBe(true);
  expect(paid.ready).toBe(true);
  const recovered = await waitForPaddleSignupReady("txn_01pay", {
    fetchStatus: async () => ({
      ready: true,
      accessToken: "tok",
      user: { _id: "u1", hasAccess: true, billingProvider: "paddle" },
      next: "/business/b1/dashboard",
    }),
    firstDelayMs: 1,
    laterDelayMs: 1,
    maxMs: 50,
    sleep: async () => {},
  });
  expect(recovered.ready).toBe(true);
  expect(recovered.grantedByWebhook).toBe(true);
});
