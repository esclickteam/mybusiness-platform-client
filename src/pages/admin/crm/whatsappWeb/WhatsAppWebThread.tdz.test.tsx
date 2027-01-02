import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import WhatsAppWebThread from "./WhatsAppWebThread";

vi.mock("../../../../api/adminCrmApi", () => ({
  default: {
    whatsappMessages: vi.fn().mockResolvedValue({ data: { messages: [] } }),
    whatsappThreadMessages: vi.fn().mockResolvedValue({
      data: { messages: [], thread: null },
    }),
    whatsapp: vi.fn().mockResolvedValue({
      data: { bizuplyManaged: { templates: [], sender: {} } },
    }),
    whatsappRead: vi.fn().mockResolvedValue({}),
    resumeSalesAutomation: vi.fn().mockResolvedValue({ data: { success: true } }),
  },
}));

vi.mock("../../../../api/adminManagedWhatsAppApi", () => ({
  getAdminManagedWhatsAppStatus: vi.fn().mockResolvedValue({ connections: [] }),
}));

vi.mock("../../../../context/AuthContext", () => ({
  useAuth: () => ({ socket: null }),
}));

vi.mock("./WhatsAppMessageComposer", () => ({
  WhatsAppMessageComposer: () => <div data-testid="composer" />,
}));

describe("WhatsAppWebThread initialization order", () => {
  it("mounts without a TDZ ReferenceError from sendFromReady", () => {
    expect(() =>
      render(
        <MemoryRouter>
          <WhatsAppWebThread
            canSend
            canTemplates
            onBanner={() => undefined}
          />
        </MemoryRouter>
      )
    ).not.toThrow();
  });

  it("opens contact details from the conversation title and avatar", async () => {
    const onOpenContact = vi.fn();
    render(
      <MemoryRouter>
        <WhatsAppWebThread
          customerId="cust-1"
          contactName="Dana"
          contactPersonName="Dana"
          canSend
          canTemplates
          onBanner={() => undefined}
          onOpenContact={onOpenContact}
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByTestId("whatsapp-thread-identity")).toBeTruthy();
    });
    fireEvent.click(screen.getByTestId("whatsapp-thread-title"));
    fireEvent.click(screen.getByTestId("whatsapp-thread-avatar"));
    expect(onOpenContact).toHaveBeenCalledTimes(2);
  });
});
