import React, { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { btnPrimary, btnSecondary } from "../../../../styles/bizuplyUi";
import type {
  WhatsAppCoexistenceAccountEvents,
  WhatsAppCoexistenceApiLog,
  WhatsAppCoexistenceDecision,
  WhatsAppCoexistenceProgress,
  WhatsAppCoexistenceStatus,
} from "../../../../api/whatsappApi";
import { coexistenceSyncCopy } from "./coexistenceSyncCopy";

const RECONNECT_WAIT_MS = 15 * 60 * 1000;

function formatTime(value: string | number | null | undefined, language?: string) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString(language || undefined);
}

/** Polls the database-only progress endpoint while `enabled`. */
export function useCoexistenceProgress({
  enabled,
  intervalMs,
  refreshKey,
  load,
  onUpdate,
}: {
  enabled: boolean;
  intervalMs: number;
  refreshKey: string;
  load: () => Promise<WhatsAppCoexistenceProgress>;
  onUpdate: (progress: WhatsAppCoexistenceProgress) => void;
}) {
  const loadRef = useRef(load);
  const updateRef = useRef(onUpdate);
  loadRef.current = load;
  updateRef.current = onUpdate;

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = async () => {
      try {
        if (typeof document === "undefined" || !document.hidden) {
          const progress = await loadRef.current();
          if (!cancelled && progress) updateRef.current(progress);
        }
      } catch {
        /* keep the last known state and try again */
      }
      if (!cancelled) timer = setTimeout(tick, intervalMs);
    };
    void tick();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [enabled, intervalMs, refreshKey]);
}

export function coexistenceSyncRunning(status?: WhatsAppCoexistenceStatus) {
  if (status?.confirmation !== "confirmed") return false;
  return [status.contactsSyncStatus, status.historySyncStatus].some((value) =>
    ["pending", "started", "receiving"].includes(value || "")
  );
}

export function CoexistenceAccountEventsNotice({
  events,
  connected,
  expected,
  language,
}: {
  events?: WhatsAppCoexistenceAccountEvents | null;
  connected: boolean;
  expected?: { metaBusinessId: string; wabaId: string } | null;
  language?: string;
}) {
  const copy = coexistenceSyncCopy(language);
  const [now, setNow] = useState(() => Date.now());
  const disconnectedAt = events?.disconnectedAt ? new Date(events.disconnectedAt).getTime() : 0;
  const readyAt = disconnectedAt + RECONNECT_WAIT_MS;
  const waiting = !connected && disconnectedAt > 0 && now < readyAt;

  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(timer);
  }, [waiting]);

  const showExpected = !connected && Boolean(expected);
  if (!disconnectedAt && !events?.partnerAddedAt && !showExpected) return null;

  return (
    <div
      data-testid="coexistence-account-events"
      className={`mt-4 space-y-1 rounded-xl border px-4 py-3 text-xs font-medium ${
        connected ? "border-slate-200 bg-slate-50 text-slate-700" : "border-amber-200 bg-amber-50 text-amber-950"
      }`}
    >
      {disconnectedAt > 0 ? (
        <>
          <p className="text-sm font-black">
            {copy.disconnectTitle} (<bdi dir="ltr">{events?.disconnectEvent || "PARTNER_REMOVED"}</bdi>)
          </p>
          <p>
            {copy.receivedAt}: <bdi>{formatTime(disconnectedAt, language)}</bdi>
          </p>
          {events?.disconnectReason ? (
            <p>
              {copy.reason}: <bdi dir="ltr">{events.disconnectReason}</bdi>
              {events.disconnectInitiatedBy ? (
                <>
                  {" · "}
                  {copy.initiatedBy}: <bdi dir="ltr">{events.disconnectInitiatedBy}</bdi>
                </>
              ) : null}
            </p>
          ) : null}
          {!connected ? (
            <p className="font-bold">
              {waiting ? (
                <>
                  {copy.waitHint} <bdi>{formatTime(readyAt, language)}</bdi>
                </>
              ) : (
                copy.waitDone
              )}
            </p>
          ) : null}
        </>
      ) : null}
      {events?.partnerAddedAt ? (
        <p>
          {copy.partnerAdded}: <bdi>{formatTime(events.partnerAddedAt, language)}</bdi>
        </p>
      ) : null}
      {showExpected && expected ? (
        <p className="font-bold">
          {copy.expectedTitle} {copy.portfolio} <bdi dir="ltr">{expected.metaBusinessId}</bdi>
          {" · "}
          <bdi dir="ltr">WABA {expected.wabaId}</bdi>
        </p>
      ) : null}
    </div>
  );
}

