import { browserHostname, resolveApiBaseUrl } from "../apiBaseUrl.js";

const PADDLE_JS_SRC = "https://cdn.paddle.com/paddle/v2/paddle.js";

export function transactionIdFromSearch(search) {
  const params = new URLSearchParams(String(search || "").replace(/^\?/, ""));
  const raw = String(params.get("_ptxn") || "").trim();
  return raw.startsWith("txn_") ? raw : "";
}

export function languageFromSearch(search) {
  const params = new URLSearchParams(String(search || "").replace(/^\?/, ""));
  return String(params.get("lng") || "").trim();
}

const PADDLE_WAIT_STORAGE = "bizuply_paddle_signup_wait";

export function rememberPaddleSignupWait(token) {
  const value = String(token || "").trim();
  if (!value || typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(PADDLE_WAIT_STORAGE, value);
  } catch {
    /* private mode */
  }
}

export function readPaddleSignupWait() {
  try {
    return String(sessionStorage.getItem(PADDLE_WAIT_STORAGE) || "").trim();
  } catch {
    return "";
  }
}

export function capturePaddleWaitFromHash(hash) {
  const raw = String(hash || "").replace(/^#/, "");
  if (!raw) return "";
  const params = new URLSearchParams(raw);
  const token = String(params.get("pw") || "").trim();
  if (token) rememberPaddleSignupWait(token);
  return token;
}

/** Paddle overlay locales. Hebrew is not in Paddle.js; keep the Bizuply page in he. */
export function paddleOverlayLocale(language) {
  const lang = String(language || "").trim();
  if (lang === "es") return "es";
  if (lang === "ar") return "ar";
  if (lang === "pt-BR" || lang === "pt-br") return "pt-BR";
  if (lang === "en") return "en";
  return "en";
}

export function paddleCheckoutCompletedDoesNotGrantAccess() {
  return true;
}

function viteEnv(key) {
  try {
    return (import.meta.env && import.meta.env[key]) || "";
  } catch {
    return "";
  }
}

export function paddleApiUrl(path) {
  const base = resolveApiBaseUrl({
    envApiUrl: viteEnv("VITE_API_URL"),
    mode: viteEnv("MODE"),
    hostname: typeof window !== "undefined" ? browserHostname() : "",
  }).replace(/\/+$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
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
  return fn(paddleApiUrl("/paddle/js-config"));
}

export async function fetchPaddleSignupStatus(txn, fetcher) {
  const id = String(txn || "").trim();
  if (!id.startsWith("txn_")) return { ready: false, reason: "bad_txn" };
  const wait = readPaddleSignupWait();
  const qs = new URLSearchParams({ txn: id });
  if (wait) qs.set("wait", wait);
  const init = { credentials: "include" };
  const fn =
    fetcher ||
    ((url, opts) =>
      fetch(url, opts).then((res) => {
        if (!res.ok) throw new Error("paddle_status_failed");
        return res.json();
      }));
  return fn(paddleApiUrl(`/paddle/signup-status?${qs.toString()}`), init);
}

export function closePaddleOverlay(paddleImpl) {
  try {
    const Paddle =
      paddleImpl || (typeof window !== "undefined" ? window.Paddle : null);
    if (Paddle && Paddle.Checkout && typeof Paddle.Checkout.close === "function") {
      Paddle.Checkout.close();
      return true;
    }
  } catch {
    /* overlay close is best-effort */
  }
  return false;
}

export async function pollPaddleSignupStatus(
  txn,
  { fetchStatus, maxAttempts = 45, delayMs = 1500, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}
) {
  for (let i = 0; i < maxAttempts; i++) {
    const data = await fetchPaddleSignupStatus(txn, fetchStatus);
    if (data && data.ready === true && data.accessToken) {
      return { ...data, grantedByWebhook: true };
    }
    if (i < maxAttempts - 1) await sleep(delayMs);
  }
  return { ready: false, grantedByWebhook: false };
}

export async function waitForPaddleSignupReady(
  txn,
  {
    fetchStatus = undefined,
    sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
    signal = null,
    firstWave = 45,
    firstDelayMs = 1500,
    laterDelayMs = 3000,
    maxMs = 8 * 60 * 1000,
    onTick = undefined,
  } = {}
) {
  const started = Date.now();
  let i = 0;
  while (Date.now() - started < maxMs) {
    if (signal && signal.aborted) return { ready: false, aborted: true, grantedByWebhook: false };
    let data;
    try {
      data = await fetchPaddleSignupStatus(txn, fetchStatus);
    } catch {
      data = { ready: false, reason: "status_failed" };
    }
    if (typeof onTick === "function") onTick({ attempt: i, delayed: i >= firstWave, data });
    if (data && data.ready === true && data.accessToken) {
      return { ...data, grantedByWebhook: true };
    }
    i += 1;
    const delay = i < firstWave ? firstDelayMs : laterDelayMs;
    await sleep(delay);
  }
  return { ready: false, grantedByWebhook: false, timedOut: true };
}

export async function initializeSandboxPaddle(config, paddleImpl, { language, onOverlayCompleted } = {}) {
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
    eventCallback(event) {
      const name = String((event && (event.name || event.event || event.type)) || "");
      if (name === "checkout.completed" || name === "checkout.payment.completed") {
        closePaddleOverlay(Paddle);
        if (typeof onOverlayCompleted === "function") {
          onOverlayCompleted({ granted: false, event: name });
        }
      }
    },
    checkout: {
      settings: {
        displayMode: "overlay",
        theme: "light",
        locale: paddleOverlayLocale(language),
        allowLogout: false,
      },
    },
  });
  return Paddle;
}

export async function openPaddleCheckoutFromQuery(search, { fetchConfig, paddleImpl, onOverlayCompleted } = {}) {
  const transactionId = transactionIdFromSearch(search);
  const language = languageFromSearch(search);
  const config = await fetchPaddleJsConfig(fetchConfig);
  const Paddle = await initializeSandboxPaddle(config, paddleImpl, {
    language,
    onOverlayCompleted,
  });
  if (!Paddle) return { opened: false, granted: false, reason: "paddle_unavailable" };
  if (transactionId && typeof Paddle.Checkout?.open === "function") {
    Paddle.Checkout.open({
      transactionId,
      settings: {
        locale: paddleOverlayLocale(language),
      },
    });
  }
  return {
    opened: Boolean(transactionId),
    granted: false,
    transactionId,
    language,
    overlayLocale: paddleOverlayLocale(language),
    environment: "sandbox",
  };
}
