export type AutomationRun = {
  state?: string;
  reason?: string;
  message?: string;
  executionId?: string;
  updatedAt?: string | null;
};

const STATES = ["active", "waiting", "completed", "paused", "failed", "not_started"] as const;

const FALLBACK: Record<(typeof STATES)[number], string> = {
  active: "פעילה",
  waiting: "ממתינה",
  completed: "הושלמה",
  paused: "מושהית",
  failed: "נכשלה",
  not_started: "לא הופעלה",
};

export function automationState(run?: AutomationRun | null) {
  const state = String(run?.state || "not_started");
  return (STATES as readonly string[]).includes(state)
    ? (state as (typeof STATES)[number])
    : "not_started";
}

export function automationRunLabel(
  run: AutomationRun | null | undefined,
  t: (key: string, opts?: { defaultValue?: string }) => string
) {
  const state = automationState(run);
  const label = t(`crm.workspace.automation.${state}`, { defaultValue: FALLBACK[state] });
  const message = String(run?.message || "").trim();
  return {
    state,
    label,
    text: message && message !== label ? `${label} — ${message}` : label,
  };
}
