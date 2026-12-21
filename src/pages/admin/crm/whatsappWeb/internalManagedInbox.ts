import { normalizeManagedConnectionId, type PublicWhatsAppThread } from "./whatsAppWebMessages";

/** Internal Bizuply CRM inbox sends only from the US managed number. */
export const INTERNAL_INBOX_CONNECTION_ID = "US_MANAGED";
export const INTERNAL_INBOX_DISPLAY_PHONE = "+1 210-944-4809";

export type InboxQuickFilter = "all" | "unread" | "manual" | "automation" | "failed";

export function isInternalInboxConnection(id?: string | null) {
  return normalizeManagedConnectionId(id) === INTERNAL_INBOX_CONNECTION_ID;
}

export function filterInternalInboxConnections<
  T extends { managedConnectionId?: string; connectionId?: string },
>(rows: T[]): T[] {
  return rows.filter((row) =>
    isInternalInboxConnection(row.managedConnectionId || row.connectionId)
  );
}

export function threadMatchesQuickFilter(
  row: Pick<
    PublicWhatsAppThread,
    "unreadCount" | "inboxStatus" | "lastStatus" | "handoffAckStatus"
  >,
  filter: InboxQuickFilter
) {
  if (filter === "unread") return Number(row.unreadCount || 0) > 0;
  if (filter === "manual") return row.inboxStatus === "waiting_for_staff";
  if (filter === "automation") return row.inboxStatus !== "waiting_for_staff";
  if (filter === "failed") {
    return row.lastStatus === "failed" || row.handoffAckStatus === "failed";
  }
  return true;
}
