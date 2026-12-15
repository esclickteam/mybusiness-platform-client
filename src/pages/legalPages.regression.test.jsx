import { cleanup, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import i18n from "../i18n/i18n";
import Accessibility from "./Accessibility";
import PrivacyPolicy from "./PrivacyPolicy";
import Terms from "./Terms";

const LOCALES = ["en", "he", "es", "pt-BR", "ar"];

function renderPage(node) {
  return render(
    <HelmetProvider>
      <MemoryRouter>{node}</MemoryRouter>
    </HelmetProvider>,
  );
}

afterEach(() => {
  cleanup();
});

describe("public legal pages", () => {
  it.each(LOCALES)("renders the full %s privacy policy, including cookies", async (locale) => {
    await i18n.changeLanguage(locale);
    const sections = i18n.t("privacyPage.sections", { returnObjects: true });
    const collected = i18n.t("privacyPage.s4.list1", { returnObjects: true });
    renderPage(<PrivacyPolicy />);

    expect(screen.queryByRole("main")?.getAttribute("data-legal-loading")).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: i18n.t("privacyPage.title") })).toBeTruthy();
    expect(Array.isArray(sections)).toBe(true);
    expect(sections.length).toBeGreaterThan(15);
    for (const title of sections) {
      expect(screen.getByRole("link", { name: new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) })).toBeTruthy();
    }
    expect(document.getElementById("section-8")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: i18n.t("privacyPage.s8.h") })).toBeTruthy();
    expect(screen.getAllByText(collected[0]).length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { level: 2, name: "Bizuply Compliance AI" })).toBeTruthy();
    expect(screen.getAllByText("support@bizuply.com").length).toBeGreaterThan(0);
  });

  it.each(LOCALES)("renders the full %s terms and accessibility statement", async (locale) => {
    await i18n.changeLanguage(locale);
    const { unmount } = renderPage(<Terms />);
    expect(screen.queryByRole("main")?.getAttribute("data-legal-loading")).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: i18n.t("termsPage.title") })).toBeTruthy();
    const termsSections = i18n.t("termsPage.sections", { returnObjects: true });
    expect(termsSections.length).toBeGreaterThan(10);
    expect(screen.getAllByText(termsSections[0]).length).toBeGreaterThan(0);
    unmount();

    renderPage(<Accessibility />);
    expect(screen.queryByRole("main")?.getAttribute("data-legal-loading")).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: i18n.t("accessibilityPage.title") })).toBeTruthy();
    const features = i18n.t("accessibilityPage.featuresList", { returnObjects: true });
    expect(features.length).toBeGreaterThan(2);
    expect(screen.getAllByText(features[0]).length).toBeGreaterThan(0);
    const chips = i18n.t("accessibilityPage.chips", { returnObjects: true });
    expect(screen.getAllByText(chips[0].title).length).toBeGreaterThan(0);
    expect(screen.getAllByText(chips[0].text).length).toBeGreaterThan(0);
  });
});
