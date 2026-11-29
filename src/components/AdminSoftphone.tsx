import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Delete,
  Grid3X3,
  History,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Phone,
  PhoneCall,
  PhoneIncoming,
  PhoneMissed,
  PhoneOff,
  Play,
  Search,
  Volume2,
  VolumeX,
  UserRound,
  X,
  BellRing,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import API from "../api";
import { useAuth } from "../context/AuthContext";
import {
  ADMIN_FLOATING_PANEL_CLASS,
  ADMIN_MOBILE_BACKDROP_CLASS,
} from "../utils/adminResponsive";
import {
  clearActiveSoftphoneCall,
  consumePendingSoftphoneDial,
  consumeSoftphoneAnswerRequest,
  consumeSoftphoneRejectRequest,
  formatCallDuration,
  formatDisplayPhone,
  getAdminSoftphoneState,
  patchActiveSoftphoneCall,
  presentIncomingSoftphoneCall,
  requestSoftphoneAnswer,
  requestSoftphoneReject,
  setActiveSoftphoneCall,
  setSoftphoneOpen,
  subscribeAdminSoftphone,
  toggleSoftphoneOpen,
  type SoftphoneMode,
} from "../utils/adminSoftphoneStore";
import { startHoldMusic, stopHoldMusic } from "../utils/softphoneHoldMusic";
import {
  assertMicrophoneNotDenied,
  ensureMicrophoneAccess,
  markMicrophoneGranted,
} from "../utils/softphoneMicrophone";
import {
  buildTelnyxOutboundInvite,
  isE164,
  isLiveCallStatus,
  normalizeDialNumber,
  outboundUpdateFromTelnyxState,
  sanitizeDialInput,
  telnyxLegIsOngoing,
} from "../utils/softphoneDial";

type SoftphoneTab = "dial" | "contacts" | "history";

type SoftphoneContact = {
  id: string;
  name: string;
  phone: string;
  subtitle?: string;
  source: string;
  refId?: string;
};

type SoftphoneCallLog = {
  _id: string;
  toNumber: string;
  fromNumber?: string;
  contactName?: string;
  contactSource?: string;
  direction?: "outbound" | "inbound";
  status: string;
  mode?: SoftphoneMode;
  durationSec?: number;
  createdAt?: string;
};

type SoftphoneProvider = "telnyx" | "twilio" | "none";

type SoftphoneStatus = {
  mode: SoftphoneMode;
  voipReady: boolean;
  provider?: SoftphoneProvider;
  callerId?: string | null;
  message?: string;
};

type SoftphoneAuthPayload = {
  provider?: SoftphoneProvider;
  authType?: string;
  /** Telnyx short-lived JWT — never persist to localStorage/sessionStorage. */
  login_token?: string;
  /** Twilio Voice JWT (legacy fallback). */
  token?: string;
  expiresIn?: number;
  callerId?: string;
  callerNumber?: string;
  fromNumber?: string;
};


function isTelnyxInboundCall(call: any, notification: any) {
  const direction = String(
    call?.direction || notification?.direction || notification?.call?.direction || ""
  ).toLowerCase();
  if (direction === "outbound" || direction === "outgoing") return false;
  if (call && telnyxCall && call === telnyxCall) return false;
  const current = getAdminSoftphoneState().activeCall;
  if (current?.direction === "outbound" && current.status !== "incoming") {
    return false;
  }
  return direction === "inbound" || direction === "incoming";
}

function friendlyCallError(err: any) {
  const raw = String(err?.message || err?.cause || err?.error?.message || "");
  if (/password|sip_password|api[_-]?key|login_token|bearer\s/i.test(raw)) {
    return "לא הצלחנו להשלים את השיחה";
  }
  const code = String(
    err?.code || err?.error?.code || err?.causeCode || ""
  ).toLowerCase();
  const blob = `${code} ${raw}`.toLowerCase();
  if (
    blob.includes("notallowed") ||
    blob.includes("permission") ||
    blob.includes("mic") ||
    code === "mic_denied"
  ) {
    return "אפשרו גישה למיקרופון בדפדפן כדי להתקשר";
  }
  if (
    blob.includes("invalid number") ||
    blob.includes("unallocated") ||
    blob.includes("invalid_phone")
  ) {
    return "מספר הטלפון אינו תקין";
  }
  if (blob.includes("caller") || blob.includes("origination")) {
    return "השיחה נדחתה בגלל מספר היוצא. נסו שוב.";
  }
  if (
    blob.includes("destination") ||
    blob.includes("restricted") ||
    blob.includes("forbidden")
  ) {
    return "לא ניתן להתקשר ליעד הזה";
  }
  if (
    blob.includes("websocket") ||
    blob.includes("socket") ||
    blob.includes("timeout") ||
    blob.includes("network")
  ) {
    return "החיבור לשיחה נכשל. בדקו את הרשת ונסו שוב.";
  }
  if (blob.includes("auth") || blob.includes("login") || blob.includes("401")) {
    return "לא הצלחנו לאמת את השיחה. רעננו את הדף ונסו שוב.";
  }
  return "לא הצלחנו להשלים את השיחה";
}

function diagnosticCodeForError(err: any) {
  const text = friendlyCallError(err);
  if (text.includes("מיקרופון")) return "microphone_permission_failure";
  if (text.includes("אינו תקין")) return "invalid_phone_number";
  if (text.includes("היוצא")) return "caller_id_rejected";
  if (text.includes("ליעד")) return "destination_restricted";
  if (text.includes("הרשת")) return "webrtc_connection_failure";
  if (text.includes("לאמת")) return "webrtc_auth_failure";
  return "telnyx_http_error";
}

function reportClientDiagnostic(code: string, detail?: string) {
  const safe = String(detail || "")
    .replace(/bearer\s+\S+/gi, "")
    .replace(/login_token[=:]\S+/gi, "")
    .slice(0, 180);
  void API.post("/admin/softphone/diagnostics", { code, detail: safe }).catch(
    () => {}
  );
}

function notePresenceForbidden() {
  presencePermitted = false;
  if (presenceTimer != null) {
    window.clearInterval(presenceTimer);
    presenceTimer = null;
  }
}

function reportPresence(
  status: "ready" | "busy" | "offline" | "background",
  keepalive = false
) {
  if (!presencePermitted) return;
  if (keepalive) {
    try {
      const base = String(API.defaults?.baseURL || "");
      const auth = API.defaults?.headers?.common?.Authorization;
      void fetch(`${base}/admin/softphone/presence`, {
        method: "POST",
        keepalive: true,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(auth ? { Authorization: String(auth) } : {}),
        },
        body: JSON.stringify({ status }),
      }).then((res) => {
        if (res.status === 403) notePresenceForbidden();
      }).catch(() => {});
      return;
    } catch {
      /* fall through */
    }
  }
  void API.post("/admin/softphone/presence", { status }).catch((err: { status?: number; response?: { status?: number } }) => {
    if (err?.status === 403 || err?.response?.status === 403) notePresenceForbidden();
  });
}

function readTelnyxIds(call: any) {
  const ids = call?.telnyxIDs || {};
  const callControlId = String(
    ids.telnyxCallControlId || ids.callControlId || call?.id || ""
  ).trim();
  const sessionId = String(ids.telnyxSessionId || ids.telnyxSessionID || "").trim();
  return {
    telnyxCallId: callControlId,
    telnyxSessionId: sessionId,
    telnyxCallControlId: callControlId,
    twilioCallSid: callControlId,
  };
}

const KEYPAD: Array<{ digit: string; letters: string }> = [
  { digit: "1", letters: "" },
  { digit: "2", letters: "ABC" },
  { digit: "3", letters: "DEF" },
  { digit: "4", letters: "GHI" },
  { digit: "5", letters: "JKL" },
  { digit: "6", letters: "MNO" },
  { digit: "7", letters: "PQRS" },
  { digit: "8", letters: "TUV" },
  { digit: "9", letters: "WXYZ" },
  { digit: "*", letters: "" },
  { digit: "0", letters: "+" },
  { digit: "#", letters: "" },
];

const SOURCE_LABEL: Record<string, string> = {
  customer: "לקוח",
  "early-access": "הרשמה מוקדמת",
  user: "משתמש",
  business: "עסק",
  manual: "ידני",
};

function useSoftphoneState() {
  return useSyncExternalStore(
    subscribeAdminSoftphone,
    getAdminSoftphoneState,
    getAdminSoftphoneState
  );
}

function statusTone(status: string) {
  if (status === "completed" || status === "in-progress") {
    return "bg-emerald-50 text-emerald-700 ring-emerald-100";
  }
  if (status === "failed" || status === "busy" || status === "canceled") {
    return "bg-rose-50 text-rose-700 ring-rose-100";
  }
  if (status === "no-answer" || status === "ringing") {
    return "bg-amber-50 text-amber-700 ring-amber-100";
  }
  return "bg-slate-50 text-slate-600 ring-slate-100";
}

function statusLabel(status: string) {
  const map: Record<string, string> = {
    initiated: "הותחל",
    ringing: "מצלצל",
    "in-progress": "בשיחה",
    completed: "הושלם",
    busy: "תפוס",
    failed: "נכשל",
    canceled: "בוטל",
    "no-answer": "לא נענה",
  };
  return map[status] || status;
}

function ActionButton({
  label,
  onClick,
  tone = "slate",
  active = false,
  disabled = false,
  size = "md",
  children,
}: {
  label: string;
  onClick: () => void;
  tone?: "slate" | "emerald" | "rose" | "amber" | "violet";
  active?: boolean;
  disabled?: boolean;
  size?: "md" | "lg" | "xl";
  children: React.ReactNode;
}) {
  const tones = {
    slate: active
      ? "bg-slate-800 text-white shadow-slate-800/25"
      : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50",
    emerald:
      "bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-emerald-500/30 hover:brightness-105",
    rose: "bg-gradient-to-br from-rose-500 to-red-500 text-white shadow-rose-500/30 hover:brightness-105",
    amber: active
      ? "bg-amber-500 text-white shadow-amber-500/30"
      : "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100",
    violet: active
      ? "bg-[#7C4DFF] text-white shadow-[#7C4DFF]/30"
      : "bg-[#F3EEFF] text-[#7C4DFF] border border-violet-200 hover:bg-violet-100",
  } as const;

  const sizes = {
    md: "h-14 w-14 rounded-2xl",
    lg: "h-16 w-16 rounded-[22px]",
    xl: "h-[76px] w-[76px] rounded-[28px]",
  } as const;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="group flex flex-col items-center gap-1.5 disabled:opacity-40"
    >
      <span
        className={[
          "inline-flex items-center justify-center shadow-lg transition hover:-translate-y-0.5 active:scale-95",
          tones[tone],
          sizes[size],
        ].join(" ")}
      >
        {children}
      </span>
      <span className="text-[11px] font-black text-slate-600">{label}</span>
    </button>
  );
}

