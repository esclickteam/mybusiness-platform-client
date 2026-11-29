/**
 * Credential-session gate.
 *
 * Explicit logout and irrevocable session invalidation stop authenticated
 * work before another request can leave the browser. Anonymous and login
 * calls stay available so a signed-out visit can continue.
 */

export const SESSION_END_EVENT = "bizuply:session-ended";
export const LOGOUT_STORAGE_KEY = "bizuply:explicitLogoutAt";

let generation = 1;
let credentialed = true;
let ending = false;
let abortController = new AbortController();
let queryClient = null;
const sockets = new Set();
const sources = new Set();

export function sessionGeneration() {
  return generation;
}

export function sessionAbortSignal() {
  return abortController.signal;
}

export function isCredentialSessionOpen() {
  return credentialed && !ending;
}

export function registerSessionQueryClient(client) {
  queryClient = client;
}

export function trackSessionSocket(socket) {
  if (!socket) return () => {};
  sockets.add(socket);
  return () => sockets.delete(socket);
}

export function trackEventSource(source) {
  if (!source) return () => {};
  sources.add(source);
  return () => sources.delete(source);
}

function replaceAbortController() {
  try {
    abortController.abort();
  } catch {
    /* already aborted */
  }
  abortController = new AbortController();
}

function closeRealtime() {
  for (const socket of sockets) {
    try {
      if (socket.io?.reconnection) socket.io.reconnection(false);
      socket.disconnect?.();
    } catch {
      /* ignore */
    }
  }
  sockets.clear();
  for (const source of sources) {
    try {
      source.close?.();
    } catch {
      /* ignore */
    }
  }
  sources.clear();
}

function haltQueries() {
  if (!queryClient) return;
  try {
    void queryClient.cancelQueries();
  } catch {
    /* ignore */
  }
  try {
    queryClient.clear();
  } catch {
    /* ignore */
  }
}

export function beginCredentialShutdown({ broadcast = true } = {}) {
  generation += 1;
  ending = true;
  credentialed = false;
  replaceAbortController();
  closeRealtime();
  haltQueries();
  try {
    window.dispatchEvent(
      new CustomEvent(SESSION_END_EVENT, { detail: { generation } })
    );
  } catch {
    /* ignore */
  }
  if (broadcast) {
    try {
      localStorage.setItem(LOGOUT_STORAGE_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  }
  return generation;
}

export function finishCredentialShutdown() {
  ending = false;
  credentialed = false;
}

export function openCredentialSession() {
  generation += 1;
  ending = false;
  credentialed = true;
  abortController = new AbortController();
  try {
    localStorage.removeItem(LOGOUT_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

const AUTH_ENTRY = /\/auth\/(login|register|staff-login|logout)(?:\?|$)/;

export function requestBlockedBySession(url) {
  const path = String(url || "");
  if (AUTH_ENTRY.test(path)) return false;
  if (path.includes("/public/") || path.includes("/search-visibility/preview")) return false;
  if (ending) return true;
  if (credentialed) return false;
  return /\/(auth\/me|auth\/refresh-token|admin\/|business\/|staff\/|partner\/|marketer\/|search-visibility|notifications|softphone|billing|crm)/.test(
    path
  );
}

export function bindCredentialShutdown(onShutdown) {
  if (typeof window === "undefined") return () => {};

  const onStorage = (event) => {
    if (event.key !== LOGOUT_STORAGE_KEY || !event.newValue) return;
    beginCredentialShutdown({ broadcast: false });
    finishCredentialShutdown();
    try {
      onShutdown?.();
    } catch {
      /* ignore */
    }
  };

  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

export const __sessionGateTestUtils = {
  reset() {
    generation = 1;
    credentialed = true;
    ending = false;
    abortController = new AbortController();
    queryClient = null;
    sockets.clear();
    sources.clear();
    try {
      localStorage.removeItem(LOGOUT_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  },
};
