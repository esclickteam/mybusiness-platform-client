import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import WhatsAppCoexistenceStatusCard, {
  shouldShowCoexistenceStatus,
} from "./WhatsAppCoexistenceStatusCard";

const copy = {
  title: "Connected with WhatsApp Coexistence",
  body: "Keep the phone and CRM in sync.",
  syncContacts: "Contacts",
  syncHistory: "History",
  conversations: "Conversations",
  contacts: "Contacts imported",
  messages: "Messages",
  echoes: "App echoes",
  unmatched: "Chats appear even without a lead.",
  webhook: "Last webhook",
  permissionHint: "Meta refused smb_app_data.",
};

describe("WhatsAppCoexistenceStatusCard", () => {
  it("stays visible after a failed import and shows counts and errors", () => {
    expect(
      shouldShowCoexistenceStatus({
        enabled: true,
        contactsSyncStatus: "failed",
        historySyncStatus: "failed",
      })
    ).toBe(true);
    render(
      <WhatsAppCoexistenceStatusCard
        status={{
          enabled: true,
          contactsSyncStatus: "failed",
          historySyncStatus: "failed",
          contactsSyncError: "(#10) Application does not have permission",
          importedConversations: 0,
          importedContacts: 0,
          importedMessages: 0,
          echoMessages: 0,
          lastWebhookEventType: "account_update",
        }}
        copy={copy}
      />
    );
    expect(screen.getByTestId("whatsapp-coexistence-status")).toBeTruthy();
    expect(screen.getByText(/#10/)).toBeTruthy();
    expect(screen.getByText(/Conversations: 0/)).toBeTruthy();
  });

  it("hides when Coexistence was never used", () => {
    expect(shouldShowCoexistenceStatus({ enabled: false })).toBe(false);
  });
});
