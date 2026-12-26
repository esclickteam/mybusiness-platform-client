import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const i18nState = vi.hoisted(() => ({ language: "he" }));
const authState = vi.hoisted(() => ({
  loaded: true,
  selfServe: true,
  providers: ["google", "microsoft"] as Array<"google" | "microsoft">,
  turnstileSiteKey: null as string | null,
}));

vi.mock("react-i18next", async () => {
  const he = (await import("../../../../i18n/locales/he.json")).default as Record<string, unknown>;
  const lookup = (key: string) =>
    key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as any)[part] : undefined), he);
  const t = (key: string, opts?: { defaultValue?: string }) => {
    const found = i18nState.language === "he" ? lookup(key) : undefined;
    return typeof found === "string" ? found : opts?.defaultValue ?? key;
  };
  return {
    useTranslation: () => ({ t, i18n: i18nState }),
    initReactI18next: { type: "3rdParty", init: () => undefined },
  };
});

vi.mock("../../../../components/whatsappApiAuth/authConfig", async () => {
  const actual = await vi.importActual<typeof import("../../../../components/whatsappApiAuth/authConfig")>(
    "../../../../components/whatsappApiAuth/authConfig"
  );
  return {
    ...actual,
    useWhatsAppApiAuthConfig: () => ({ ...authState }),
    startSocialAuth: vi.fn(),
  };
});

vi.mock("../../../../api", () => ({ default: { post: vi.fn(), defaults: { baseURL: "https://api.test/api" } } }));

import GetStartedPage from "./GetStartedPage";

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/get-started"]}>
      <GetStartedPage />
    </MemoryRouter>
  );
}

/** Words that may stay in English inside Hebrew copy: brands, product and protocol names. */
const ALLOWED_LATIN = new Set([
  "WhatsApp", "API", "Meta", "Bizuply", "Google", "Microsoft", "Stripe", "Embedded", "Signup",
  "Cloud", "Business", "Webhook", "Webhooks", "SMS", "OpenAPI", "support", "bizuply", "com",
]);

afterEach(() => {
  cleanup();
  i18nState.language = "he";
  authState.loaded = true;
  authState.selfServe = true;
  authState.providers = ["google", "microsoft"];
  authState.turnstileSiteKey = null;
});

describe("GetStartedPage", () => {
  it("is fully Hebrew when Hebrew is selected: hero, steps, statuses, signup body and form", () => {
    const { container } = renderPage();
    expect(screen.getByRole("heading", { level: 1, name: "חברו את מספר ה-WhatsApp שלכם." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "מתחילים לעבוד תוך דקות." })).toBeInTheDocument();
    expect(screen.getByText("ההרשמה היא באתר הראשי של Bizuply, עם Google או Microsoft או עם קוד באימייל.")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { name: "יצירת חשבון WhatsApp API" }).length).toBeGreaterThan(0);

    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    const leftovers: string[] = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const word of node.textContent?.match(/[A-Za-z][A-Za-z']+/g) ?? []) {
        if (!ALLOWED_LATIN.has(word)) leftovers.push(word);
      }
    }
    expect(leftovers).toEqual([]);
  });

  it("keeps the English page unchanged", () => {
    i18nState.language = "en";
    renderPage();
    expect(screen.getByRole("heading", { level: 1, name: "Connect your WhatsApp number." })).toBeInTheDocument();
    expect(screen.getByText("Sign up on the main Bizuply site with Google or Microsoft, or with an email code.")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { name: "Create your WhatsApp API account" }).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /Continue$/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Send request/i })).not.toBeInTheDocument();
  });

  it("shows the existing signup/checkout form while availability is still loading", () => {
    i18nState.language = "en";
    authState.loaded = false;
    authState.selfServe = true;
    renderPage();
    expect(screen.getAllByRole("heading", { name: "Create your WhatsApp API account" }).length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: /Send request/i })).not.toBeInTheDocument();
  });

  it("only shows the contact form when the server has closed self-serve", () => {
    i18nState.language = "en";
    authState.loaded = true;
    authState.selfServe = false;
    renderPage();
    expect(screen.getByRole("button", { name: /Send request/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Continue$/ })).not.toBeInTheDocument();
  });
});
