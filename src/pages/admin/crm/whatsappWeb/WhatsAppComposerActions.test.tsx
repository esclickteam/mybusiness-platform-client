import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { WhatsAppComposerActions } from "./WhatsAppComposerActions";
import { adminWhatsAppCopy } from "./adminWhatsAppInboxCopy";

const copy = adminWhatsAppCopy("he");

describe("WhatsAppComposerActions", () => {
  it("keeps templates, demo, payment, and resume when manual handling is active", () => {
    render(
      <WhatsAppComposerActions
        copy={copy}
        canDemo
        canResume
        onSelect={vi.fn()}
        onDemo={vi.fn()}
        onResume={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByText(copy.sendTemplate)).toBeInTheDocument();
    expect(screen.getByText(copy.sendFollowUp)).toBeInTheDocument();
    expect(screen.getByText(copy.sendDemo)).toBeInTheDocument();
    expect(screen.getByText(copy.sendPayment)).toBeInTheDocument();
    expect(screen.getByText(copy.resumeAutomation)).toBeInTheDocument();
  });

  it("hides resume when automation is already running", () => {
    render(
      <WhatsAppComposerActions
        copy={copy}
        canDemo
        canResume={false}
        onSelect={vi.fn()}
        onDemo={vi.fn()}
        onResume={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(screen.queryByText(copy.resumeAutomation)).not.toBeInTheDocument();
    expect(screen.getByText(copy.sendDemo)).toBeInTheDocument();
  });
});
