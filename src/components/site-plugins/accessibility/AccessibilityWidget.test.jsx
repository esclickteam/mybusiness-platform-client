import { fireEvent, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import i18n from "../../../i18n/i18n";
import AccessibilityWidget from "./AccessibilityWidget";

describe("accessibility widget", () => {
  beforeEach(async () => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-bizuply-a11y");
    await i18n.changeLanguage("en");
  });

  it("opens, applies a tool, resets, and links to the statement", () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <AccessibilityWidget siteKey="widget-test" mode="live" />
        </MemoryRouter>
      </HelmetProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: i18n.t("publicWidgets.a11y.open") }));
    expect(screen.getByRole("dialog")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: i18n.t("publicWidgets.a11y.highlightLinks") }));
    expect(document.documentElement.getAttribute("data-bizuply-a11y")).toContain("highlight-links");

    fireEvent.click(screen.getByRole("button", { name: i18n.t("publicWidgets.a11y.contrast") }));
    expect(document.documentElement.getAttribute("data-bizuply-a11y")).toContain("contrast-1");

    fireEvent.click(screen.getByRole("button", { name: i18n.t("publicWidgets.a11y.reset") }));
    expect(document.documentElement.getAttribute("data-bizuply-a11y")).toBeNull();

    const statement = screen.getByRole("link", { name: i18n.t("footer.accessibility") });
    expect(statement.getAttribute("href")).toBe("/accessibility");
  });
});