let voipProvider: SoftphoneProvider = "none";
let twilioDevice: any = null;
let twilioCall: any = null;
let pendingIncomingTwilioCall: any = null;
let twilioIncomingBound = false;
let telnyxClient: any = null;
let telnyxCall: any = null;
let pendingIncomingTelnyxCall: any = null;
let telnyxIncomingBound = false;
let telnyxReady = false;
let mutedBeforeHold = false;
/** True only after the user taps ענה (UI or notification Answer). Never auto-answer. */
let userAcceptedIncoming = false;
let softphonePrepareInFlight: Promise<void> | null = null;
let remoteAudioEl: HTMLAudioElement | null = null;
/** In-memory only — never written to localStorage/sessionStorage. */
let telnyxLoginToken: string | null = null;
let telnyxTokenExpiresAt = 0;
let telnyxRefreshTimer: number | null = null;
let telnyxHostMountCount = 0;
let outboundDialInFlight = false;
let outboundAnswered = false;
let outboundWatchTimer: number | null = null;
let presenceTimer: number | null = null;
/** Set only after the status endpoint accepts this signed-in role. */
let presencePermitted = false;
let lineReconnectTimer: number | null = null;
let lineConnectInFlight: Promise<void> | null = null;
/** Component bridge so a Telnyx failure can re-enable the dial button with a message. */
let publishDialFailure: (message: string) => void = () => {};

function clearOutboundWatch() {
  if (outboundWatchTimer != null) {
    window.clearTimeout(outboundWatchTimer);
    outboundWatchTimer = null;
  }
}

function abortOutboundDial(
  message: string,
  status: "failed" | "busy" | "no-answer" | "canceled" = "failed"
) {
  clearOutboundWatch();
  const current = getAdminSoftphoneState().activeCall;
  const logId = current?.direction === "outbound" ? current.logId : null;
  const call = telnyxCall;
  telnyxCall = null;
  outboundDialInFlight = false;
  outboundAnswered = false;
  if (call) closeTelnyxCall(call);
  if (logId) {
    void API.patch(`/admin/softphone/calls/${logId}`, {
      status,
      endedAt: new Date().toISOString(),
      telnyxErrorMessage: String(message || "").slice(0, 240),
    }).catch(() => {});
  }
  if (current?.direction === "outbound") clearActiveSoftphoneCall();
  if (telnyxReady) reportPresence("ready");
  publishDialFailure(message);
}

function applyOutboundTelnyxState(call: any, state: string) {
  if (!telnyxCall || call !== telnyxCall) return;
  const cause = String(call.cause || call.sipCode || call.causeCode || "");
  const update = outboundUpdateFromTelnyxState(state, cause, outboundAnswered);
  if (!update) return;

  if (!update.terminal) {
    if (update.status === "in-progress") outboundAnswered = true;
    if (update.status === "ringing" || update.status === "in-progress") {
      clearOutboundWatch();
    }
    patchActiveSoftphoneCall({ status: update.status, error: null });
    const logId = getAdminSoftphoneState().activeCall?.logId;
    if (logId) {
      const ids = readTelnyxIds(call);
      void API.patch(`/admin/softphone/calls/${logId}`, {
        status: update.status === "in-progress" ? "in-progress" : "ringing",
        ...(update.status === "in-progress"
          ? { answeredAt: new Date().toISOString() }
          : { ringingAt: new Date().toISOString() }),
        ...ids,
      }).catch(() => {});
    }
    return;
  }

  if (update.error) {
    const status =
      update.status === "busy" ||
      update.status === "no-answer" ||
      update.status === "canceled"
        ? update.status
        : "failed";
    abortOutboundDial(update.error, status);
    return;
  }

  clearOutboundWatch();
  outboundAnswered = false;
  outboundDialInFlight = false;
  if (telnyxCall === call) telnyxCall = null;
  const current = getAdminSoftphoneState().activeCall;
  if (current?.direction === "outbound" && current.logId) {
    void API.patch(`/admin/softphone/calls/${current.logId}`, {
      status: update.status,
      endedAt: new Date().toISOString(),
      ...readTelnyxIds(call),
    }).catch(() => {});
  }
  if (current?.direction === "outbound") clearActiveSoftphoneCall();
  if (telnyxReady) reportPresence("ready");
}

function setTelnyxLineReady(ready: boolean) {
  telnyxReady = ready;
  const usable = ready && isPageVisible();
  window.dispatchEvent(
    new CustomEvent("bizuply:softphone-line", { detail: { registered: usable } })
  );
}

function isIosDevice() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function isPageVisible() {
  return typeof document === "undefined" || document.visibilityState !== "hidden";
}

function currentPresenceStatus(): "ready" | "busy" | "offline" | "background" {
  if (isIosDevice() && !isPageVisible()) {
    return telnyxClient ? "background" : "offline";
  }
  if (!telnyxReady) return "offline";
  if (telnyxCall || pendingIncomingTelnyxCall) return "busy";
  return "ready";
}

function clearTelnyxRefreshTimer() {
  if (telnyxRefreshTimer != null) {
    window.clearTimeout(telnyxRefreshTimer);
    telnyxRefreshTimer = null;
  }
}

function scheduleTelnyxTokenRefresh(expiresInSec: number) {
  clearTelnyxRefreshTimer();
  const ttlMs = Math.max(30, Number(expiresInSec) || 3600) * 1000;
  // Refresh at 80% of TTL (or 2 minutes before expiry, whichever is sooner for long TTLs).
  const refreshIn = Math.max(
    15_000,
    Math.min(ttlMs * 0.8, ttlMs - 120_000)
  );
  telnyxRefreshTimer = window.setTimeout(() => {
    void refreshTelnyxLoginToken().catch(() => {
      /* next dial/register will retry */
    });
  }, refreshIn);
}

async function refreshTelnyxLoginToken() {
  const auth = await fetchSoftphoneAuth();
  const token = String(auth.login_token || "").trim();
  if (!token) {
    throw new Error("Telnyx login_token missing on refresh");
  }
  telnyxLoginToken = token;
  const expiresIn = Number(auth.expiresIn) || 60 * 60;
  telnyxTokenExpiresAt = Date.now() + expiresIn * 1000;

  if (telnyxClient) {
    try {
      if (typeof telnyxClient.updateToken === "function") {
        await telnyxClient.updateToken(token);
      } else if (typeof telnyxClient.login === "function") {
        await telnyxClient.login({ login_token: token });
      }
    } catch {
      const previous = telnyxClient;
      telnyxClient = null;
      telnyxIncomingBound = false;
      try {
        previous?.disconnect?.();
      } catch {
        /* ignore */
      }
      setTelnyxLineReady(false);
      await ensureTelnyxClient(auth);
      return;
    }
  }

  scheduleTelnyxTokenRefresh(expiresIn);
}

function stopPresenceHeartbeat(sendOffline: boolean) {
  if (presenceTimer != null) {
    window.clearInterval(presenceTimer);
    presenceTimer = null;
  }
  if (sendOffline && presencePermitted) reportPresence("offline", true);
  presencePermitted = false;
}

function startPresenceHeartbeat() {
  reportPresence(currentPresenceStatus());
  if (presenceTimer != null) return;
  presenceTimer = window.setInterval(() => {
    reportPresence(currentPresenceStatus());
  }, 15000);
}

function scheduleSoftphoneLineReconnect() {
  if (lineReconnectTimer != null || telnyxReady) return;
  if (typeof document !== "undefined" && document.visibilityState === "hidden") {
    return;
  }
  lineReconnectTimer = window.setTimeout(() => {
    lineReconnectTimer = null;
    if (!telnyxReady) void ensureSoftphoneLine();
  }, 1200);
}

async function ensureSoftphoneLine() {
  if (telnyxReady && telnyxClient && isPageVisible()) {
    reportPresence(currentPresenceStatus());
    return;
  }
  if (lineConnectInFlight) return lineConnectInFlight;
  lineConnectInFlight = (async () => {
    try {
      const auth = await fetchSoftphoneAuth();
      if (auth.provider !== "telnyx" || !auth.login_token) return;
      await ensureTelnyxClient(auth);
    } catch {
      setTelnyxLineReady(false);
      reportPresence("offline");
    } finally {
      lineConnectInFlight = null;
    }
  })();
  return lineConnectInFlight;
}

async function presentFreshRingingInbound() {
  try {
    const res = await API.get("/admin/softphone/calls", { params: { limit: 8 } });
    const calls = Array.isArray(res.data?.calls) ? res.data.calls : [];
    const now = Date.now();
    const ringing = calls.find((call: SoftphoneCallLog & {
      twilioCallSid?: string;
      telnyxCallControlId?: string;
    }) => {
      if (call.direction !== "inbound" || call.status !== "ringing") return false;
      const created = new Date(call.createdAt || 0).getTime();
      return Number.isFinite(created) && now - created < 40_000;
    });
    if (!ringing || getAdminSoftphoneState().activeCall) return;
    presentIncomingSoftphoneCall({
      phone: ringing.fromNumber || "שיחה נכנסת",
      contactName: ringing.contactName || "שיחה נכנסת",
      callSid: ringing.twilioCallSid || ringing.telnyxCallControlId || null,
      logId: ringing._id,
      mode: "voip",
    });
    setSoftphoneOpen(true);
  } catch {
    /* the next heartbeat can try again */
  }
}

async function recoverSoftphoneLine() {
  if (telnyxCall || pendingIncomingTelnyxCall) {
    reportPresence("busy");
    setTelnyxLineReady(true);
    return;
  }
  if (isIosDevice() && telnyxClient && !lineConnectInFlight) {
    const previous = telnyxClient;
    telnyxClient = null;
    telnyxReady = false;
    telnyxIncomingBound = false;
    try {
      previous.disconnect?.();
    } catch {
      /* ignore */
    }
  }
  await ensureSoftphoneLine();
  void presentFreshRingingInbound();
}

/** Hang up calls and disconnect Telnyx/Twilio clients (logout / host unmount). */
export function disconnectSoftphoneVoip() {
  clearTelnyxRefreshTimer();
  stopPresenceHeartbeat(true);
  hangupActiveVoipCall();
  telnyxLoginToken = null;
  telnyxTokenExpiresAt = 0;
  const previousClient = telnyxClient;
  telnyxClient = null;
  if (lineReconnectTimer != null) {
    window.clearTimeout(lineReconnectTimer);
    lineReconnectTimer = null;
  }

  try {
    previousClient?.disconnect?.();
  } catch {
    /* ignore */
  }
  setTelnyxLineReady(false);
  telnyxIncomingBound = false;

  try {
    twilioDevice?.unregister?.();
    twilioDevice?.destroy?.();
  } catch {
    /* ignore */
  }
  twilioDevice = null;
  twilioIncomingBound = false;
  voipProvider = "none";
}

