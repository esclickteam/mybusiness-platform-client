import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const apiGet = vi.fn();
const apiPost = vi.fn();
const login = vi.fn();
const loginWithToken = vi.fn();
const refreshAccessTokenOnce = vi.fn();
const assign = vi.fn();

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, string>) =>
      `${key}${opts?.provider ? `:${opts.provider}` : ""}${opts?.email ? `:${opts.email}` : ""}`,
    i18n: { language: "en", dir: () => "ltr", changeLanguage: vi.fn() },
  }),
  initReactI18next: { type: "3rdParty", init: () => undefined },
}));

vi.mock("../api", () => ({
  default: {
    get: (...args: unknown[]) => apiGet(...args),
    post: (...args: unknown[]) => apiPost(...args),
    defaults: { baseURL: "https://api.test/api" },
  },
}));

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ login, loginWithToken }),
}));
vi.mock("../context/NotificationsContext", () => ({
  useNotifications: () => ({ fetchNotifications: vi.fn() }),
}));
vi.mock("../hooks/usePartnerHostBranding", () => ({
  usePartnerHostBranding: () => ({ whiteLabelEnabled: false }),
}));
vi.mock("../utils/lazyWithPreload", () => ({
  lazyWithPreload: () => ({ preload: () => Promise.resolve() }),
}));
vi.mock("../utils/tokenRefresh", () => ({
  refreshAccessTokenOnce: () => refreshAccessTokenOnce(),
  clearRefreshDead: vi.fn(),
}));
vi.mock("../components/auth/AuthShell", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AuthCard: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section>
      <h1>{title}</h1>
      {children}
    </section>
  ),
}));

import { resetBizuplyAuthProvidersForTests } from "../components/auth/socialAuth";
import Login from "./Login";

