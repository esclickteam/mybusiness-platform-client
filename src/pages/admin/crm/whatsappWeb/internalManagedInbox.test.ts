import { describe, expect, it } from "vitest";
import {
  filterInternalInboxConnections,
  INTERNAL_INBOX_CONNECTION_ID,
  isInternalInboxConnection,
  threadMatchesQuickFilter,
} from "./internalManagedInbox";

describe("internal managed inbox", () => {
  it("accepts only the US managed connection", () => {
    expect(isInternalInboxConnection("US_MANAGED")).toBe(true);
    expect(isInternalInboxConnection("IL_MANAGED")).toBe(false);
    expect(
      filterInternalInboxConnections([
        { managedConnectionId: "IL_MANAGED" },
        { managedConnectionId: "US_MANAGED" },
        { connectionId: "IL_MANAGED" },
      ])
    ).toEqual([{ managedConnectionId: INTERNAL_INBOX_CONNECTION_ID }]);
  });

  it("matches compact quick filters", () => {
    expect(threadMatchesQuickFilter({ unreadCount: 2 }, "unread")).toBe(true);
    expect(
      threadMatchesQuickFilter({ inboxStatus: "waiting_for_staff" }, "manual")
    ).toBe(true);
    expect(threadMatchesQuickFilter({ inboxStatus: "active" }, "automation")).toBe(
      true
    );
    expect(threadMatchesQuickFilter({ lastStatus: "failed" }, "failed")).toBe(true);
    expect(
      threadMatchesQuickFilter({ handoffAckStatus: "failed" }, "failed")
    ).toBe(true);
    expect(threadMatchesQuickFilter({ unreadCount: 0 }, "all")).toBe(true);
  });
});
