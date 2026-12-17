import { describe, expect, it } from "vitest";
import { conversationInitials, filterInboxConversations } from "./whatsappInboxView";
import type { WhatsAppConversation } from "../../../../api/whatsappApi";

const rows: WhatsAppConversation[] = [
  { phone: "+155501", recipientName: "Emily Smith", lastBody: "In stock?", leadId: "l1" },
  { phone: "+155502", recipientName: "Mark Johnson", lastBody: "Order", crmClientId: "c1" },
  { phone: "+155503", lastBody: "Hello" },
];

describe("whatsapp inbox view", () => {
  it("builds initials from the name and falls back to the phone", () => {
    expect(conversationInitials(rows[0])).toBe("ES");
    expect(conversationInitials(rows[2])).toBe("03");
  });

  it("counts an unanswered inbound message as unread when the server omits a count", () => {
    expect(filterInboxConversations(
      [{ phone: "+1", lastDirection: "inbound" }, { phone: "+2", lastDirection: "outbound", unreadCount: 0 }],
      "unread",
      ""
    ).map((row) => row.phone)).toEqual(["+1"]);
  });

  it("filters leads, customers, and the search box", () => {
    expect(filterInboxConversations(rows, "leads", "").map((row) => row.phone)).toEqual(["+155501"]);
    expect(filterInboxConversations(rows, "customers", "").map((row) => row.phone)).toEqual(["+155502"]);
    expect(filterInboxConversations(rows, "all", "order").map((row) => row.phone)).toEqual(["+155502"]);
  });
});
