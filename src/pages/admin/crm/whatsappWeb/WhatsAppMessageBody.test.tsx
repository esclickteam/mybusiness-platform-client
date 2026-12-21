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

  it("renders template URL buttons with their addresses", () => {
    render(
      <WhatsAppMessageBody
        message={{
          id: "4",
          direction: "outbound",
          status: "delivered",
          messageType: "text",
          bodyPreview: "היי דנה,\n*Bizuply Business*\n*$59 לחודש*",
          templateName: "bizuply_path_ready_v2_he",
          interactiveButtons: [
            {
              type: "url",
              text: "להצטרפות למערכת",
              url: "https://bizuply.com/register?plan=monthly",
            },
            { type: "quick_reply", text: "חבילות נוספות" },
            { type: "quick_reply", text: "שיחה עם נציג" },
          ],
        }}
      />
    );
    expect(screen.getByText("Bizuply Business")).toBeTruthy();
    expect(screen.getByText("להצטרפות למערכת")).toBeTruthy();
    expect(screen.getByText("https://bizuply.com/register?plan=monthly")).toBeTruthy();
    expect(screen.getByText("חבילות נוספות")).toBeTruthy();
    expect(screen.getByText("שיחה עם נציג")).toBeTruthy();
  });

  it("renders bold phrases without leftover asterisks", () => {
    render(
      <WhatsAppMessageBody
        message={{
          id: "5",
          direction: "outbound",
          status: "delivered",
          messageType: "text",
          bodyPreview: "החבילה: *CRM בלבד*\nהמחיר: *$39 לחודש*\n*שורה פתוחה",
        }}
      />
    );
    expect(screen.getByText("CRM בלבד")).toBeTruthy();
    expect(screen.getByText("$39 לחודש")).toBeTruthy();
    expect(screen.queryByText("*")).toBeNull();
    expect(screen.getByText(/שורה פתוחה/)).toBeTruthy();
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