function ensureRemoteAudioElement() {
  if (typeof document === "undefined") return null;
  if (remoteAudioEl) return remoteAudioEl;
  const existing = document.getElementById(
    "bizuply-softphone-remote-audio"
  ) as HTMLAudioElement | null;
  if (existing) {
    remoteAudioEl = existing;
    return remoteAudioEl;
  }
  const audio = document.createElement("audio");
  audio.id = "bizuply-softphone-remote-audio";
  audio.autoplay = true;
  audio.playsInline = true;
  audio.setAttribute("playsinline", "true");
  // Keep in DOM (not display:none) — some browsers block playback otherwise.
  audio.style.cssText =
    "position:fixed;width:1px;height:1px;opacity:0.01;pointer-events:none;left:0;bottom:0;z-index:-1;";
  document.body.appendChild(audio);
  remoteAudioEl = audio;
  return audio;
}

function unwrapMediaStream(value: any): MediaStream | null {
  if (!value) return null;
  if (value instanceof MediaStream) return value;
  if (value.stream instanceof MediaStream) return value.stream;
  return null;
}

function getRemoteStreamFromCall(call: any): MediaStream | null {
  const direct = unwrapMediaStream(call?.remoteStream);
  if (direct) return direct;

  try {
    const pc: RTCPeerConnection | undefined = call?.peerConnection;
    if (!pc?.getReceivers) return null;
    const tracks = pc
      .getReceivers()
      .map((r) => r.track)
      .filter((t): t is MediaStreamTrack => Boolean(t && t.kind === "audio"));
    if (tracks.length) return new MediaStream(tracks);
  } catch {
    /* ignore */
  }
  return null;
}

function getTelnyxCallMediaOptions() {
  const remoteElement = ensureRemoteAudioElement();
  return {
    audio: true,
    video: false,
    ...(remoteElement ? { remoteElement } : {}),
  };
}

async function attachTelnyxRemoteAudio(call: any) {
  const audio = ensureRemoteAudioElement();
  if (!audio || !call) return;

  const applyStream = async (stream: MediaStream | null) => {
    if (!stream) return false;
    audio.srcObject = stream;
    audio.muted = false;
    audio.volume = 1;
    audio.autoplay = true;
    try {
      await audio.play();
    } catch {
      /* autoplay may need a later retry */
    }
    return true;
  };

  try {
    await applyStream(getRemoteStreamFromCall(call));

    const pc: RTCPeerConnection | undefined = call?.peerConnection;
    if (pc && !(pc as any).__bizuplyTrackBound) {
      (pc as any).__bizuplyTrackBound = true;
      pc.addEventListener("track", (event) => {
        const stream =
          event.streams?.[0] ||
          (event.track ? new MediaStream([event.track]) : null);
        void applyStream(stream);
      });
    }

    // Remote tracks often arrive shortly after answer — retry a few times.
    [250, 800, 1600, 3000].forEach((delay) => {
      window.setTimeout(() => {
        void applyStream(getRemoteStreamFromCall(call));
      }, delay);
    });
  } catch {
    /* ignore */
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function waitForPendingTelnyxCall(timeoutMs = 10000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (pendingIncomingTelnyxCall) return pendingIncomingTelnyxCall;
    await sleep(200);
  }
  return pendingIncomingTelnyxCall;
}

/** Wait for SIP INVITE after classic ring transfer (or already ringing). */
async function waitForInboundTelnyxMedia(timeoutMs = 20000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (telnyxCall) {
      return { call: telnyxCall, alreadyAnswered: true };
    }
    if (pendingIncomingTelnyxCall) {
      return { call: pendingIncomingTelnyxCall, alreadyAnswered: false };
    }
    await sleep(200);
  }
  if (telnyxCall) return { call: telnyxCall, alreadyAnswered: true };
  if (pendingIncomingTelnyxCall) {
    return { call: pendingIncomingTelnyxCall, alreadyAnswered: false };
  }
  return null;
}

async function fetchSoftphoneAuth(): Promise<SoftphoneAuthPayload> {
  const res = await API.get("/admin/softphone/token");
  return (res.data || {}) as SoftphoneAuthPayload;
}

/** Register WebRTC so the classic ring transfer INVITE can land — do not answer. */
async function prepareSoftphoneIncoming() {
  if (softphonePrepareInFlight) return softphonePrepareInFlight;
  softphonePrepareInFlight = (async () => {
    try {
      const auth = await fetchSoftphoneAuth();
      if (auth.provider === "telnyx") {
        voipProvider = "telnyx";
        const client = await ensureTelnyxClient(auth);
        // Do not enableMicrophone here — that can re-prompt on every incoming push.
        try {
          const remote = ensureRemoteAudioElement();
          if (remote) client.remoteElement = remote;
        } catch {
          /* ignore */
        }
      } else if (auth.provider === "twilio" && auth.token) {
        voipProvider = "twilio";
        await ensureTwilioDevice(String(auth.token));
      }
    } finally {
      softphonePrepareInFlight = null;
    }
  })();
  return softphonePrepareInFlight;
}

async function ensureTwilioDevice(token: string) {
  const mod = await import("@twilio/voice-sdk");
  const Device = mod.Device;
  if (twilioDevice) {
    await twilioDevice.updateToken(token);
    return twilioDevice;
  }
  twilioDevice = new Device(token, {
    codecPreferences: [mod.Call.Codec.Opus, mod.Call.Codec.PCMU],
    closeProtection: true,
  });
  await twilioDevice.register();
  return twilioDevice;
}

async function ensureTelnyxClient(auth: SoftphoneAuthPayload) {
  const loginToken = String(auth.login_token || telnyxLoginToken || "").trim();
  if (!loginToken) {
    throw new Error("Telnyx WebRTC login_token missing");
  }

  // Reuse ready client when token is still valid.
  if (
    telnyxClient &&
    telnyxReady &&
    telnyxLoginToken === loginToken &&
    telnyxTokenExpiresAt > Date.now() + 30_000
  ) {
    return telnyxClient;
  }

  const telnyxModule = await import("@telnyx/webrtc");
  const TelnyxRTC =
    (telnyxModule as any).TelnyxRTC || (telnyxModule as any).default;
  if (!TelnyxRTC) {
    throw new Error("TelnyxRTC SDK not found");
  }

  if (telnyxClient) {
    const previous = telnyxClient;
    telnyxClient = null;
    telnyxReady = false;
    telnyxIncomingBound = false;
    try {
      previous.disconnect?.();
    } catch {
      /* ignore */
    }
  }

  telnyxLoginToken = loginToken;
  const expiresIn = Number(auth.expiresIn) || 60 * 60;
  telnyxTokenExpiresAt = Date.now() + expiresIn * 1000;

  const client = new TelnyxRTC({ login_token: loginToken });

  await new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      reject(new Error("Telnyx WebRTC connection timeout"));
    }, 15000);

    client.on?.("telnyx.ready", () => {
      window.clearTimeout(timeout);
      setTelnyxLineReady(true);
      // Mic is enabled only on Answer / outbound — avoids a prompt on every register.
      try {
        const remote = ensureRemoteAudioElement();
        if (remote) client.remoteElement = remote;
      } catch {
        /* ignore */
      }
      scheduleTelnyxTokenRefresh(expiresIn);
      startPresenceHeartbeat();
      void presentFreshRingingInbound();
      resolve();
    });

    client.on?.("telnyx.error", (...args: any[]) => {
      const err = args?.[0];
      const code = Number(err?.code || err?.error?.code || 0);
      // TOKEN_EXPIRING_SOON (34001) — refresh without rejecting the session.
      if (code === 34001) {
        void refreshTelnyxLoginToken().catch(() => {});
        return;
      }
      const friendly = friendlyCallError(err);
      reportClientDiagnostic(diagnosticCodeForError(err), friendly);
      const stillConnecting = telnyxClient === client && !telnyxReady;
      if (stillConnecting) {
        window.clearTimeout(timeout);
        setTelnyxLineReady(false);
        reportPresence("offline");
        reject(new Error(friendly));
        return;
      }
      const outbound = getAdminSoftphoneState().activeCall;
      if (
        outbound?.direction === "outbound" &&
        (outbound.status === "connecting" || outbound.status === "ringing")
      ) {
        abortOutboundDial(friendly, "failed");
      }
    });

    client.on?.("telnyx.socket.close", () => {
      if (telnyxClient !== client) return;
      setTelnyxLineReady(false);
      reportPresence("offline");
      scheduleSoftphoneLineReconnect();
    });

    client.on?.("telnyx.notification", (notification: any) => {
      const call = notification?.call || null;
      if (!call) return;

      const state = String(call.state || notification?.state || "").toLowerCase();
      const isInbound = isTelnyxInboundCall(call, notification);
      if (!isInbound) {
        if (telnyxCall && call === telnyxCall) {
          applyOutboundTelnyxState(call, state);
        }
        return;
      }

      if (state === "ringing" || state === "new") {
        pendingIncomingTelnyxCall = call;
        const from =
          call.options?.remoteCallerNumber ||
          call.options?.callerNumber ||
          notification?.callerNumber ||
          "שיחה נכנסת";
        const callSid = call.id || call.options?.callID || null;

        // User already tapped ענה: answer WebRTC immediately. Never auto-answer otherwise.
        if (userAcceptedIncoming) {
          telnyxCall = call;
          pendingIncomingTelnyxCall = null;
          const media = getTelnyxCallMediaOptions();
          try {
            telnyxClient?.enableMicrophone?.();
          } catch {
            /* ignore */
          }
          Promise.resolve(call.answer?.(media))
            .then(() => {
              try {
                call.unmuteAudio?.();
              } catch {
                /* ignore */
              }
              return attachTelnyxRemoteAudio(call);
            })
            .then(() => {
              patchActiveSoftphoneCall({
                status: "in-progress",
                muted: false,
                speakerOn: true,
                error: null,
              });
            })
            .catch((err: any) => {
              patchActiveSoftphoneCall({
                status: "failed",
                error: err?.message || "לא הצלחנו לחבר את השמע",
              });
            });
          return;
        }

        presentIncomingSoftphoneCall({
          phone: from,
          contactName: "שיחה נכנסת",
          callSid,
          mode: "voip",
        });
        setSoftphoneOpen(true);
        // OS banner is owned by Web Push (softphoneNotify). Local Notification
        // here duplicated the same call on devices that already received push.
      }

      if (
        (telnyxCall === call || pendingIncomingTelnyxCall === call) &&
        (state === "active" || state === "answered")
      ) {
        // Never mark answered unless the user pressed ענה in the softphone UI.
        if (!userAcceptedIncoming) {
          return;
        }
        telnyxCall = call;
        void attachTelnyxRemoteAudio(call);
        const current = getAdminSoftphoneState().activeCall;
        if (current && current.status !== "in-progress") {
          patchActiveSoftphoneCall({
            status: "in-progress",
            startedAt: current.startedAt || Date.now(),
          });
        }
      }

      if (
        ["hangup", "destroy", "purge", "done"].includes(state) &&
        (pendingIncomingTelnyxCall === call || telnyxCall === call)
      ) {
        if (pendingIncomingTelnyxCall === call) {
          pendingIncomingTelnyxCall = null;
        }
        if (telnyxCall === call) {
          telnyxCall = null;
        }
        userAcceptedIncoming = false;
        const current = getAdminSoftphoneState().activeCall;
        if (
          current &&
          ["incoming", "ringing", "connecting", "in-progress"].includes(
            current.status
          )
        ) {
          clearActiveSoftphoneCall();
        }
      }
    });
    telnyxIncomingBound = true;

    telnyxClient = client;
    client.connect?.();
  });

  return telnyxClient;
}

