import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { adminWhatsAppCopy } from "./adminWhatsAppInboxCopy";
import { WhatsAppContactPanel } from "./WhatsAppContactPanel";

const copy = adminWhatsAppCopy("he");
const row = {
  id: "thread-1",
  name: "Dana",
  phone: "+15551234",
  contactSaved: true,
  contactPersonName: "Dana",
  email: "dana@example.com",
};

describe("WhatsAppContactPanel drawer", () => {
  it("does not render when closed so it does not reserve layout space", () => {
    const { container } = render(
      <div className="flex">
        <WhatsAppContactPanel
          row={row}
          copy={copy}
          open={false}
          onClose={() => undefined}
          onAdd={() => undefined}
          onEdit={() => undefined}
        />
      </div>
    );
    expect(screen.queryByTestId("whatsapp-contact-drawer")).toBeNull();
    expect(container.querySelector("aside")).toBeNull();
  });

  it("opens as an overlay and closes from the close button", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <WhatsAppContactPanel
        row={row}
        copy={copy}
        open
        onClose={onClose}
        onAdd={() => undefined}
        onEdit={() => undefined}
      />
    );
    expect(screen.getByTestId("whatsapp-contact-drawer")).toBeTruthy();
    expect(screen.getByRole("dialog", { name: copy.contactDetails })).toBeTruthy();
    fireEvent.click(screen.getByTestId("whatsapp-contact-drawer-close"));
    expect(onClose).toHaveBeenCalled();

    rerender(
      <WhatsAppContactPanel
        row={row}
        copy={copy}
        open={false}
        onClose={onClose}
        onAdd={() => undefined}
        onEdit={() => undefined}
      />
    );
    expect(screen.queryByTestId("whatsapp-contact-drawer")).toBeNull();
  });
});