function ConfirmationStep({
  status,
  language,
  onDecide,
}: {
  status: WhatsAppCoexistenceStatus;
  language?: string;
  onDecide: (decision: WhatsAppCoexistenceDecision) => Promise<void>;
}) {
  const copy = coexistenceSyncCopy(language);
  const [approvalSeen, setApprovalSeen] = useState(false);
  const [shareChats, setShareChats] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const onboardingId = status.onboardingId || "";

  const submit = async (decision: WhatsAppCoexistenceDecision) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      await onDecide(decision);
    } catch (err: any) {
      setError(err?.response?.data?.error || copy.submitError);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  return (
    <div
      data-testid="coexistence-confirmation"
      className="rounded-xl border-2 border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
    >
      <p className="font-black">{copy.confirmTitle}</p>
      <p className="mt-1 text-xs font-medium">{copy.confirmBody}</p>
      <label className="mt-3 flex items-center gap-2 text-xs font-semibold">
        <input type="checkbox" checked={approvalSeen} disabled={busy} onChange={(e) => setApprovalSeen(e.target.checked)} />
        {copy.approvalSeen}
      </label>
      <label className="mt-2 flex items-center gap-2 text-xs font-semibold">
        <input type="checkbox" checked={shareChats} disabled={busy} onChange={(e) => setShareChats(e.target.checked)} />
        {copy.shareChats}
      </label>
      <p className="mt-2 text-xs font-medium">{copy.onceNote}</p>
      {status.syncDeadlineAt ? (
        <p className="mt-1 text-xs font-medium">
          {copy.deadline}: <bdi>{formatTime(status.syncDeadlineAt, language)}</bdi>
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-2 text-xs font-semibold text-rose-700">
          {error}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className={btnPrimary}
          disabled={busy || !approvalSeen || !shareChats}
          onClick={() => void submit({ onboardingId, phoneApprovalSeen: true, shareChatsSelected: true })}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {busy ? copy.busy : copy.start}
        </button>
        <button
          type="button"
          className={btnSecondary}
          disabled={busy}
          onClick={() => void submit({ onboardingId, stop: true })}
        >
          {copy.stop}
        </button>
      </div>
    </div>
  );
}

export default function WhatsAppCoexistenceSyncPanel({
  status,
  apiLogs,
  language,
  labels,
  onDecide,
}: {
  status: WhatsAppCoexistenceStatus;
  apiLogs: WhatsAppCoexistenceApiLog[];
  language?: string;
  labels: { title: string; body: string; contacts: string; history: string };
  onDecide: (decision: WhatsAppCoexistenceDecision) => Promise<void>;
}) {
  const copy = coexistenceSyncCopy(language);
  const label = (value?: string) => (value ? copy.statuses[value] || value : "—");
  const progress = Math.max(0, Math.min(100, Number(status.historyProgress || 0)));
  const awaiting = status.confirmation === "awaiting";
  const rows = [
    { key: "contacts", title: labels.contacts, state: status.contactsSyncStatus, count: status.contactsImportedCount, requestId: status.contactsRequestId, trace: status.contactsFbtraceId, error: status.contactsSyncError },
    { key: "history", title: labels.history, state: status.historySyncStatus, count: status.historyImportedCount, requestId: status.historyRequestId, trace: status.historyFbtraceId, error: status.historySyncError },
  ];
  const orderedLogs = [...apiLogs].sort((a, b) => Number(Boolean(b.syncType)) - Number(Boolean(a.syncType)));

  return (
    <div className="space-y-3" data-testid="coexistence-sync-panel">
      {awaiting && status.importAvailable ? (
        <ConfirmationStep key={status.onboardingId} status={status} language={language} onDecide={onDecide} />
      ) : null}
      <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950">
        <p className="font-black">{labels.title}</p>
        <p className="mt-1 text-xs font-medium">{labels.body}</p>
        {status.confirmation === "stopped" ? <p className="mt-2 text-xs font-bold">{copy.stopped}</p> : null}
        {awaiting && !status.importAvailable ? <p className="mt-2 text-xs font-bold">{copy.expired}</p> : null}
        {coexistenceSyncRunning(status) ? (
          <p className="mt-2 flex items-center gap-1 text-xs font-semibold">
            <Loader2 className="h-3 w-3 animate-spin" /> {copy.live}
          </p>
        ) : null}
        <div className="mt-2 space-y-2">
          {rows.map((row) => (
            <div key={row.key} className="text-xs" data-testid={`coexistence-${row.key}`}>
              <p className="font-semibold">
                {row.title}: {label(row.state)}
                {row.key === "history" ? ` · ${progress}%` : ""}
                {` · ${copy.imported}: ${Number(row.count || 0)}`}
              </p>
              {row.key === "history" ? (
                <div
                  role="progressbar"
                  aria-label={row.title}
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-1 h-1.5 overflow-hidden rounded-full bg-sky-100"
                >
                  <div className="h-full bg-sky-600 transition-all" style={{ width: `${progress}%` }} />
                </div>
              ) : null}
              {row.requestId ? (
                <p className="mt-1 break-all font-mono text-[11px]" dir="ltr">request_id: {row.requestId}</p>
              ) : null}
              {row.trace ? (
                <p className="break-all font-mono text-[11px]" dir="ltr">fbtrace_id: {row.trace}</p>
              ) : null}
              {row.error ? <p className="mt-1 font-semibold text-rose-700">{row.error}</p> : null}
            </div>
          ))}
        </div>
        {status.confirmation === "confirmed" && rows.some((row) => row.state === "failed") ? (
          <p className="mt-2 text-xs font-medium text-rose-700">{copy.failedNote}</p>
        ) : null}
        {orderedLogs.length ? (
          <details className="mt-3 text-xs" open={orderedLogs.some((log) => log.syncType)}>
            <summary className="cursor-pointer font-bold">
              {copy.logTitle} ({orderedLogs.length})
            </summary>
            <ul className="mt-2 max-h-72 space-y-2 overflow-auto">
              {orderedLogs.map((log) => (
                <li key={log.id} className="rounded-lg bg-white/70 px-2 py-1.5">
                  <p className="font-semibold">
                    <bdi dir="ltr">{log.syncType || `${log.method || ""} ${log.path || log.operation}`}</bdi>
                    {" · "}
                    {label(log.outcome)}
                    {log.httpStatus ? ` · HTTP ${log.httpStatus}` : ""}
                    {" · "}
                    <bdi>{formatTime(log.requestedAt, language)}</bdi>
                  </p>
                  {log.requestId ? <p className="break-all font-mono text-[11px]" dir="ltr">request_id: {log.requestId}</p> : null}
                  {log.fbtraceId ? <p className="break-all font-mono text-[11px]" dir="ltr">fbtrace_id: {log.fbtraceId}</p> : null}
                  {log.errorMessage ? (
                    <p className="text-rose-700" dir="ltr">
                      {[log.errorCode, log.errorSubcode, log.errorMessage, log.errorDetails].filter(Boolean).join(" · ")}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>
    </div>
  );
}