function closeTelnyxCall(call: any) {
  if (!call) return;
  try {
    call.hangup?.();
  } catch {
    /* ignore */
  }
  try {
    call.peerConnection?.close?.();
  } catch {
    /* ignore */
  }
}

function hangupActiveVoipCall() {
  try {
    pendingIncomingTwilioCall?.reject?.();
  } catch {
    /* ignore */
  }
  try {
    twilioCall?.disconnect?.();
  } catch {
    /* ignore */
  }
  closeTelnyxCall(pendingIncomingTelnyxCall);
  closeTelnyxCall(telnyxCall);
  const extraCalls = telnyxClient?.calls ? Object.values(telnyxClient.calls) : [];
  for (const call of extraCalls) {
    if (call && call !== telnyxCall && call !== pendingIncomingTelnyxCall) {
      closeTelnyxCall(call);
    }
  }
  pendingIncomingTwilioCall = null;
  twilioCall = null;
  pendingIncomingTelnyxCall = null;
  telnyxCall = null;
  userAcceptedIncoming = false;
}

function setVoipMuted(muted: boolean) {
  try {
    if (voipProvider === "telnyx" && telnyxCall) {
      if (muted) telnyxCall.muteAudio?.();
      else telnyxCall.unmuteAudio?.();
      return;
    }
    if (twilioCall) twilioCall.mute(muted);
  } catch {
    /* ignore */
  }
}

type SoftphoneLauncher = "hidden" | "fab" | "inline";

