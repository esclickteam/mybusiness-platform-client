import type { InboxSalesAutomation, WhatsAppConversation } from "../../../../api/whatsappApi";

export type InboxListFilter = "all" | "unread" | "leads" | "customers" | "assigned";

export function conversationUnreadCount(
  conversation: Pick<
    WhatsAppConversation,
    "agentUnreadCount" | "unreadCount" | "lastDirection"
  >
) {
  if (typeof conversation.agentUnreadCount === "number") {
    return conversation.agentUnreadCount;
  }
  if (typeof conversation.unreadCount === "number") return conversation.unreadCount;
  return conversation.lastDirection === "inbound" ? 1 : 0;
}

export function conversationInitials(conversation: Pick<WhatsAppConversation, "recipientName" | "phone">) {
  const name = String(conversation.recipientName || "").trim();
  if (name) {
    const parts = name.split(/\s+/).filter(Boolean).slice(0, 2);
    const letters = parts.map((part) => part[0]).join("");
    if (letters) return letters.toUpperCase();
  }
  const digits = String(conversation.phone || "").replace(/\D/g, "");
  return digits.slice(-2) || "?";
}

export function inboxReplyErrorMessage(
  error: {
    response?: { data?: { error?: unknown; code?: string } };
    message?: string;
  } | null,
  fallback: string
) {
  const data = error?.response?.data;
  if (data?.code === "SESSION_CLOSED") return fallback;
  const fromApi = typeof data?.error === "string" ? data.error.trim() : "";
  if (fromApi) return fromApi;
  return fallback;
}

export function conversationSessionOpen(
  conversation: Pick<WhatsAppConversation, "sessionOpen" | "lastInboundAt">,
  now = Date.now()
) {
  if (typeof conversation.sessionOpen === "boolean") return conversation.sessionOpen;
  if (!conversation.lastInboundAt) return false;
  const at = new Date(conversation.lastInboundAt).getTime();
  if (!Number.isFinite(at)) return false;
  return now - at < 24 * 60 * 60 * 1000;
}

export function inboxSalesActions(conversation?: Pick<WhatsAppConversation, "salesAutomation"> | null) {
  const sales: InboxSalesAutomation = conversation?.salesAutomation || {};
  const paused = sales.paused === true;
  const active = sales.active === true && !paused;
  return { showResume: paused, showActive: active, showPause: active };
}

export function filterInboxConversations(
  conversations: WhatsAppConversation[],
  filter: InboxListFilter,
  query: string,
  currentUserId?: string
) {
  const needle = query.trim().toLowerCase();
  return conversations.filter((conversation) => {
    if (filter === "unread" && conversationUnreadCount(conversation) < 1) return false;
    if (filter === "leads" && !conversation.leadId) return false;
    if (filter === "customers" && !conversation.crmClientId) return false;
    if (filter === "assigned") {
      if (!currentUserId || String(conversation.assignedToUserId || "") !== String(currentUserId)) {
        return false;
      }
    }
    if (!needle) return true;
    const haystack = `${conversation.recipientName || ""} ${conversation.phone || ""} ${conversation.lastBody || ""}`.toLowerCase();
    return haystack.includes(needle);
  });
}
