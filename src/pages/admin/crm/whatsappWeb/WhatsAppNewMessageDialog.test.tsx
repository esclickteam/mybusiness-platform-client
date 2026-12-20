import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  whatsappContacts: vi.fn(),
  whatsappComposeContext: vi.fn(),
  whatsappPreview: vi.fn(),
  whatsappSend: vi.fn(),
  createWhatsAppContact: vi.fn(),
  updateWhatsAppContact: vi.fn(),
}));

vi.mock("../../../../api/adminCrmApi", () => ({ default: api }));

import { WhatsAppNewMessageDialog } from "./WhatsAppNewMessageDialog";
import { adminWhatsAppCopy } from "./adminWhatsAppInboxCopy";

const copy = adminWhatsAppCopy("he");

function renderDialog() {
  return render(
    <WhatsAppNewMessageDialog
      open
      copy={copy}
      dir="rtl"
      connections={[{ managedConnectionId: "US_MANAGED" } as any]}
      onClose={() => undefined}
      onSent={() => undefined}
    />
  );
}

describe("WhatsAppNewMessageDialog outside the 24-hour window", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.whatsappContacts.mockResolvedValue({
      data: {
        items: [
          {
            id: "c1",
            companyName: "קולומביה",
            contactPersonName: "קולומביה",
            phone: "+573217404540",
            adminCustomerId: "cust-1",
          },
        ],
      },
    });
    api.whatsappComposeContext.mockResolvedValue({
      data: {
        sessionWindowOpen: false,
        templates: [
          {
            id: "tpl-1",
            name: "bizuply_new_lead_he",
            metaTemplateName: "bizuply_new_lead_he",
            languageLabel: "עברית",
          },
        ],
      },
    });
    api.whatsappPreview.mockResolvedValue({
      data: { preview: { preview: "Hi there", mapped: { name: "Colombia" } } },
    });
    api.whatsappSend.mockResolvedValue({ data: { threadId: "t1", kind: "template" } });
  });

  it("enables Send for an approved template and sends via the template path", async () => {
    renderDialog();
    fireEvent.click(await screen.findByText("+573217404540"));
    const select = await screen.findByRole("combobox");
    await screen.findByRole("option", { name: /bizuply_new_lead_he/ });

    expect(screen.getByText(copy.outsideWindow)).toBeTruthy();
    const sendButton = screen.getByRole("button", { name: copy.send }) as HTMLButtonElement;
    expect(sendButton.disabled).toBe(true);

    fireEvent.change(select, { target: { value: "tpl-1" } });

    await waitFor(() => expect(sendButton.disabled).toBe(false));
    expect(screen.queryByText(copy.outsideWindow)).toBeNull();
    expect(screen.getByText(copy.templateSendableOutsideWindow)).toBeTruthy();

    fireEvent.click(sendButton);
    await waitFor(() => expect(api.whatsappSend).toHaveBeenCalledTimes(1));
    expect(api.whatsappPreview).toHaveBeenCalledWith(
      "cust-1",
      expect.objectContaining({
        templateId: "tpl-1",
        managedConnectionId: "US_MANAGED",
      })
    );
    expect(api.whatsappSend).toHaveBeenCalledWith(
      "cust-1",
      expect.objectContaining({
        templateId: "tpl-1",
        body: "",
        previewConfirmed: true,
        managedConnectionId: "US_MANAGED",
        vars: { name: "Colombia" },
      })
    );
  });
});

describe("WhatsAppNewMessageDialog sender switch", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.whatsappContacts.mockResolvedValue({
      data: {
        items: [
          {
            id: "c1",
            companyName: "קולומביה",
            contactPersonName: "קולומביה",
            phone: "+573217404540",
            adminCustomerId: "cust-1",
          },
        ],
      },
    });
    api.whatsappComposeContext.mockImplementation(async (params: { managedConnectionId?: string }) => {
      if (params.managedConnectionId === "US_MANAGED") {
        return {
          data: {
            sessionWindowOpen: false,
            templates: [
              {
                id: "us-1",
                name: "bizuply_new_lead_he",
                metaTemplateName: "bizuply_new_lead_he",
              },
              {
                id: "us-2",
                name: "bizuply_lead_followup_he",
                metaTemplateName: "bizuply_lead_followup_he",
              },
              { id: "il-leaked", name: "hello_il", metaTemplateName: "hello_il" },
            ],
          },
        };
      }
      return {
        data: {
          sessionWindowOpen: false,
          templates: [{ id: "il-1", name: "תזכורת ישראלית", metaTemplateName: "hello_il" }],
        },
      };
    });
    api.whatsappPreview.mockResolvedValue({
      data: { preview: { preview: "שלום", mapped: {} } },
    });
  });

  it("loads templates for the selected number and clears the previous template", async () => {
    render(
      <WhatsAppNewMessageDialog
        open
        copy={copy}
        dir="rtl"
        connections={
          [
            { managedConnectionId: "IL_MANAGED", connectionLabel: "Israel", connectionFlag: "🇮🇱" },
            {
              managedConnectionId: "US_MANAGED",
              connectionLabel: "USA",
              connectionFlag: "🇺🇸",
              businessDisplayPhone: "+1 210-944-4809",
            },
          ] as any
        }
        onClose={() => undefined}
        onSent={() => undefined}
      />
    );

    fireEvent.click(await screen.findByText("+573217404540"));
    await screen.findByRole("option", { name: /תזכורת ישראלית/ });
    const selects = screen.getAllByRole("combobox");
    fireEvent.change(selects[1], { target: { value: "il-1" } });
    expect((selects[1] as HTMLSelectElement).value).toBe("il-1");

    fireEvent.change(selects[0], { target: { value: "US_MANAGED" } });

    await waitFor(() => {
      expect(screen.queryByRole("option", { name: /תזכורת ישראלית/ })).toBeNull();
      expect(screen.queryByRole("option", { name: /hello_il/ })).toBeNull();
    });
    expect(screen.getByRole("option", { name: /bizuply_new_lead_he/ })).toBeTruthy();
    expect(screen.getByRole("option", { name: /bizuply_lead_followup_he/ })).toBeTruthy();
    const templateSelect = screen.getAllByRole("combobox")[1] as HTMLSelectElement;
    expect(templateSelect.value).toBe("");

    fireEvent.change(templateSelect, { target: { value: "us-1" } });
    await waitFor(() => expect(api.whatsappPreview).toHaveBeenCalled());
    expect(api.whatsappPreview).toHaveBeenCalledWith(
      "cust-1",
      expect.objectContaining({
        templateId: "us-1",
        managedConnectionId: "US_MANAGED",
      })
    );
  });
});