export default function AdminSoftphone({
  launcher = "inline",
}: {
  launcher?: SoftphoneLauncher;
}) {
  const { open, activeCall, pendingDial, answerRequestId, rejectRequestId } =
    useSoftphoneState();
    const { socket, user } = useAuth() as {
      socket: any;
      user: { _id?: string; id?: string; userId?: string } | null;
    };
  const location = useLocation();
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const endCallRef = useRef<(finalStatus?: string) => Promise<void>>(
    async () => {}
  );

  const [tab, setTab] = useState<SoftphoneTab>("dial");
  const [digits, setDigits] = useState("");
  const [contactName, setContactName] = useState("");
  const [status, setStatus] = useState<SoftphoneStatus>({
    mode: "device",
    voipReady: false,
    provider: "none",
  });
  const [contacts, setContacts] = useState<SoftphoneContact[]>([]);
  const [calls, setCalls] = useState<SoftphoneCallLog[]>([]);
  const [query, setQuery] = useState("");
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [loadingCalls, setLoadingCalls] = useState(false);
  const [busy, setBusy] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState("");
  const [lineRegistered, setLineRegistered] = useState(false);

  useEffect(() => {
    publishDialFailure = (message: string) => {
      outboundDialInFlight = false;
      setBusy(false);
      setError(message);
    };
    return () => {
      publishDialFailure = () => {};
    };
  }, []);
  const handledQueryRef = useRef("");

  const elapsedSec = useMemo(() => {
    if (!activeCall?.startedAt) return 0;
    if (
      !["in-progress", "ringing", "connecting", "incoming"].includes(
        activeCall.status
      )
    ) {
      return 0;
    }
    return Math.floor((now - activeCall.startedAt) / 1000);
  }, [activeCall, now]);

  useEffect(() => {
    const onLine = (event: Event) => {
      setLineRegistered(Boolean((event as CustomEvent).detail?.registered));
    };
    window.addEventListener("bizuply:softphone-line", onLine);
    return () => window.removeEventListener("bizuply:softphone-line", onLine);
  }, []);

  useEffect(() => {
    if (!activeCall) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeCall]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest?.(
          "[data-softphone-panel], [data-softphone-launcher]"
        )
      ) {
        return;
      }
      if (!rootRef.current?.contains(target as Node)) {
        setSoftphoneOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const loadStatus = useCallback(async () => {
    try {
      const res = await API.get("/admin/softphone/status");
      presencePermitted = true;
      const provider =
        res.data?.provider === "telnyx" || res.data?.provider === "twilio"
          ? res.data.provider
          : "none";
      voipProvider = provider;
      setStatus({
        mode: res.data?.mode === "voip" ? "voip" : "device",
        voipReady: Boolean(res.data?.voipReady),
        provider,
        callerId: res.data?.callerId || null,
        message: res.data?.message || "",
      });
      return Boolean(res.data?.voipReady);
    } catch {
      presencePermitted = false;
      if (presenceTimer != null) {
        window.clearInterval(presenceTimer);
        presenceTimer = null;
      }
      voipProvider = "none";
      setStatus({
        mode: "device",
        voipReady: false,
        provider: "none",
        message: "מצב חיוג ממכשיר",
      });
      return false;
    }
  }, []);

  const loadContacts = useCallback(async (q = "") => {
    setLoadingContacts(true);
    try {
      const res = await API.get("/admin/softphone/contacts", {
        params: { q, limit: 40 },
      });
      setContacts(Array.isArray(res.data?.contacts) ? res.data.contacts : []);
    } catch {
      setContacts([]);
    } finally {
      setLoadingContacts(false);
    }
  }, []);

  const loadCalls = useCallback(async () => {
    setLoadingCalls(true);
    try {
      const res = await API.get("/admin/softphone/calls", {
        params: { limit: 40 },
      });
      setCalls(Array.isArray(res.data?.calls) ? res.data.calls : []);
    } catch {
      setCalls([]);
    } finally {
      setLoadingCalls(false);
    }
  }, []);

  const endCall = useCallback(
    async (finalStatus?: string) => {
      const current = getAdminSoftphoneState().activeCall;
      stopHoldMusic();
      mutedBeforeHold = false;
      clearOutboundWatch();
      outboundAnswered = false;
      hangupActiveVoipCall();

      if (current?.logId) {
        const durationSec = Math.max(
          0,
          Math.floor((Date.now() - current.startedAt) / 1000)
        );
        const statusToSave =
          finalStatus ||
          (current.status === "incoming" ||
          current.status === "connecting" ||
          current.status === "ringing"
            ? "canceled"
            : "completed");
        try {
          await API.patch(`/admin/softphone/calls/${current.logId}`, {
            status: statusToSave,
            durationSec,
            endedAt: new Date().toISOString(),
          });
        } catch {
          /* ignore */
        }
      }

      clearActiveSoftphoneCall();
      if (telnyxReady) reportPresence("ready");
      void loadCalls();
    },
    [loadCalls]
  );

  useEffect(() => {
    endCallRef.current = endCall;
  }, [endCall]);

  const acceptIncoming = useCallback(async () => {
    const current = getAdminSoftphoneState().activeCall;
    // Only answer when the softphone already shows an incoming call.
    if (!current || current.status !== "incoming") {
      setSoftphoneOpen(true);
      return;
    }

    try {
      userAcceptedIncoming = true;
      reportPresence("busy");
      setSoftphoneOpen(true);
      patchActiveSoftphoneCall({
        error: null,
        status: "connecting",
      });

      // Do not call getUserMedia here — Telnyx answer() owns the mic once.
      // A second prompt is what made every call ask for permission again.
      try {
        await assertMicrophoneNotDenied();
      } catch {
        userAcceptedIncoming = false;
        patchActiveSoftphoneCall({
          status: "incoming",
          error: "יש לאשר גישה למיקרופון בהגדרות האתר (פעם אחת) כדי לענות",
        });
        return;
      }

      try {
        await prepareSoftphoneIncoming();
      } catch (err: any) {
        userAcceptedIncoming = false;
        patchActiveSoftphoneCall({
          status: "incoming",
          error: err?.message || "לא הצלחנו לחבר את הסופטפון",
        });
        return;
      }

      // Parked PSTN is playing hold music — bridge to WebRTC only after ענה.
      const callSid = String(current.callSid || "").trim();
      if (
        callSid &&
        !pendingIncomingTelnyxCall &&
        !pendingIncomingTwilioCall &&
        !telnyxCall
      ) {
        try {
          await API.post("/admin/softphone/bridge-inbound", {
            callSid,
            callControlId: callSid,
          });
        } catch (err: any) {
          userAcceptedIncoming = false;
          patchActiveSoftphoneCall({
            status: "incoming",
            error:
              err?.response?.data?.message ||
              "לא הצלחנו לחבר את השיחה. נסו שוב.",
          });
          return;
        }
      }

      const inboundMedia =
        (pendingIncomingTelnyxCall || telnyxCall
          ? {
              call: telnyxCall || pendingIncomingTelnyxCall,
              alreadyAnswered: Boolean(telnyxCall),
            }
          : null) || (await waitForInboundTelnyxMedia(20000));

      if (inboundMedia?.call) {
        const inbound = inboundMedia.call;
        telnyxCall = inbound;
        pendingIncomingTelnyxCall = null;
        const callState = String(inbound.state || "").toLowerCase();
        const media = getTelnyxCallMediaOptions();

        try {
          telnyxClient?.enableMicrophone?.();
        } catch {
          /* ignore */
        }

        if (
          !inboundMedia.alreadyAnswered &&
          typeof inbound.answer === "function" &&
          callState !== "active" &&
          callState !== "answered" &&
          callState !== "hangup" &&
          callState !== "done"
        ) {
          await Promise.resolve(inbound.answer(media));
        }

        try {
          inbound.unmuteAudio?.();
        } catch {
          /* ignore */
        }
        await attachTelnyxRemoteAudio(inbound);
      } else if (pendingIncomingTwilioCall) {
        twilioCall = pendingIncomingTwilioCall;
        pendingIncomingTwilioCall = null;
        await twilioCall.accept();
      } else {
        userAcceptedIncoming = false;
        patchActiveSoftphoneCall({
          status: "incoming",
          error:
            "השיחה לא התחברה לסופטפון. בדקו חיבור לאינטרנט ונסו שוב לענות.",
        });
        return;
      }

      markMicrophoneGranted();
      patchActiveSoftphoneCall({
        status: "in-progress",
        startedAt: Date.now(),
        muted: false,
        speakerOn: true,
        error: null,
      });
      if (current.logId) {
        await API.patch(`/admin/softphone/calls/${current.logId}`, {
          status: "in-progress",
        }).catch(() => {});
      }
    } catch (err: any) {
      userAcceptedIncoming = false;
      patchActiveSoftphoneCall({
        status: "failed",
        error: err?.message || "לא הצלחנו לענות לשיחה",
      });
    }
  }, []);

  const rejectIncoming = useCallback(async () => {
    const current = getAdminSoftphoneState().activeCall;
    const callSid = String(current?.callSid || "").trim();
    if (callSid) {
      void API.post("/admin/softphone/reject-inbound", {
        callSid,
        callControlId: callSid,
      }).catch(() => {});
    }
    try {
      pendingIncomingTelnyxCall?.hangup?.();
    } catch {
      /* ignore */
    }
    try {
      pendingIncomingTwilioCall?.reject?.();
    } catch {
      /* ignore */
    }
    pendingIncomingTelnyxCall = null;
    pendingIncomingTwilioCall = null;
    userAcceptedIncoming = false;
    await endCall("canceled");
    if (!current) requestSoftphoneReject();
  }, [endCall]);

  const startCall = useCallback(
    async (opts?: {
      phone?: string;
      name?: string;
      source?: string;
      refId?: string;
    }) => {
      const active = getAdminSoftphoneState().activeCall;
      const liveUi = Boolean(active) && isLiveCallStatus(active?.status);
      const liveLeg =
        telnyxLegIsOngoing(telnyxCall?.state) || Boolean(twilioCall);
      if (liveUi || liveLeg) {
        setError("כבר מתבצעת שיחה. נתקו אותה לפני חיוג חדש.");
        setSoftphoneOpen(true);
        return;
      }
      if (outboundDialInFlight || busy) {
        setError("החיוג הקודם עדיין מתחיל. המתינו רגע ונסו שוב.");
        setSoftphoneOpen(true);
        return;
      }
      if (active) clearActiveSoftphoneCall();
      if (telnyxCall) {
        closeTelnyxCall(telnyxCall);
        telnyxCall = null;
      }
      outboundDialInFlight = true;
      outboundAnswered = false;
      const setupTimer = window.setTimeout(() => {
        if (!outboundDialInFlight) return;
        const status = getAdminSoftphoneState().activeCall?.status;
        if (status === "ringing" || status === "in-progress") return;
        outboundDialInFlight = false;
        if (status === "connecting") {
          abortOutboundDial("החיוג לא יצא בזמן. נסו שוב.");
          return;
        }
        setBusy(false);
        setError("החיוג לא יצא בזמן. נסו שוב.");
      }, 20000);

      const phone = normalizeDialNumber(opts?.phone || digits || "");
      if (!phone || !isE164(phone)) {
        window.clearTimeout(setupTimer);
        outboundDialInFlight = false;
        const rawDial = String(opts?.phone || digits || "").replace(/\D/g, "");
        setError(
          rawDial.startsWith("0")
            ? "לחיוג לישראל הזינו את המספר עם קידומת +972"
            : "הזינו מספר בינלאומי מלא, למשל +1 או +972 או +44"
        );
        reportClientDiagnostic("invalid_phone_number", "dial_input");
        setSoftphoneOpen(true);
        setTab("dial");
        return;
      }

      setBusy(true);
      setError("");
      setSoftphoneOpen(true);
      setTab("dial");

      const name = String(opts?.name || contactName || "").trim();
      const source = opts?.source || "manual";
      const refId = opts?.refId || "";

      try {
        // Always dial via Telnyx/WebRTC business line — never open native tel:
        // (native dialer shows dual-SIM "אישי / בית עסק" on mobile).
        const auth = await fetchSoftphoneAuth();
        const provider =
          auth.provider === "telnyx" || auth.provider === "twilio"
            ? auth.provider
            : null;

        if (!provider) {
          throw new Error(
            "הסופטפון לא מחובר לקו העסקי. הגדירו Telnyx WebRTC בשרת."
          );
        }

        voipProvider = provider;
        const mode: SoftphoneMode = "voip";
        const callerNumber = normalizeDialNumber(
          String(auth.callerId || auth.callerNumber || auth.fromNumber || "")
        );
        if (provider === "telnyx" && !isE164(callerNumber)) {
          throw new Error("מספר היוצא לא מוגדר בשרת");
        }

        const logRes = await API.post("/admin/softphone/calls", {
          toNumber: phone,
          fromNumber: callerNumber,
          contactName: name,
          contactSource: source,
          contactRefId: refId,
          mode,
          direction: "outbound",
          status: "initiated",
        });

        const logId = logRes.data?.call?._id || null;

        setActiveSoftphoneCall({
          logId,
          phone,
          contactName: name,
          contactSource: source,
          contactRefId: refId,
          mode,
          direction: "outbound",
          status: "connecting",
          startedAt: Date.now(),
          muted: false,
          held: false,
          speakerOn: true,
          error: null,
        });

        if (provider === "telnyx") {
          await ensureMicrophoneAccess();
          const client = await ensureTelnyxClient(auth);
          if (telnyxCall) {
            throw new Error("כבר יש שיחה פעילה");
          }
          try {
            client.enableMicrophone?.();
          } catch {
            /* ignore */
          }

          // Progress comes from telnyx.notification (call.state). Call has no on("state").
          const invite = buildTelnyxOutboundInvite(phone, callerNumber);
          if (!invite.ok) {
            throw new Error(
              invite.reason === "invalid_caller"
                ? "מספר היוצא לא מוגדר בשרת"
                : "מספר הטלפון אינו תקין"
            );
          }
          const call = client.newCall({
            ...invite.invite,
            ...getTelnyxCallMediaOptions(),
          });
          telnyxCall = call;
          reportPresence("busy");
          void attachTelnyxRemoteAudio(call);
          const immediate = String(call.state || "").toLowerCase();
          if (immediate && immediate !== "new") {
            applyOutboundTelnyxState(call, immediate);
          }
          if (
            telnyxCall === call &&
            getAdminSoftphoneState().activeCall?.status === "connecting"
          ) {
            clearOutboundWatch();
            outboundWatchTimer = window.setTimeout(() => {
              const current = getAdminSoftphoneState().activeCall;
              if (
                telnyxCall === call &&
                current?.direction === "outbound" &&
                current.status === "connecting"
              ) {
                reportClientDiagnostic(
                  "webrtc_connection_failure",
                  "outbound_invite_timeout"
                );
                abortOutboundDial(
                  "החיוג לא יצא ל-Telnyx. בדקו מיקרופון ורשת ונסו שוב."
                );
              }
            }, 12000);
          }
        } else {
          const device = await ensureTwilioDevice(String(auth.token || ""));
          const call = await device.connect({
            params: { To: phone },
          });
          twilioCall = call;

          call.on("ringing", () => {
            patchActiveSoftphoneCall({ status: "ringing" });
            if (logId) {
              void API.patch(`/admin/softphone/calls/${logId}`, {
                status: "ringing",
                twilioCallSid: call.parameters?.CallSid || "",
              });
            }
          });

          call.on("accept", () => {
            patchActiveSoftphoneCall({ status: "in-progress" });
            if (logId) {
              void API.patch(`/admin/softphone/calls/${logId}`, {
                status: "in-progress",
                twilioCallSid: call.parameters?.CallSid || "",
              });
            }
          });

          call.on("disconnect", () => {
            void endCall("completed");
          });

          call.on("error", (err: any) => {
            const message = err?.message || "שגיאת שיחה";
            setError(message);
            twilioCall = null;
            if (logId) {
              void API.patch(`/admin/softphone/calls/${logId}`, {
                status: "failed",
                telnyxErrorMessage: message,
              });
            }
            clearActiveSoftphoneCall();
            setBusy(false);
          });

          patchActiveSoftphoneCall({ status: "ringing" });
        }

        setDigits(phone);
        setContactName(name);
      } catch (err: any) {
        const message =
          err?.response?.data?.message ||
          friendlyCallError(err) ||
          "לא הצלחנו להתחיל שיחה מהקו העסקי";
        const safeMessage = /password|login_token|api[_-]?key|bearer\s/i.test(
          message
        )
          ? "לא הצלחנו להתחיל שיחה מהקו העסקי"
          : message;
        setError(safeMessage);
        reportClientDiagnostic(diagnosticCodeForError(err), safeMessage);
        clearOutboundWatch();
        outboundAnswered = false;
        if (telnyxCall) {
          const failedCall = telnyxCall;
          telnyxCall = null;
          closeTelnyxCall(failedCall);
        }
        clearActiveSoftphoneCall();
        if (telnyxReady) reportPresence("ready");
      } finally {
        window.clearTimeout(setupTimer);
        outboundDialInFlight = false;
        setBusy(false);
      }
    },
    [busy, contactName, digits, endCall]
  );

  // Pending dial from customer tables
  useEffect(() => {
    if (!pendingDial) return;
    const req = consumePendingSoftphoneDial();
    if (!req) return;
    setDigits(req.phone);
    setContactName(req.name || "");
    void startCall({
      phone: req.phone,
      name: req.name,
      source: req.source,
      refId: req.refId,
    });
  }, [pendingDial, startCall]);

  // Answer / reject intents from PWA notification actions
  useEffect(() => {
    if (!answerRequestId) return;
    consumeSoftphoneAnswerRequest();
    void acceptIncoming();
  }, [answerRequestId, acceptIncoming]);

  useEffect(() => {
    if (!rejectRequestId) return;
    consumeSoftphoneRejectRequest();
    void rejectIncoming();
  }, [rejectRequestId, rejectIncoming]);

  // Deep link from PWA/mobile notification.
  // softphone=answer → WhatsApp-style: open UI and auto-connect.
  // softphone=incoming/open → show Answer/Decline screen only.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const softphone = params.get("softphone");
    if (
      softphone !== "answer" &&
      softphone !== "incoming" &&
      softphone !== "open"
    ) {
      return;
    }

    const key = location.search;
    if (handledQueryRef.current === key) return;
    handledQueryRef.current = key;

    const from = params.get("from") || "";
    const name = params.get("name") || "שיחה נכנסת";
    const callSid = params.get("callSid") || "";
    const callId = params.get("callId") || "";
    const shouldAnswer = softphone === "answer";

    const current = getAdminSoftphoneState().activeCall;
    if (!current || current.status !== "incoming") {
      if (from) {
        presentIncomingSoftphoneCall({
          phone: from,
          contactName: name,
          callSid,
          logId: callId || null,
          mode: status.voipReady ? "voip" : "device",
        });
      }
    }

    setSoftphoneOpen(true);
    void prepareSoftphoneIncoming().catch(() => {});
    if (shouldAnswer) {
      requestSoftphoneAnswer();
    }

    params.delete("softphone");
    params.delete("from");
    params.delete("name");
    params.delete("callSid");
    params.delete("callId");
    const next = params.toString();
    navigate(
      {
        pathname: location.pathname,
        search: next ? `?${next}` : "",
      },
      { replace: true }
    );
  }, [location.pathname, location.search, navigate, status.voipReady]);

  // Custom events from SW bridge.
  useEffect(() => {
    const presentFromDetail = (detail: any) => {
      if (!detail?.fromNumber && !getAdminSoftphoneState().activeCall) return;
      const current = getAdminSoftphoneState().activeCall;
      if (detail?.fromNumber && (!current || current.status !== "incoming")) {
        presentIncomingSoftphoneCall({
          phone: detail.fromNumber,
          contactName: detail.contactName || "שיחה נכנסת",
          callSid: detail.callSid || null,
          logId: detail.callId || null,
          mode: status.voipReady ? "voip" : "device",
        });
      }
      setSoftphoneOpen(true);
      void prepareSoftphoneIncoming().catch(() => {});
    };

    const onPrepare = (event: Event) => {
      const detail = (event as CustomEvent).detail || {};
      if (detail?.fromNumber) {
        const current = getAdminSoftphoneState().activeCall;
        if (!current || current.status !== "incoming") {
          presentIncomingSoftphoneCall({
            phone: detail.fromNumber,
            contactName: detail.contactName || "שיחה נכנסת",
            callSid: detail.callSid || null,
            logId: detail.callId || null,
            mode: status.voipReady ? "voip" : "device",
          });
        }
      }
      // Register only — never answer from prepare.
      void prepareSoftphoneIncoming().catch(() => {});
    };

    const onOpenIncoming = (event: Event) => {
      const detail = (event as CustomEvent).detail || {};
      presentFromDetail(detail);
    };
    // WhatsApp-style: notification "ענה" → present + answer.
    const onAnswer = (event: Event) => {
      const detail = (event as CustomEvent).detail || {};
      presentFromDetail(detail);
      requestSoftphoneAnswer();
    };
    const onReject = () => requestSoftphoneReject();

    window.addEventListener("bizuply:softphone-prepare", onPrepare);
    window.addEventListener("bizuply:softphone-answer", onAnswer);
    window.addEventListener("bizuply:softphone-open-incoming", onOpenIncoming);
    window.addEventListener("bizuply:softphone-reject", onReject);
    return () => {
      window.removeEventListener("bizuply:softphone-prepare", onPrepare);
      window.removeEventListener("bizuply:softphone-answer", onAnswer);
      window.removeEventListener(
        "bizuply:softphone-open-incoming",
        onOpenIncoming
      );
      window.removeEventListener("bizuply:softphone-reject", onReject);
    };
  }, [status.voipReady]);

  // Socket incoming
  useEffect(() => {
    if (!socket) return;

    const onIncoming = (payload: any) => {
      const targets = Array.isArray(payload?.targetUserIds)
        ? payload.targetUserIds.map((id: unknown) => String(id))
        : [];
      const me = String(user?._id || user?.userId || user?.id || "");
      if (targets.length && me && !targets.includes(me)) return;
      if (getAdminSoftphoneState().activeCall || telnyxCall) return;
      // Classic ring: show Answer UI + register WebRTC before transfer INVITE. No auto-answer.
      presentIncomingSoftphoneCall({
        phone: payload?.fromNumber || "שיחה נכנסת",
        contactName: payload?.contactName || "שיחה נכנסת",
        callSid: payload?.callSid || null,
        logId: payload?.callId || null,
        mode: payload?.mode === "voip" ? "voip" : "device",
      });
      setSoftphoneOpen(true);
      void prepareSoftphoneIncoming().catch(() => {});
    };

    socket.emit("joinRoom", "admin-support");
    const me = String(user?._id || user?.userId || user?.id || "");
    if (me) socket.emit("joinRoom", `softphone-user-${me}`);
    socket.on("softphone:incoming", onIncoming);
    return () => {
      socket.off("softphone:incoming", onIncoming);
    };
  }, [socket, user]);

  // Keep VoIP client registered for inbound when ready (Telnyx JWT preferred).
  // Disconnect on host unmount / logout — never leave a shared credential session alive.
  useEffect(() => {
    let cancelled = false;
    telnyxHostMountCount += 1;

    (async () => {
      const voip = await loadStatus();
      if (!voip || cancelled) return;
      try {
        const auth = await fetchSoftphoneAuth();
        if (cancelled) return;

        const provider =
          auth.provider === "telnyx" || auth.provider === "twilio"
            ? auth.provider
            : null;
        if (!provider) return;
        voipProvider = provider;

        if (provider === "telnyx") {
          if (!auth.login_token) return;
          if (
            typeof Notification !== "undefined" &&
            Notification.permission === "default"
          ) {
            void Notification.requestPermission().catch(() => {});
          }
          await ensureSoftphoneLine();
          return;
        }

        const device = await ensureTwilioDevice(String(auth.token || ""));
        if (!twilioIncomingBound) {
          twilioIncomingBound = true;
          device.on("incoming", (call: any) => {
            pendingIncomingTwilioCall = call;
            const from =
              call?.parameters?.From ||
              call?.parameters?.from ||
              "שיחה נכנסת";
            presentIncomingSoftphoneCall({
              phone: from,
              contactName: "שיחה נכנסת",
              callSid: call?.parameters?.CallSid || null,
              mode: "voip",
            });

            call.on("cancel", () => {
              if (pendingIncomingTwilioCall === call) {
                pendingIncomingTwilioCall = null;
              }
              const current = getAdminSoftphoneState().activeCall;
              if (current?.status === "incoming") {
                void endCallRef.current("no-answer");
              }
            });
          });
        }
      } catch {
        /* device mode / softphone disabled */
      }
    })();

    const onPageHide = () => {
      window.dispatchEvent(
        new CustomEvent("bizuply:softphone-line", { detail: { registered: false } })
      );
      if (isIosDevice()) {
        reportPresence(telnyxClient ? "background" : "offline", true);
        return;
      }
      if (telnyxReady) reportPresence(currentPresenceStatus(), true);
    };
    const onPageShow = () => {
      void recoverSoftphoneLine();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void recoverSoftphoneLine();
    };
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", onVisible);
      cancelled = true;
      telnyxHostMountCount = Math.max(0, telnyxHostMountCount - 1);
      if (telnyxHostMountCount === 0) {
        disconnectSoftphoneVoip();
      }
    };
  }, [loadStatus]);

  useEffect(() => {
    if (!open) return;
    void loadStatus();
    if (tab === "contacts") void loadContacts(query);
    if (tab === "history") void loadCalls();
  }, [open, tab, loadStatus, loadContacts, loadCalls, query]);

  useEffect(() => {
    if (!open || tab !== "contacts") return;
    const id = window.setTimeout(() => {
      void loadContacts(query);
    }, 220);
    return () => window.clearTimeout(id);
  }, [query, open, tab, loadContacts]);

  const zeroLongPressRef = useRef(false);
  const zeroTimerRef = useRef<number | null>(null);

  const clearZeroTimer = useCallback(() => {
    if (zeroTimerRef.current != null) {
      window.clearTimeout(zeroTimerRef.current);
      zeroTimerRef.current = null;
    }
  }, []);

  const insertPlus = useCallback(() => {
    setDigits((prev) => sanitizeDialInput(`+${prev}`));
    setError("");
  }, []);

  const appendDigit = useCallback((digit: string) => {
    setDigits((prev) => sanitizeDialInput(`${prev}${digit}`));
    setError("");
  }, []);

  const beginZeroPress = useCallback(() => {
    clearZeroTimer();
    zeroLongPressRef.current = false;
    zeroTimerRef.current = window.setTimeout(() => {
      zeroLongPressRef.current = true;
      insertPlus();
    }, 450);
  }, [clearZeroTimer, insertPlus]);

  const endZeroPress = useCallback(() => {
    clearZeroTimer();
    if (!zeroLongPressRef.current) return;
    window.setTimeout(() => {
      zeroLongPressRef.current = false;
    }, 700);
  }, [clearZeroTimer]);

  // Physical keyboard dialing while softphone dial pad is open.
  useEffect(() => {
    if (!open || tab !== "dial") return;
    if (activeCall) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = String(target?.tagName || "").toLowerCase();
      const inDigitsField = Boolean(
        target?.closest?.("[data-softphone-digits]")
      );
      // Don't steal typing from other fields (e.g. contact name).
      if (tag === "textarea") return;
      if (tag === "input" && !inDigitsField) return;

      const key = event.key;
      if (/^[0-9*#]$/.test(key)) {
        event.preventDefault();
        appendDigit(key);
        return;
      }
      if (key === "+") {
        event.preventDefault();
        insertPlus();
        return;
      }
      if (key === "Backspace") {
        event.preventDefault();
        setDigits((prev) => prev.slice(0, -1));
        setError("");
        return;
      }
      if (key === "Enter") {
        event.preventDefault();
        void startCall();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, tab, activeCall, appendDigit, insertPlus, startCall]);

  const toggleMute = useCallback(() => {
    const current = getAdminSoftphoneState().activeCall;
    if (!current || current.held) return;
    const next = !current.muted;
    if (current.mode === "voip") setVoipMuted(next);
    patchActiveSoftphoneCall({ muted: next });
  }, []);

  const toggleHold = useCallback(() => {
    const current = getAdminSoftphoneState().activeCall;
    if (!current || current.status !== "in-progress") return;

    const nextHeld = !current.held;
    if (nextHeld) {
      mutedBeforeHold = Boolean(current.muted);
      if (current.mode === "voip") setVoipMuted(true);
      startHoldMusic();
      patchActiveSoftphoneCall({ held: true, muted: true });
      return;
    }

    stopHoldMusic();
    const restoreMuted = mutedBeforeHold;
    mutedBeforeHold = false;
    if (current.mode === "voip") setVoipMuted(restoreMuted);
    patchActiveSoftphoneCall({ held: false, muted: restoreMuted });
  }, []);

  const toggleSpeaker = useCallback(() => {
    const current = getAdminSoftphoneState().activeCall;
    if (!current) return;
    patchActiveSoftphoneCall({ speakerOn: !current.speakerOn });
  }, []);

  const simulateIncoming = useCallback(async () => {
    if (simulating) return;
    setSimulating(true);
    try {
      const res = await API.post("/admin/softphone/simulate-incoming", {
        fromNumber: digits || "+12105551234",
        contactName: contactName || "בדיקת שיחה נכנסת",
      });
      presentIncomingSoftphoneCall({
        phone: res.data?.call?.fromNumber || digits || "+12105551234",
        contactName:
          res.data?.call?.contactName || contactName || "בדיקת שיחה נכנסת",
        callSid: res.data?.notify?.payload?.callSid || null,
        logId: res.data?.call?._id || null,
        mode: status.mode,
      });
    } catch (err: any) {
      setError(
        err?.response?.data?.message || "לא הצלחנו לשלוח שיחה נכנסת לבדיקה"
      );
    } finally {
      setSimulating(false);
    }
  }, [simulating, digits, contactName, status.mode]);

  const inCall = Boolean(activeCall) &&
    ["connecting", "ringing", "incoming", "in-progress"].includes(
      activeCall?.status || ""
    );
  const isIncoming = activeCall?.status === "incoming";

  const showLauncher = launcher !== "hidden";
  const fabLauncher = launcher === "fab";

  return (
    <div
      className={fabLauncher ? "inline-flex flex-col items-end" : "inline-flex"}
      ref={rootRef}
    >
      {showLauncher ? (
        <button
          type="button"
          data-softphone-launcher="true"
          onClick={() => {
            toggleSoftphoneOpen();
            // Warm mic permission once when opening (not every Answer).
            void ensureMicrophoneAccess().catch(() => {});
          }}
          aria-label="סופטפון"
          className={[
            "relative inline-flex items-center justify-center border shadow-sm transition hover:-translate-y-0.5 hover:shadow-md",
            fabLauncher
              ? "h-14 w-14 rounded-full shadow-lg shadow-teal-500/25 sm:h-16 sm:w-16"
              : "h-11 w-11 rounded-2xl sm:h-12 sm:w-12",
            isIncoming
              ? "border-emerald-300 bg-gradient-to-br from-emerald-50 to-white text-emerald-600"
              : inCall
                ? "border-teal-300 bg-gradient-to-br from-teal-50 to-white text-teal-600"
                : open
                  ? "border-violet-300 bg-gradient-to-br from-[#F3EEFF] to-white text-[#7C4DFF]"
                  : fabLauncher
                    ? "border-teal-200 bg-gradient-to-br from-white to-teal-50 text-teal-700"
                    : "border-slate-200 bg-white text-slate-500 hover:border-violet-200 hover:text-[#7C4DFF]",
          ].join(" ")}
        >
          {isIncoming ? (
            <motion.span
              animate={{ rotate: [0, -12, 12, -8, 8, 0], scale: [1, 1.08, 1] }}
              transition={{ duration: 1.1, repeat: Infinity }}
              className="inline-flex"
            >
              <PhoneIncoming
                className={fabLauncher ? "h-6 w-6" : "h-5 w-5"}
                strokeWidth={2.2}
              />
            </motion.span>
          ) : inCall ? (
            <PhoneCall
              className={fabLauncher ? "h-6 w-6" : "h-5 w-5"}
              strokeWidth={2.2}
            />
          ) : (
            <Phone
              className={fabLauncher ? "h-6 w-6" : "h-5 w-5"}
              strokeWidth={2.2}
            />
          )}
          {(inCall || isIncoming) && (
            <span className="absolute -right-1 -top-1 h-3 w-3 animate-pulse rounded-full bg-emerald-500 ring-2 ring-white" />
          )}
        </button>
      ) : null}

      <AnimatePresence>
        {open && (
          <motion.button
            key="softphone-backdrop"
            type="button"
            aria-label="סגור סופטפון"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={ADMIN_MOBILE_BACKDROP_CLASS}
            onClick={() => setSoftphoneOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.2 }}
            data-softphone-panel="true"
            onMouseDown={(event) => event.stopPropagation()}
            className={ADMIN_FLOATING_PANEL_CLASS}
            dir="rtl"
            style={{ fontFamily: '"Assistant", "Rubik", sans-serif' }}
          >
            <div className="mx-auto mb-1 mt-2 h-1.5 w-12 shrink-0 rounded-full bg-slate-200 sm:hidden" />
            {error?.includes("מיקרופון") ? (
              <div className="mx-3 mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800">
                מיקרופון חסום. בהגדרות האתר bizuply.com בחרו{" "}
                <span className="font-black">מיקרופון → אפשר</span> (זה לא
                בהגדרות התראות).
              </div>
            ) : null}
            <div className="relative shrink-0 overflow-hidden border-b border-white/10 px-4 pb-4 pt-4 text-white">
              <div
                className={[
                  "absolute inset-0",
                  isIncoming
                    ? "bg-[linear-gradient(135deg,#059669_0%,#0D9488_55%,#7C4DFF_100%)]"
                    : "bg-[linear-gradient(135deg,#5B2CFF_0%,#7C4DFF_45%,#14B8A6_100%)]",
                ].join(" ")}
              />
              <div className="absolute -left-10 top-0 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
                    {isIncoming ? (
                      <PhoneIncoming className="h-5 w-5" />
                    ) : (
                      <Phone className="h-5 w-5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-base font-black">
                      {isIncoming
                        ? "שיחה נכנסת"
                        : activeCall?.direction === "outbound"
                          ? "שיחה יוצאת"
                          : "סופטפון"}
                    </p>
                    <p className="truncate text-[11px] font-bold text-white/80">
                      {lineRegistered
                        ? `מחובר · ${status.callerId || "הקו העסקי"}`
                        : isIosDevice()
                          ? "לא מחובר — באייפון הקו פעיל רק כשהדף בחזית"
                          : status.voipReady
                            ? "מתחבר לשיחות נכנסות"
                            : "חיוג · אנשי קשר · שיחות נכנסות"}
                    </p>
                    {isIosDevice() ? (
                      <p className="mt-1 text-[10px] font-bold leading-4 text-white/75">
                        מעבר לאפליקציה אחרת או נעילת המסך מנתקים את השיחה. התראה
                        אפשרית רק מ־Bizuply שמותקן למסך הבית, והיא לא משאירה את
                        השיחה זמינה למענה. מסך נעול באופן אמין דורש אפליקציית iPhone.
                      </p>
                    ) : null}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSoftphoneOpen(false)}
                  aria-label="סגור"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white/10 text-white transition hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {!inCall && (
                <div className="relative mt-4 grid grid-cols-3 gap-1 rounded-2xl bg-black/15 p-1">
                  {(
                    [
                      ["dial", "חיוג", Grid3X3],
                      ["contacts", "אנשי קשר", UserRound],
                      ["history", "היסטוריה", History],
                    ] as const
                  ).map(([key, label, Icon]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTab(key)}
                      className={[
                        "inline-flex h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-black transition",
                        tab === key
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-white/80 hover:bg-white/10 hover:text-white",
                      ].join(" ")}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-hidden bg-[radial-gradient(circle_at_top,#F8F5FF_0%,#FFFFFF_42%)]">
              {isIncoming ? (
                <div className="flex h-full flex-col items-center justify-between px-6 py-8 text-center">
                  <div>
                    <motion.div
                      className="mx-auto mb-5 grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-xl shadow-emerald-500/35"
                      animate={{
                        scale: [1, 1.06, 1],
                        boxShadow: [
                          "0 18px 40px rgba(16,185,129,0.35)",
                          "0 18px 55px rgba(20,184,166,0.45)",
                          "0 18px 40px rgba(16,185,129,0.35)",
                        ],
                      }}
                      transition={{ duration: 1.4, repeat: Infinity }}
                    >
                      <PhoneIncoming className="h-12 w-12" />
                    </motion.div>
                    <p className="text-xl font-black text-slate-900">
                      {activeCall?.contactName || "שיחה נכנסת"}
                    </p>
                    <p
                      className="mt-1 text-lg font-bold tracking-wide text-slate-500"
                      dir="ltr"
                    >
                      {formatDisplayPhone(activeCall?.phone || "")}
                    </p>
                    <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700 ring-1 ring-emerald-100">
                      <BellRing className="h-3.5 w-3.5" />
                      מצלצל · {formatCallDuration(elapsedSec)}
                    </p>
                  </div>

                  <div className="flex w-full items-end justify-center gap-10 pb-2">
                    <ActionButton
                      label="דחה"
                      tone="rose"
                      size="xl"
                      onClick={() => void rejectIncoming()}
                    >
                      <PhoneOff className="h-8 w-8" />
                    </ActionButton>
                    <ActionButton
                      label="ענה"
                      tone="emerald"
                      size="xl"
                      onClick={() => void acceptIncoming()}
                    >
                      <Phone className="h-8 w-8" />
                    </ActionButton>
                  </div>
                </div>
              ) : inCall ? (
                <div className="flex h-full flex-col items-center justify-between px-6 py-8 text-center">
                  <div>
                    <motion.div
                      className="mx-auto mb-5 grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-[#7C4DFF] to-teal-500 text-white shadow-xl shadow-[#7C4DFF]/30"
                      animate={{
                        boxShadow: [
                          "0 16px 40px rgba(124,77,255,0.28)",
                          "0 16px 48px rgba(20,184,166,0.35)",
                          "0 16px 40px rgba(124,77,255,0.28)",
                        ],
                      }}
                      transition={{ duration: 2.2, repeat: Infinity }}
                    >
                      <PhoneCall className="h-10 w-10" />
                    </motion.div>
                    <p className="text-xl font-black text-slate-900">
                      {activeCall?.contactName ||
                        (activeCall?.direction === "inbound"
                          ? "שיחה נכנסת"
                          : "שיחה יוצאת")}
                    </p>
                    <p
                      className="mt-1 text-lg font-bold tracking-wide text-slate-500"
                      dir="ltr"
                    >
                      {formatDisplayPhone(activeCall?.phone || "")}
                    </p>
                    <p className="mt-3 text-sm font-black text-[#7C4DFF]">
                      {activeCall?.status === "connecting"
                        ? "מתחבר..."
                        : activeCall?.status === "ringing"
                          ? "מצלצל..."
                          : activeCall?.held
                            ? "בהמתנה"
                            : formatCallDuration(elapsedSec)}
                    </p>
                    {activeCall?.held ? (
                      <p className="mt-2 text-xs font-bold text-amber-600">
                        נגן המתנה פעיל · המיקרופון מושתק
                      </p>
                    ) : null}
                    {activeCall?.error ? (
                      <p className="mt-3 text-xs font-bold text-rose-600">
                        {activeCall.error}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex w-full flex-wrap items-end justify-center gap-4 pb-1 sm:gap-5">
                    <ActionButton
                      label={activeCall?.muted ? "השמע" : "השתק"}
                      tone="amber"
                      active={Boolean(activeCall?.muted)}
                      disabled={
                        activeCall?.mode !== "voip" || Boolean(activeCall?.held)
                      }
                      onClick={toggleMute}
                    >
                      {activeCall?.muted ? (
                        <MicOff className="h-5 w-5" />
                      ) : (
                        <Mic className="h-5 w-5" />
                      )}
                    </ActionButton>

                    <ActionButton
                      label={activeCall?.held ? "המשך" : "המתנה"}
                      tone="amber"
                      active={Boolean(activeCall?.held)}
                      disabled={activeCall?.status !== "in-progress"}
                      onClick={toggleHold}
                    >
                      {activeCall?.held ? (
                        <Play className="h-5 w-5" />
                      ) : (
                        <Pause className="h-5 w-5" />
                      )}
                    </ActionButton>

                    <ActionButton
                      label="נתק"
                      tone="rose"
                      size="xl"
                      onClick={() => void endCall()}
                    >
                      <PhoneOff className="h-8 w-8" />
                    </ActionButton>

                    <ActionButton
                      label={activeCall?.speakerOn ? "רמקול" : "שקט"}
                      tone="violet"
                      active={Boolean(activeCall?.speakerOn)}
                      onClick={toggleSpeaker}
                    >
                      {activeCall?.speakerOn ? (
                        <Volume2 className="h-5 w-5" />
                      ) : (
                        <VolumeX className="h-5 w-5" />
                      )}
                    </ActionButton>
                  </div>
                </div>
              ) : tab === "dial" ? (
                <div className="flex h-full flex-col px-4 py-4">
                  <div className="mb-3 rounded-[24px] border border-violet-100 bg-white/80 px-4 py-4 shadow-sm backdrop-blur">
                    <input
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="שם איש קשר (אופציונלי)"
                      className="mb-2 w-full border-0 bg-transparent text-sm font-bold text-slate-700 outline-none placeholder:text-slate-300"
                    />
                    <div
                      className="flex items-center gap-2"
                      data-softphone-digits="true"
                      dir="ltr"
                    >
                      <button
                        type="button"
                        onClick={insertPlus}
                        aria-label="הוספת פלוס לחיוג בינלאומי"
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-200 bg-[#F3EEFF] text-xl font-black leading-none text-[#7C4DFF]"
                      >
                        +
                      </button>
                      <input
                        value={digits}
                        onChange={(e) => setDigits(sanitizeDialInput(e.target.value))}
                        placeholder="הזינו מספר לחיוג"
                        dir="ltr"
                        inputMode="tel"
                        autoComplete="tel"
                        autoFocus
                        className="w-full border-0 bg-transparent text-center text-3xl font-black tracking-wide text-slate-900 outline-none placeholder:text-slate-300"
                      />
                      {digits ? (
                        <button
                          type="button"
                          onClick={() => setDigits((p) => p.slice(0, -1))}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-50 hover:text-slate-700"
                          aria-label="מחק ספרה"
                        >
                          <Delete className="h-5 w-5" />
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {error ? (
                    <p
                      role="alert"
                      className="mb-2 text-center text-xs font-bold text-rose-600"
                    >
                      {error}
                    </p>
                  ) : (
                    <p className="mb-2 text-center text-[11px] font-bold text-slate-400">
                      {status.message || "חייגו מספר או בחרו לקוח מהרשימה"}
                    </p>
                  )}

                  <div
                    className="grid flex-1 grid-cols-3 content-center gap-2 px-1 sm:gap-2.5"
                    dir="ltr"
                  >
                    {KEYPAD.map((key) => (
                      <button
                        key={key.digit}
                        type="button"
                        onPointerDown={
                          key.digit === "0"
                            ? (event) => {
                                if (event.button !== 0 && event.pointerType === "mouse") {
                                  return;
                                }
                                try {
                                  event.currentTarget.setPointerCapture(event.pointerId);
                                } catch {
                                  /* older Safari still delivers pointerup */
                                }
                                beginZeroPress();
                              }
                            : undefined
                        }
                        onPointerUp={key.digit === "0" ? endZeroPress : undefined}
                        onPointerCancel={key.digit === "0" ? endZeroPress : undefined}
                        onContextMenu={
                          key.digit === "0"
                            ? (event) => event.preventDefault()
                            : undefined
                        }
                        onClick={() => {
                          if (key.digit === "0" && zeroLongPressRef.current) {
                            zeroLongPressRef.current = false;
                            return;
                          }
                          appendDigit(key.digit);
                        }}
                        style={
                          key.digit === "0"
                            ? { WebkitTouchCallout: "none", WebkitUserSelect: "none", touchAction: "manipulation" }
                            : undefined
                        }
                        className="group flex h-[56px] flex-col items-center justify-center rounded-[20px] border border-slate-100 bg-white shadow-[0_8px_20px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-[0_12px_24px_rgba(124,77,255,0.12)] active:scale-[0.98] sm:h-[62px] sm:rounded-[22px]"
                      >
                        <span className="text-2xl font-black text-slate-900">
                          {key.digit}
                        </span>
                        {key.letters ? (
                          <span className="text-[10px] font-bold tracking-[0.18em] text-slate-400">
                            {key.letters}
                          </span>
                        ) : (
                          <span className="h-3" />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      data-softphone-dial="true"
                      disabled={busy}
                      aria-busy={busy}
                      onMouseDown={(event) => event.stopPropagation()}
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        void startCall();
                      }}
                      className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-[22px] bg-gradient-to-l from-emerald-500 to-teal-500 text-base font-black text-white shadow-lg shadow-emerald-500/25 transition hover:brightness-105 disabled:opacity-60"
                    >
                      {busy ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Phone className="h-5 w-5" />
                      )}
                      {busy ? "מחייג..." : "חיוג"}
                    </button>
                    <button
                      type="button"
                      disabled={simulating}
                      onClick={() => void simulateIncoming()}
                      title="בדיקת שיחה נכנסת + התראת PWA עם ענה"
                      className="inline-flex h-14 w-14 items-center justify-center rounded-[22px] border border-violet-200 bg-[#F3EEFF] text-[#7C4DFF] shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60"
                    >
                      {simulating ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <PhoneIncoming className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
              ) : tab === "contacts" ? (
                <div className="flex h-full flex-col">
                  <div className="border-b border-slate-100 p-3">
                    <div className="flex h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3">
                      <Search className="h-4 w-4 text-slate-400" />
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="חיפוש לקוח, נרשם או מספר..."
                        className="w-full bg-transparent text-sm font-bold text-slate-700 outline-none placeholder:text-slate-300"
                      />
                    </div>
                  </div>
                  <div className="min-h-0 flex-1 overflow-y-auto p-3">
                    {loadingContacts ? (
                      <div className="flex min-h-[220px] items-center justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-[#7C4DFF]" />
                      </div>
                    ) : contacts.length === 0 ? (
                      <div className="flex min-h-[220px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
                        <UserRound className="mb-3 h-8 w-8 text-slate-300" />
                        <p className="text-sm font-black text-slate-700">
                          אין אנשי קשר עם טלפון
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {contacts.map((contact) => (
                          <div
                            key={contact.id}
                            className="flex w-full items-center gap-3 rounded-3xl border border-slate-100 bg-white p-3 text-right shadow-sm"
                          >
                            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#F3EEFF] to-teal-50 text-[#7C4DFF]">
                              <UserRound className="h-5 w-5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-black text-slate-900">
                                {contact.name}
                              </span>
                              <span
                                className="mt-0.5 block truncate text-xs font-bold text-slate-500"
                                dir="ltr"
                              >
                                {formatDisplayPhone(contact.phone)}
                              </span>
                              <span className="mt-1 inline-flex rounded-full bg-slate-50 px-2 py-0.5 text-[10px] font-black text-slate-500 ring-1 ring-slate-100">
                                {SOURCE_LABEL[contact.source] || contact.source}
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                void startCall({
                                  phone: contact.phone,
                                  name: contact.name,
                                  source: contact.source,
                                  refId: contact.refId,
                                })
                              }
                              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/25 transition hover:-translate-y-0.5"
                              aria-label={`חייג אל ${contact.name}`}
                            >
                              <Phone className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-full overflow-y-auto p-3">
                  {loadingCalls ? (
                    <div className="flex min-h-[220px] items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin text-[#7C4DFF]" />
                    </div>
                  ) : calls.length === 0 ? (
                    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
                      <History className="mb-3 h-8 w-8 text-slate-300" />
                      <p className="text-sm font-black text-slate-700">
                        עדיין אין היסטוריית שיחות
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {calls.map((call) => {
                        const remote =
                          call.direction === "inbound"
                            ? call.fromNumber || call.toNumber
                            : call.toNumber;
                        const missed =
                          call.status === "no-answer" ||
                          call.status === "failed" ||
                          call.status === "canceled";
                        return (
                          <button
                            key={call._id}
                            type="button"
                            onClick={() => {
                              setDigits(sanitizeDialInput(remote));
                              setContactName(call.contactName || "");
                              setTab("dial");
                            }}
                            className="flex w-full items-center gap-3 rounded-3xl border border-slate-100 bg-white p-3 text-right transition hover:border-violet-200 hover:bg-violet-50/40"
                          >
                            <span
                              className={[
                                "grid h-11 w-11 place-items-center rounded-2xl",
                                missed
                                  ? "bg-rose-50 text-rose-500"
                                  : call.direction === "inbound"
                                    ? "bg-sky-50 text-sky-600"
                                    : "bg-emerald-50 text-emerald-600",
                              ].join(" ")}
                            >
                              {missed ? (
                                <PhoneMissed className="h-5 w-5" />
                              ) : call.direction === "inbound" ? (
                                <PhoneIncoming className="h-5 w-5" />
                              ) : (
                                <PhoneCall className="h-5 w-5" />
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-black text-slate-900">
                                {call.contactName ||
                                  formatDisplayPhone(remote)}
                              </span>
                              <span
                                className="mt-0.5 block truncate text-xs font-bold text-slate-500"
                                dir="ltr"
                              >
                                {formatDisplayPhone(remote)}
                              </span>
                              <span className="mt-1 flex flex-wrap items-center gap-1.5">
                                <span
                                  className={[
                                    "inline-flex rounded-full px-2 py-0.5 text-[10px] font-black ring-1",
                                    call.direction === "inbound"
                                      ? "bg-sky-50 text-sky-700 ring-sky-100"
                                      : "bg-emerald-50 text-emerald-700 ring-emerald-100",
                                  ].join(" ")}
                                >
                                  {call.direction === "inbound"
                                    ? "שיחה נכנסת"
                                    : "שיחה יוצאת"}
                                </span>
                                <span
                                  className={[
                                    "inline-flex rounded-full px-2 py-0.5 text-[10px] font-black ring-1",
                                    statusTone(call.status),
                                  ].join(" ")}
                                >
                                  {statusLabel(call.status)}
                                </span>
                              </span>
                            </span>
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                              <Phone className="h-4 w-4" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {inCall && !open && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-[9998] w-[min(440px,calc(100vw-24px))] -translate-x-1/2 px-2"
            dir="rtl"
          >
            <div
              className={[
                "flex items-center gap-3 rounded-[28px] px-4 py-3 text-white shadow-2xl",
                isIncoming
                  ? "border border-emerald-300/40 bg-gradient-to-l from-emerald-700 via-teal-800 to-slate-900"
                  : "border border-emerald-200/70 bg-gradient-to-l from-slate-900 via-[#2A1B5E] to-teal-900",
              ].join(" ")}
            >
              <button
                type="button"
                onClick={() => setSoftphoneOpen(true)}
                className="flex min-w-0 flex-1 items-center gap-3 text-right"
              >
                <span className="relative grid h-11 w-11 place-items-center rounded-2xl bg-white/10">
                  {isIncoming ? (
                    <PhoneIncoming className="h-5 w-5 text-emerald-300" />
                  ) : (
                    <PhoneCall className="h-5 w-5 text-emerald-300" />
                  )}
                  <span className="absolute -left-0.5 -top-0.5 h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-black">
                    {activeCall?.contactName ||
                      (isIncoming ? "שיחה נכנסת" : "שיחה פעילה")}
                  </span>
                  <span className="block text-xs font-bold text-white/70">
                    {isIncoming
                      ? "לחצו לענות"
                      : activeCall?.status === "ringing"
                        ? "מצלצל..."
                        : formatCallDuration(elapsedSec)}
                  </span>
                </span>
              </button>

              {isIncoming ? (
                <>
                  <button
                    type="button"
                    onClick={() => void rejectIncoming()}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500 text-white shadow-lg"
                    aria-label="דחה"
                  >
                    <PhoneOff className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void acceptIncoming()}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg"
                    aria-label="ענה"
                  >
                    <Phone className="h-5 w-5" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => void endCall()}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500 text-white shadow-lg shadow-rose-500/30"
                  aria-label="נתק"
                >
                  <PhoneOff className="h-5 w-5" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
