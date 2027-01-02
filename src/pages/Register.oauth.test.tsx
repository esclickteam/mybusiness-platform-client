import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const apiGet = vi.fn();
const apiPost = vi.fn();
const assign = vi.fn();

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, string>) =>
      `${key}${opts?.plan ? `:${opts.plan}` : ""}${opts?.email ? `:${opts.email}` : ""}`,
    i18n: { language: "he", dir: () => "rtl", changeLanguage: vi.fn() },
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
vi.mock("../context/AuthContext", () => ({ useAuth: () => ({ loginWithToken: vi.fn(), login: vi.fn() }) }));
vi.mock("../hooks/usePartnerHostBranding", () => ({
  usePartnerHostBranding: () => ({ branding: null, whiteLabelEnabled: false }),
}));
vi.mock("../billing/useBillingMarket", () => ({
  useBillingMarket: () => ({ billingCountry: "IL" }),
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
import Register from "./Register";

beforeEach(() => {
  resetBizuplyAuthProvidersForTests();
  apiGet.mockResolvedValue({ data: { providers: ["google", "microsoft"] } });
  apiPost.mockImplementation((url: string) => {
    if (url === "/privacy/consent") {
      return Promise.resolve({ data: { success: true, stored: true, id: "consent-1" } });
    }
    return Promise.resolve({ data: { success: true, emailMasked: "a***@bizuply.test", cooldownSeconds: 60 } });
  });
  Object.defineProperty(window, "location", {
    value: { ...window.location, assign, origin: "https://app.test" },
    writable: true,
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});

describe("Bizuply identity-first register", () => {
  it("keeps plan-first signup and starts Google with that plan", async () => {
    render(
      <MemoryRouter initialEntries={["/register?plan=monthly&websiteAddon=1&ref=aff1"]}>
        <Routes>
          <Route path="/register" element={<Register />} />
        </Routes>
      </MemoryRouter>
    );
    const google = await screen.findByRole("button", { name: "login.continueGoogle" });
    expect(screen.getByText("login.or")).toBeInTheDocument();
    expect(screen.queryByLabelText("register.name")).not.toBeInTheDocument();
    expect(screen.getByLabelText("register.password")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "register.identity.sendCode" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "register.loginCta" })).toHaveAttribute("href", "/login?plan=monthly");
    expect(screen.getByRole("button", { name: "login.continueMicrosoft" })).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "footer.terms" })).toHaveAttribute("href", "/terms");
    expect(screen.getByRole("link", { name: "footer.privacy" })).toHaveAttribute("href", "/privacy");
    const email = screen.getByPlaceholderText("name@company.com");
    const pay = screen.getByRole("button", { name: "register.continueToPayment" });
    const or = screen.getByText("login.or");
    expect(email.compareDocumentPosition(pay) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(pay.compareDocumentPosition(or) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(or.compareDocumentPosition(google) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const microsoft = screen.getByRole("button", { name: "login.continueMicrosoft" });
    const login = screen.getByRole("link", { name: "register.loginCta" });
    expect(microsoft.compareDocumentPosition(login) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(google);
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith(
        expect.stringMatching(
          /\/auth\/oauth\/google\/start\?.*intent=signup.*product=bizuply.*plan=monthly.*ref=aff1.*clientOrigin=/
        )
      )
    );
    expect(assign.mock.calls[0][0]).not.toMatch(/consentKey=/);
    expect(apiPost).not.toHaveBeenCalledWith("/privacy/consent", expect.anything());
  });

  it("records a sales-lead registration open without treating it as a purchase", async () => {
    render(
      <MemoryRouter initialEntries={["/register?plan=crm_only&salesLead=6b28f3024a510f8aaef47b86"]}>
        <Routes>
          <Route path="/register/:plan/:salesLead" element={<Register />} />
          <Route path="/register/:plan" element={<Register />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </MemoryRouter>
    );
    await screen.findByText("login.continueGoogle");
    await waitFor(() =>
      expect(apiPost).toHaveBeenCalledWith("/public/bizuply-sales-register-open", {
        salesLead: "6b28f3024a510f8aaef47b86",
        plan: "crm_only",
      })
    );
    expect(sessionStorage.getItem("bizuply_sales_lead")).toBe("6b28f3024a510f8aaef47b86");
  });

  it("keeps a stored sales lead when the URL only has a plan", async () => {
    sessionStorage.setItem("bizuply_sales_lead", "6b28f3024a510f8aaef47b86");
    render(
      <MemoryRouter initialEntries={["/register/yearly"]}>
        <Routes>
          <Route path="/register/:plan/:salesLead" element={<Register />} />
          <Route path="/register/:plan" element={<Register />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </MemoryRouter>
    );
    await screen.findByText("login.continueGoogle");
    await waitFor(() =>
      expect(apiPost).toHaveBeenCalledWith("/public/bizuply-sales-register-open", {
        salesLead: "6b28f3024a510f8aaef47b86",
        plan: "yearly",
      })
    );
  });

  it("drops a leftover demo session instead of opening the demo window", async () => {
    const payload = btoa(JSON.stringify({ isGuidedDemo: true, guidedDemoSessionId: "sess-1" }));
    localStorage.setItem("token", `header.${payload}.sig`);
    localStorage.setItem("businessDetails", JSON.stringify({ role: "business", isGuidedDemo: true }));
    sessionStorage.setItem("guidedDemo.active", "1");
    sessionStorage.setItem("guidedDemo.session", JSON.stringify({ currentStepId: "crm-intro" }));
    sessionStorage.setItem("bizuply_sales_lead", "6b28f3024a510f8aaef47b86");
    window.history.pushState({}, "", "/register/monthly/6b28f3024a510f8aaef47b86");
    render(
      <MemoryRouter initialEntries={["/register/monthly/6b28f3024a510f8aaef47b86"]}>
        <Routes>
          <Route path="/register/:plan/:salesLead" element={<Register />} />
          <Route path="/register/:plan" element={<Register />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </MemoryRouter>
    );
    await screen.findByText("login.continueGoogle");
    expect(localStorage.getItem("token")).toBeNull();
    expect(sessionStorage.getItem("guidedDemo.active")).toBeNull();
    expect(sessionStorage.getItem("bizuply_sales_lead")).toBe("6b28f3024a510f8aaef47b86");
    expect(screen.queryByText("demo")).not.toBeInTheDocument();
    window.history.pushState({}, "", "/");
  });

  it("opens register from a path URL without sending the lead to demo", async () => {
    render(
      <MemoryRouter initialEntries={["/register/yearly/6b28f3024a510f8aaef47b86"]}>
        <Routes>
          <Route path="/register/:plan/:salesLead" element={<Register />} />
          <Route path="/register/:plan" element={<Register />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </MemoryRouter>
    );
    await screen.findByText("login.continueGoogle");
    await waitFor(() =>
      expect(apiPost).toHaveBeenCalledWith("/public/bizuply-sales-register-open", {
        salesLead: "6b28f3024a510f8aaef47b86",
        plan: "yearly",
      })
    );
    expect(screen.queryByText("demo")).not.toBeInTheDocument();
  });

  it("lets a sales lead pick a package before checkout when no plan is selected", async () => {
    render(
      <MemoryRouter initialEntries={["/register/choose/6b28f3024a510f8aaef47b86"]}>
        <Routes>
          <Route path="/register/:plan/:salesLead" element={<Register />} />
          <Route path="/register/:plan" element={<Register />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </MemoryRouter>
    );
    expect(await screen.findByText("Bizuply Business חודשי")).toBeInTheDocument();
    expect(screen.getByText("CRM בלבד")).toBeInTheDocument();
    expect(screen.getByText("WhatsApp Business API")).toBeInTheDocument();
    expect(apiPost).not.toHaveBeenCalledWith(
      "/public/bizuply-sales-register-open",
      expect.anything()
    );
    expect(sessionStorage.getItem("bizuply_sales_lead")).toBe("6b28f3024a510f8aaef47b86");
  });

  it("offers Google, Microsoft, and email with password, with no email code", async () => {
    render(
      <MemoryRouter initialEntries={["/register?plan=yearly"]}>
        <Routes>
          <Route path="/register" element={<Register />} />
        </Routes>
      </MemoryRouter>
    );
    expect(await screen.findByRole("button", { name: "login.continueGoogle" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "login.continueMicrosoft" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("name@company.com")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "register.continueToPayment" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "register.identity.sendCode" })).not.toBeInTheDocument();
    expect(screen.queryByText(/register.identity.otpHint/)).not.toBeInTheDocument();
    expect(apiPost).not.toHaveBeenCalledWith("/auth/signup/email/start", expect.anything());
  });

  it("keeps general signup on the register form and sends a new password account to pricing", async () => {
    apiPost.mockImplementation((url: string) => {
      if (url === "/privacy/consent") {
        return Promise.resolve({ data: { success: true, stored: true, id: "consent-1" } });
      }
      if (url === "/auth/signup/email/password") {
        return Promise.resolve({ data: { success: true, created: true } });
      }
      return Promise.resolve({ data: { success: true } });
    });
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/pricing" element={<div>pricing-page</div>} />
        </Routes>
      </MemoryRouter>
    );
    expect(await screen.findByRole("button", { name: "login.continueGoogle" })).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("name@company.com"), { target: { value: "new@bizuply.test" } });
    fireEvent.change(screen.getByLabelText("register.password"), { target: { value: "secret1" } });
    fireEvent.click(screen.getByRole("button", { name: "register.submit" }));
    expect(await screen.findByText("pricing-page")).toBeInTheDocument();
    expect(apiPost).toHaveBeenCalledWith(
      "/auth/signup/email/password",
      expect.objectContaining({ email: "new@bizuply.test", password: "secret1" })
    );
  });

  it("starts password checkout for the plan chosen on pricing", async () => {
    apiPost.mockImplementation((url: string) => {
      if (url === "/privacy/consent") {
        return Promise.resolve({ data: { success: true, stored: true, id: "consent-1" } });
      }
      if (url === "/auth/signup/email/password") {
        return Promise.resolve({ data: { success: true, url: "https://test.checkout.dodopayments.com/session" } });
      }
      return Promise.resolve({ data: { success: true } });
    });
    render(
      <MemoryRouter initialEntries={["/register?plan=crm_only"]}>
        <Routes>
          <Route path="/register" element={<Register />} />
        </Routes>
      </MemoryRouter>
    );
    expect(await screen.findByRole("button", { name: "register.continueToPayment" })).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("name@company.com"), { target: { value: "buyer@bizuply.test" } });
    fireEvent.change(screen.getByLabelText("register.password"), { target: { value: "secret1" } });
    fireEvent.click(screen.getByRole("button", { name: "register.continueToPayment" }));
    await waitFor(() =>
      expect(apiPost).toHaveBeenCalledWith(
        "/auth/signup/email/password",
        expect.objectContaining({ email: "buyer@bizuply.test", plan: "crm_only" })
      )
    );
  });

  it("starts Google signup for the selected plan without a consent checkbox", async () => {
    render(
      <MemoryRouter initialEntries={["/register?plan=yearly"]}>
        <Routes>
          <Route path="/register" element={<Register />} />
        </Routes>
      </MemoryRouter>
    );
    const google = await screen.findByRole("button", { name: "login.continueGoogle" });
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    fireEvent.click(google);
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith(
        expect.stringMatching(/\/auth\/oauth\/google\/start\?.*intent=signup.*plan=yearly/)
      )
    );
    expect(apiPost).not.toHaveBeenCalledWith("/privacy/consent", expect.anything());
  });

  it("starts Microsoft signup with the selected WhatsApp plan", async () => {
    render(
      <MemoryRouter initialEntries={["/register?plan=whatsapp_api"]}>
        <Routes>
          <Route path="/register" element={<Register />} />
        </Routes>
      </MemoryRouter>
    );
    const microsoft = await screen.findByRole("button", { name: "login.continueMicrosoft" });
    fireEvent.click(microsoft);
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith(
        expect.stringMatching(/\/auth\/oauth\/microsoft\/start\?.*intent=signup.*plan=whatsapp_api/)
      )
    );
  });

  it("shows oauth errors from a cancelled provider return", async () => {
    render(
      <MemoryRouter initialEntries={["/register?plan=yearly&oauth_error=cancelled&provider=microsoft"]}>
        <Routes>
          <Route path="/register" element={<Register />} />
        </Routes>
      </MemoryRouter>
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("login.oauth.errors.cancelled");
  });
});
