import { describe, expect, it } from "vitest";
import { conversationInitials, conversationSessionOpen, conversationUnreadCount, filterInboxConversations, inboxReplyErrorMessage, inboxSalesActions } from "./whatsappInboxView";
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

  it("prefers agent unread over Meta receipt unread", () => {
    expect(conversationUnreadCount({ unreadCount: 4, agentUnreadCount: 1 })).toBe(1);
    expect(conversationUnreadCount({ unreadCount: 4 })).toBe(4);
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
    expect(
      filterInboxConversations(
        [...rows, { phone: "+9", assignedToUserId: "u1" }],
        "assigned",
        "",
        "u1"
      ).map((row) => row.phone)
    ).toEqual(["+9"]);
  });

  it("shows the Meta Graph send error instead of a generic inbox failure", () => {
    expect(
      inboxReplyErrorMessage(
        {
          response: {
            data: {
              code: "META_ACCESS_DENIED",
              error:
                "Meta denied Cloud API send: access token or WhatsApp permissions (code 131005). fbtrace ABC",
            },
          },
        },
        "Failed to send reply"
      )
    ).toMatch(/131005/);
    expect(
      inboxReplyErrorMessage(
        { response: { data: { code: "SESSION_CLOSED", error: "window" } } },
        "Failed to send reply"
      )
    ).toBe("Failed to send reply");
  });

  it("keeps a free-form reply available only inside 24 hours of the last inbound message", () => {
    const now = Date.parse("2026-12-17T12:00:00.000Z");
    expect(conversationSessionOpen({ sessionOpen: true }, now)).toBe(true);
    expect(conversationSessionOpen({
      lastInboundAt: "2026-12-17T10:00:00.000Z",
    }, now)).toBe(true);
    expect(conversationSessionOpen({
      lastInboundAt: "2026-12-16T10:00:00.000Z",
    }, now)).toBe(false);
    expect(conversationSessionOpen({}, now)).toBe(false);
  });

  it("shows return-to-automation only when the lead is paused, and pause when it is live", () => {
    expect(inboxSalesActions({ salesAutomation: { paused: true, active: false } })).toEqual({
      showResume: true,
      showActive: false,
      showPause: false,
    });
    expect(inboxSalesActions({ salesAutomation: { paused: false, active: true, state: "waiting" } })).toEqual({
      showResume: false,
      showActive: true,
      showPause: true,
    });
    expect(inboxSalesActions({ leadId: "l1" } as WhatsAppConversation)).toEqual({
      showResume: false,
      showActive: false,
      showPause: false,
    });
  });
});
