import type { CrmActivityItem } from "@/pages/business/dashboardPages/crmpages/workspace/crmWorkspaceApi";

export type DashboardFeedItem = {
  id: string;
  module: "crm" | "whatsapp" | "automations";
  at: string;
  title: string;
  detail: string;
  href: string;
};

type WhatsAppLog = {
  _id?: string;
  recipientName?: string;
  recipientPhone?: string;
  direction?: string;
  status?: string;
  body?: string;
  createdAt?: string;
  sentAt?: string | null;
};

type AutomationRun = {
  executionId: string;
  workflowId?: string;
  workflowName?: string;
  status?: string;
  eventType?: string;
  createdAt?: string;
  failedNodeId?: string;
};

function maskPhone(phone?: string) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length < 4) return "";
  return `···${digits.slice(-4)}`;
}

export function isOpenWorkspaceTask(task: {
  status?: unknown;
  done?: unknown;
}) {
  if (task.done === true) return false;
  const status = String(task.status || "").toLowerCase();
  return status !== "completed" && status !== "done" && status !== "cancelled";
}

export function sortOpenTasks<T extends { dueAt?: unknown }>(tasks: T[], now = Date.now()) {
  return [...tasks].sort((left, right) => {
    const leftAt = Date.parse(String(left.dueAt || ""));
    const rightAt = Date.parse(String(right.dueAt || ""));
    const leftOpen = Number.isFinite(leftAt);
    const rightOpen = Number.isFinite(rightAt);
    if (!leftOpen && !rightOpen) return 0;
    if (!leftOpen) return 1;
    if (!rightOpen) return -1;
    const leftOverdue = leftAt < now;
    const rightOverdue = rightAt < now;
    if (leftOverdue !== rightOverdue) return leftOverdue ? -1 : 1;
    return leftAt - rightAt;
  });
}

export function buildDashboardActivity(input: {
  crm: CrmActivityItem[];
  whatsapp: WhatsAppLog[];
  automations: AutomationRun[];
  basePath: string;
  limit?: number;
}): DashboardFeedItem[] {
  const items: DashboardFeedItem[] = [];

  for (const event of input.crm) {
    if (!event?.at) continue;
    items.push({
      id: `crm:${event.id}`,
      module: "crm",
      at: event.at,
      title: event.leadName || event.type,
      detail: event.text || event.type,
      href: event.leadId
        ? `${input.basePath}/crm/leads?leadId=${encodeURIComponent(event.leadId)}`
        : `${input.basePath}/crm/leads`,
    });
  }

  for (const log of input.whatsapp) {
    const at = log.createdAt || log.sentAt || "";
    if (!at) continue;
    const who = String(log.recipientName || "").trim() || maskPhone(log.recipientPhone);
    items.push({
      id: `wa:${log._id || at}`,
      module: "whatsapp",
      at,
      title: who,
      detail: [log.direction, log.status, String(log.body || "").slice(0, 80)]
        .filter(Boolean)
        .join(" · "),
      href: `${input.basePath}/whatsapp/inbox`,
    });
  }

  for (const run of input.automations) {
    if (!run.createdAt) continue;
    items.push({
      id: `auto:${run.executionId}`,
      module: "automations",
      at: run.createdAt,
      title: run.workflowName || run.eventType || run.executionId,
      detail: [run.status, run.failedNodeId].filter(Boolean).join(" · "),
      href: `${input.basePath}/automations/runs`,
    });
  }

  return items
    .filter((item) => Number.isFinite(Date.parse(item.at)))
    .sort((left, right) => Date.parse(right.at) - Date.parse(left.at))
    .slice(0, input.limit || 12);
}
