import type { WhatsAppConversation } from "../../../../api/whatsappApi";

export type InboxListFilter = "all" | "leads" | "customers";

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

export function filterInboxConversations(
  conversations: WhatsAppConversation[],
  filter: InboxListFilter,
  query: string
) {
  const needle = query.trim().toLowerCase();
  return conversations.filter((conversation) => {
    if (filter === "leads" && !conversation.leadId) return false;
    if (filter === "customers" && !conversation.crmClientId) return false;
    if (!needle) return true;
    const haystack = `${conversation.recipientName || ""} ${conversation.phone || ""} ${conversation.lastBody || ""}`.toLowerCase();
    return haystack.includes(needle);
  });
}
