const PADDLE_JS_SRC = "https://cdn.paddle.com/paddle/v2/paddle.js";

export function transactionIdFromSearch(search) {
  const params = new URLSearchParams(String(search || "").replace(/^\?/, ""));
  const raw = String(params.get("_ptxn") || "").trim();
  return raw.startsWith("txn_") ? raw : "";
}

export function paddleCheckoutCompletedDoesNotGrantAccess() {
  return true;
}

function loadPaddleScript() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.Paddle) return Promise.resolve(window.Paddle);
  const existing = document.querySelector(`script[src="${PADDLE_JS_SRC}"]`);
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve(window.Paddle), { once: true });
      existing.addEventListener("error", () => reject(new Error("paddle_js_load_failed")), {
        once: true,
      });
    });
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = PADDLE_JS_SRC;
    script.async = true;
    script.onload = () => resolve(window.Paddle);
    script.onerror = () => reject(new Error("paddle_js_load_failed"));
    document.head.appendChild(script);
  });
}

export async function fetchPaddleJsConfig(fetcher) {
  const fn =
    fetcher ||
    ((url) =>
      fetch(url, { credentials: "include" }).then((res) => {
        if (!res.ok) throw new Error("paddle_config_failed");
        return res.json();
      }));
  return fn("/api/paddle/js-config");
}

export async function initializeSandboxPaddle(config, paddleImpl) {
  if (!config || !config.enabled) return null;
  if (config.environment !== "sandbox") return null;
  const token = String(config.clientToken || "");
  if (!token.startsWith("test_")) return null;
  const Paddle = paddleImpl || (await loadPaddleScript());
  if (!Paddle) return null;
  if (typeof Paddle.Environment?.set === "function") {
    Paddle.Environment.set("sandbox");
  }
  Paddle.Initialize({
    token,
    checkout: {
      settings: {
        displayMode: "overlay",
        theme: "light",
      },
    },
  });
  return Paddle;
}

export async function openPaddleCheckoutFromQuery(search, { fetchConfig, paddleImpl } = {}) {
  const transactionId = transactionIdFromSearch(search);
  const config = await fetchPaddleJsConfig(fetchConfig);
  const Paddle = await initializeSandboxPaddle(config, paddleImpl);
  if (!Paddle) return { opened: false, granted: false, reason: "paddle_unavailable" };
  if (transactionId && typeof Paddle.Checkout?.open === "function") {
    Paddle.Checkout.open({ transactionId });
  }
  return {
    opened: Boolean(transactionId),
    granted: false,
    transactionId,
    environment: "sandbox",
  };
}
