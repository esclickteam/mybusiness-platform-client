import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { WhatsAppMessageBody } from "./WhatsAppMediaBubble";

describe("WhatsAppMessageBody", () => {
  it("shows stored text instead of a dash", () => {
    render(
      <WhatsAppMessageBody
        message={{
          id: "1",
          direction: "inbound",
          status: "received",
          messageType: "text",
          bodyPreview: "בדיקת הודעה",
        }}
      />
    );
    expect(screen.getByText("בדיקת הודעה")).toBeTruthy();
  });

  it("shows button replies from bodyPreview", () => {
    render(
      <WhatsAppMessageBody
        message={{
          id: "2",
          direction: "inbound",
          status: "received",
          messageType: "button",
          bodyPreview: "כן, מעוניין",
        }}
      />
    );
    expect(screen.getByText("כן, מעוניין")).toBeTruthy();
  });

  it("does not render a bare dash when content is missing", () => {
    render(
      <WhatsAppMessageBody
        message={{
          id: "3",
          direction: "inbound",
          status: "received",
          messageType: "text",
          bodyPreview: "",
        }}
      />
    );
    expect(screen.queryByText("—")).toBeNull();
    expect(screen.getByText("הודעה ללא תוכן זמין")).toBeTruthy();
  });
});