function renderAt(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/login" element={<Login />} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  resetBizuplyAuthProvidersForTests();
  apiGet.mockImplementation(async (url: string) => {
    if (url === "/auth/oauth/providers") return { data: { providers: ["google", "microsoft"] } };
    if (url === "/auth/me") {
      return {
        data: {
          role: "business",
          businessId: "b1",
          hasAccess: true,
          subscriptionPlan: "monthly",
        },
      };
    }
    if (url === "/auth/oauth/link-preview") {
      return {
        data: {
          email: "owner@bizuply.test",
          emailMasked: "o***@bizuply.test",
          provider: "google",
          methods: ["otp", "password"],
          hasPassword: true,
          otpCooldownSeconds: 0,
        },
      };
    }
    throw new Error(`unexpected GET ${url}`);
  });
  Object.defineProperty(window, "location", {
    value: { ...window.location, assign },
    writable: true,
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  localStorage.clear();
});

describe("Bizuply social login", () => {
  it("keeps Google and Microsoft visible when the providers request fails", async () => {
    apiGet.mockImplementation(async (url: string) => {
      if (url === "/auth/oauth/providers") throw new Error("network");
      throw new Error(`unexpected GET ${url}`);
    });
    renderAt("/login");
    expect(await screen.findByRole("button", { name: "login.continueGoogle" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "login.continueMicrosoft" })).toBeInTheDocument();
  });

  it("shows Google and Microsoft under the form with an or divider", async () => {
    renderAt("/login");
    const google = await screen.findByRole("button", { name: "login.continueGoogle" });
    const microsoft = screen.getByRole("button", { name: "login.continueMicrosoft" });
    const email = screen.getByLabelText("login.emailLabel");
    expect(apiGet).toHaveBeenCalledWith("/auth/oauth/providers", {
      params: { product: "bizuply" },
    });
    expect(screen.getByText("login.orSoft")).toBeInTheDocument();
    expect(email.compareDocumentPosition(google) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(microsoft).toBeEnabled();
    fireEvent.click(google);
    expect(assign).toHaveBeenCalledWith(
      `https://api.test/api/auth/oauth/google/start?intent=login&product=bizuply&language=en&clientOrigin=${encodeURIComponent(window.location.origin)}`
    );
  });

  it("shows provider errors from the callback query", async () => {
    renderAt("/login?oauth_error=cancelled&provider=google");
    await screen.findByRole("alert");
    expect(screen.getByRole("alert").textContent).toContain("login.oauth.errors.cancelled");
  });

  it("keeps Bizuply existing_account on /login and never moves to WhatsApp API login", async () => {
    renderAt("/login?oauth_error=existing_account&provider=google");
    await screen.findByRole("alert");
    expect(screen.getByRole("alert").textContent).toContain("login.oauth.errors.existing_account");
    expect(screen.getByRole("button", { name: "login.continueGoogle" })).toBeInTheDocument();
    expect(screen.getByLabelText("login.emailLabel")).toBeInTheDocument();
    expect(screen.queryByText(/whatsapp/i)).not.toBeInTheDocument();
  });

  it("explains unlinked WhatsApp-only email matches instead of showing the OTP link screen", async () => {
    // Linked WA Google/Microsoft identities succeed server-side; this error is email-only.
    renderAt("/login?oauth_error=whatsapp_account&provider=google");
    await screen.findByRole("alert");
    expect(screen.getByRole("alert").textContent).toContain("login.oauth.errors.whatsapp_account");
    expect(screen.queryByText(/login.oauth.linkFound/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "login.continueGoogle" })).toBeInTheDocument();
  });

  it("keeps Microsoft cancelled on main /login with social buttons still available", async () => {
    renderAt("/login?oauth_error=cancelled&provider=microsoft");
    await screen.findByRole("alert");
    expect(screen.getByRole("alert").textContent).toContain("login.oauth.errors.cancelled");
    expect(screen.getByRole("button", { name: "login.continueMicrosoft" })).toBeInTheDocument();
    expect(screen.getByLabelText("login.emailLabel")).toBeInTheDocument();
  });

  it("exchanges the refresh cookie after oauth=success", async () => {
    refreshAccessTokenOnce.mockResolvedValue("access-1");
    renderAt("/login?oauth=success");
    await waitFor(() => expect(loginWithToken).toHaveBeenCalled());
    expect(refreshAccessTokenOnce).toHaveBeenCalled();
    expect(apiGet).toHaveBeenCalledWith("/auth/me", expect.any(Object));
  });

  it("does not send a paid Paddle subscriber to /he/pricing after Google login", async () => {
    refreshAccessTokenOnce.mockResolvedValue("access-1");
    apiGet.mockImplementation(async (url: string) => {
      if (url === "/auth/oauth/providers") return { data: { providers: ["google", "microsoft"] } };
      if (url === "/auth/me") {
        return {
          data: {
            role: "business",
            businessId: "b1",
            hasPaid: true,
            paymentStatus: "none",
            billingProvider: "paddle",
            subscriptionPlan: "monthly",
            subscriptionStatus: "active",
          },
        };
      }
      throw new Error(`unexpected GET ${url}`);
    });
    render(
      <MemoryRouter initialEntries={["/login?oauth=success&redirect=/he/pricing"]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/business/:id/dashboard" element={<div data-testid="dash" />} />
          <Route path="/he/pricing" element={<div data-testid="pricing" />} />
          <Route path="/pricing" element={<div data-testid="pricing" />} />
        </Routes>
      </MemoryRouter>
    );
    expect(await screen.findByTestId("dash")).toBeInTheDocument();
    expect(screen.queryByTestId("pricing")).not.toBeInTheDocument();
  });

  it("asks for password or email code before linking an existing account", async () => {
    apiPost.mockResolvedValue({ data: { success: true, oauth: "success", cooldownSeconds: 60 } });
    refreshAccessTokenOnce.mockResolvedValue("access-1");
    renderAt("/login?oauth=link_required&provider=google");
    expect(await screen.findByText(/login.oauth.linkFound/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "login.continueGoogle" })).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "login.oauth.methodOtp" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "login.oauth.methodPassword" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "login.oauth.otpSend" }));
    await waitFor(() => expect(apiPost).toHaveBeenCalledWith("/auth/oauth/link-otp/send", {}));

    fireEvent.change(screen.getByLabelText("login.oauth.otpLabel"), { target: { value: "424242" } });
    fireEvent.click(screen.getByRole("button", { name: "login.oauth.linkSubmit" }));
    await waitFor(() => expect(apiPost).toHaveBeenCalledWith("/auth/oauth/link", { code: "424242" }));
    await waitFor(() => expect(loginWithToken).toHaveBeenCalled());
  });

  it("can link with the existing Bizuply password instead of OTP", async () => {
    apiPost.mockResolvedValue({ data: { success: true, oauth: "success" } });
    refreshAccessTokenOnce.mockResolvedValue("access-1");
    renderAt("/login?oauth=link_required&provider=google");
    await screen.findByText(/login.oauth.linkFound/);
    fireEvent.click(screen.getByRole("tab", { name: "login.oauth.methodPassword" }));
    fireEvent.change(screen.getByLabelText("login.passwordLabel"), { target: { value: "Password#123" } });
    fireEvent.click(screen.getByRole("button", { name: "login.oauth.linkSubmit" }));
    await waitFor(() => expect(apiPost).toHaveBeenCalledWith("/auth/oauth/link", { password: "Password#123" }));
    await waitFor(() => expect(loginWithToken).toHaveBeenCalled());
  });

  it("shows OTP vs session vs missing-cookie errors distinctly after link", async () => {
    apiPost.mockRejectedValueOnce({
      response: { status: 401, data: { code: "otp_invalid" } },
    });
    renderAt("/login?oauth=link_required&provider=google");
    await screen.findByText(/login.oauth.linkFound/);
    fireEvent.change(screen.getByLabelText("login.oauth.otpLabel"), { target: { value: "111111" } });
    fireEvent.click(screen.getByRole("button", { name: "login.oauth.linkSubmit" }));
    expect((await screen.findByRole("alert")).textContent).toContain("login.oauth.errors.otp_invalid");

    apiPost.mockRejectedValueOnce({
      response: { status: 400, data: { code: "state_invalid" } },
    });
    fireEvent.change(screen.getByLabelText("login.oauth.otpLabel"), { target: { value: "222222" } });
    fireEvent.click(screen.getByRole("button", { name: "login.oauth.linkSubmit" }));
    expect((await screen.findByRole("alert")).textContent).toContain("login.oauth.errors.state_invalid");

    apiPost.mockRejectedValueOnce({
      response: { status: 503, data: { code: "link_session", linked: true } },
    });
    fireEvent.change(screen.getByLabelText("login.oauth.otpLabel"), { target: { value: "333333" } });
    fireEvent.click(screen.getByRole("button", { name: "login.oauth.linkSubmit" }));
    expect((await screen.findByRole("alert")).textContent).toContain("login.oauth.errors.link_session");
  });

  it("links Microsoft with OTP and finishes the dashboard session", async () => {
    apiGet.mockImplementation(async (url: string) => {
      if (url === "/auth/oauth/providers") return { data: { providers: ["google", "microsoft"] } };
      if (url === "/auth/me") {
        return {
          data: {
            role: "business",
            businessId: "b1",
            hasAccess: true,
            subscriptionPlan: "monthly",
          },
        };
      }
      if (url === "/auth/oauth/link-preview") {
        return {
          data: {
            email: "ms@bizuply.test",
            emailMasked: "m***@bizuply.test",
            provider: "microsoft",
            methods: ["otp", "password"],
            hasPassword: true,
            otpCooldownSeconds: 0,
          },
        };
      }
      throw new Error(`unexpected GET ${url}`);
    });
    apiPost.mockResolvedValue({ data: { success: true, oauth: "success", cooldownSeconds: 60 } });
    refreshAccessTokenOnce.mockResolvedValue("access-ms");
    renderAt("/login?oauth=link_required&provider=microsoft");
    await screen.findByText(/login.oauth.linkFound/);
    fireEvent.click(screen.getByRole("button", { name: "login.oauth.otpSend" }));
    await waitFor(() => expect(apiPost).toHaveBeenCalledWith("/auth/oauth/link-otp/send", {}));
    fireEvent.change(screen.getByLabelText("login.oauth.otpLabel"), { target: { value: "654321" } });
    fireEvent.click(screen.getByRole("button", { name: "login.oauth.linkSubmit" }));
    await waitFor(() => expect(apiPost).toHaveBeenCalledWith("/auth/oauth/link", { code: "654321" }));
    await waitFor(() => expect(loginWithToken).toHaveBeenCalled());
  });
});
