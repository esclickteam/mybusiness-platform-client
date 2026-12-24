import test from "node:test";
import assert from "node:assert/strict";
import {
  initializeSandboxPaddle,
  languageFromSearch,
  openPaddleCheckoutFromQuery,
  paddleCheckoutCompletedDoesNotGrantAccess,
  paddleOverlayLocale,
  pollPaddleSignupStatus,
  transactionIdFromSearch,
} from "./paddleCheckout.js";

test("reads _ptxn transaction ids", () => {
  assert.equal(transactionIdFromSearch("?_ptxn=txn_01abc"), "txn_01abc");
  assert.equal(transactionIdFromSearch("?foo=1"), "");
  assert.equal(transactionIdFromSearch("?_ptxn=live_secret"), "");
});

test("reads site language from lng without treating overlay as grant", () => {
  assert.equal(languageFromSearch("?_ptxn=txn_01abc&lng=he"), "he");
  assert.equal(paddleOverlayLocale("he"), "en");
  assert.equal(paddleOverlayLocale("es"), "es");
  assert.equal(paddleOverlayLocale("ar"), "ar");
  assert.equal(paddleOverlayLocale("pt-BR"), "pt-BR");
  assert.equal(paddleCheckoutCompletedDoesNotGrantAccess(), true);
});

test("never treats overlay success as entitlement grant", () => {
  assert.equal(paddleCheckoutCompletedDoesNotGrantAccess(), true);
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
  assert.equal(result, null);
});

test("initializes sandbox and opens checkout from _ptxn without granting", async () => {
  const calls = [];
  const paddle = {
    Environment: { set(v) { calls.push(["env", v]); } },
    Initialize(cfg) { calls.push(["init", cfg.token, cfg.checkout.settings.locale]); },
    Checkout: { open(cfg) { calls.push(["open", cfg.transactionId, cfg.settings.locale]); } },
  };
  const result = await openPaddleCheckoutFromQuery("?_ptxn=txn_01pay&lng=he", {
    fetchConfig: async () => ({
      enabled: true,
      environment: "sandbox",
      clientToken: "test_staging",
    }),
    paddleImpl: paddle,
  });
  assert.deepEqual(calls, [
    ["env", "sandbox"],
    ["init", "test_staging", "en"],
    ["open", "txn_01pay", "en"],
  ]);
  assert.equal(result.granted, false);
  assert.equal(result.opened, true);
});

test("overlay completed callback does not grant and poll waits for webhook token", async () => {
  let overlay = null;
  const paddle = {
    Environment: { set() {} },
    Initialize(cfg) {
      overlay = cfg.eventCallback;
    },
    Checkout: { open() {} },
  };
  const opened = await openPaddleCheckoutFromQuery("?_ptxn=txn_01pay", {
    fetchConfig: async () => ({
      enabled: true,
      environment: "sandbox",
      clientToken: "test_staging",
    }),
    paddleImpl: paddle,
    onOverlayCompleted: (payload) => {
      assert.equal(payload.granted, false);
    },
  });
  assert.equal(opened.granted, false);
  overlay({ name: "checkout.completed" });
  const pending = await pollPaddleSignupStatus("txn_01pay", {
    fetchStatus: async () => ({ ready: false, awaitingWebhook: true }),
    maxAttempts: 2,
    delayMs: 1,
    sleep: async () => {},
  });
  assert.equal(pending.ready, false);
  assert.equal(pending.grantedByWebhook, false);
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
  assert.equal(paid.grantedByWebhook, true);
  assert.equal(paid.ready, true);
});
