import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import PrivacyPolicy from "./PrivacyPolicy";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key, options) => (options?.returnObjects ? key : key),
    i18n: { language: "he" },
  }),
  Trans: ({ i18nKey }) => i18nKey,
}));

vi.mock("../i18n/publicDictionary", async () => {
  const actual = await vi.importActual("../i18n/publicDictionary");
  return {
    ...actual,
    usePublicDictionaryReady: () => true,
  };
});

describe("privacy policy before the full dictionary", () => {
  it("does not call map on a missing translation string", () => {
    render(<PrivacyPolicy />);
    const main = screen.getByRole("main");
    expect(main.getAttribute("aria-busy")).toBe("true");
    expect(main.getAttribute("data-legal-loading")).toBe("privacy");
    expect(main.textContent).toBe("");
  });
});
