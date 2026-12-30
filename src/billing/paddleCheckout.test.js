import test from "node:test";
import assert from "node:assert/strict";
import {
  initializeSandboxPaddle,
  openPaddleCheckoutFromQuery,
  paddleCheckoutCompletedDoesNotGrantAccess,
  transactionIdFromSearch,
} from "./paddleCheckout.js";

test("reads _ptxn transaction ids", () => {
  assert.equal(transactionIdFromSearch("?_ptxn=txn_01abc"), "txn_01abc");
  assert.equal(transactionIdFromSearch("?foo=1"), "");
  assert.equal(transactionIdFromSearch("?_ptxn=live_secret"), "");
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
    Initialize(cfg) { calls.push(["init", cfg.token]); },
    Checkout: { open(cfg) { calls.push(["open", cfg.transactionId]); } },
  };
  const result = await openPaddleCheckoutFromQuery("?_ptxn=txn_01pay", {
    fetchConfig: async () => ({
      enabled: true,
      environment: "sandbox",
      clientToken: "test_staging",
    }),
    paddleImpl: paddle,
  });
  assert.deepEqual(calls, [
    ["env", "sandbox"],
    ["init", "test_staging"],
    ["open", "txn_01pay"],
  ]);
  assert.equal(result.granted, false);
  assert.equal(result.opened, true);
});
