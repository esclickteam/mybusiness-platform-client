import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import WhatsAppCoexistencePathPicker from "./WhatsAppCoexistencePathPicker";

const copy = {
  cloudTitle: "New or Cloud API number",
  cloudBody: "Register a number on Cloud API. The WhatsApp Business app cannot keep using it.",
  appTitle: "Number already on WhatsApp Business",
  appBody: "Keep using the app and connect Cloud API on the same number.",
  limitsTitle: "After Coexistence",
  limits: ["Throughput is capped at 20 messages per second", "Group chats are not synced"],
};

describe("WhatsAppCoexistencePathPicker", () => {
  it("lists Coexistence first and lets the user pick Cloud API", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <WhatsAppCoexistencePathPicker
        path="coexistence"
        onChange={onChange}
        copy={copy}
      />
    );
    const cards = screen.getAllByRole("button");
    expect(cards[0].textContent).toMatch(/Number already on WhatsApp Business/i);
    fireEvent.click(
      screen.getByRole("button", { name: /New or Cloud API number/i })
    );
    expect(onChange).toHaveBeenCalledWith("cloud_api");
    expect(screen.getByText(copy.limitsTitle)).toBeTruthy();
    rerender(
      <WhatsAppCoexistencePathPicker
        path="cloud_api"
        onChange={onChange}
        copy={copy}
      />
    );
    expect(screen.queryByText(copy.limitsTitle)).toBeNull();
  });
});
