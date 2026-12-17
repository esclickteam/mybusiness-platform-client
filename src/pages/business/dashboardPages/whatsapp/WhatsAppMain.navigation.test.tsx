import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MemoryRouter,
  Route,
  Routes,
  Navigate,
  useLocation,
} from "react-router-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { resolveWhatsAppHubRedirect } from "./hubNavigation";
import { INVISTIMO_BUSINESS_ID } from "../../../../utils/invistimoAdmin";

vi.mock("../../../../context/AuthContext", () => ({
  useAuth: () => ({ user: { businessId: "biz-1" } }),
}));

vi.mock("../../../../api/whatsappApi", () => ({
  getWhatsAppStatus: vi.fn(async () => ({
    success: true,
    connected: true,
    readyToSend: true,
    status: "connected",
    phoneNumberId: "phone-1",
    wabaId: "waba-1",
    displayPhoneNumber: "+972500000000",
    verifiedName: "Test Biz",
    hasAccessToken: true,
    usingEnvFallback: false,
    lastError: "",
    connectedAt: "2026-01-01T00:00:00.000Z",
    readiness: "ready",
    qualityRating: "GREEN",
    messagingLimitTier: "TIER_1K",
    lastMetaSyncAt: "2026-01-01T00:00:00.000Z",
  })),
  syncWhatsAppAccountHealth: vi.fn(async () => ({})),
}));

vi.mock("../../../../guidedDemo/GuidedDemoSandboxButton", () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("react-i18next", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-i18next")>();
  return {
    ...actual,
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: { language: "he" },
    }),
  };
});

vi.mock("../../../dev/whatsappVisualQaContext", () => ({
  useWhatsAppVisualQaOverride: () => null,
}));

import WhatsAppMain from "./WhatsAppMain";
import { getWhatsAppStatus, type WhatsAppConnection } from "../../../../api/whatsappApi";

function whatsAppStatus(connected: boolean): { success: true } & WhatsAppConnection {
  return {
    success: true,
    connected,
    readyToSend: connected,
    status: connected ? "connected" : "disconnected",
    phoneNumberId: connected ? "phone-1" : "",
    wabaId: connected ? "waba-1" : "",
    displayPhoneNumber: connected ? "+972500000000" : "",
    verifiedName: connected ? "Test Biz" : "",
    hasAccessToken: connected,
    usingEnvFallback: false,
    lastError: "",
    connectedAt: connected ? "2026-01-01T00:00:00.000Z" : null,
    readiness: connected ? "ready" : "disconnected",
    qualityRating: connected ? "GREEN" : undefined,
    messagingLimitTier: connected ? "TIER_1K" : undefined,
    lastMetaSyncAt: connected ? "2026-01-01T00:00:00.000Z" : null,
  };
}

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
}

function HubHarness({ initial }: { initial: string }) {
  return (
    <MemoryRouter initialEntries={[initial]}>
      <Routes>
        <Route
          path="/business/:businessId/dashboard/whatsapp"
          element={<WhatsAppMain />}
        >
          <Route index element={<Navigate to="overview" replace />} />
          <Route
            path="overview"
            element={<div data-testid="tab-overview">overview</div>}
          />
          <Route
            path="profile"
            element={<div data-testid="tab-profile">profile</div>}
          />
          <Route path="messages">
            <Route index element={<Navigate to="compose" replace />} />
            <Route
              path="compose"
              element={<div data-testid="tab-compose">compose</div>}
            />
            <Route
              path="lists"
              element={<div data-testid="tab-lists">lists</div>}
            />
          </Route>
          <Route
            path="performance"
            element={<div data-testid="tab-performance">performance</div>}
          >
            <Route
              path="overview"
              element={<div data-testid="tab-performance">performance</div>}
            />
          </Route>
          <Route
            path="inbox"
            element={<div data-testid="tab-inbox">inbox</div>}
          />
          <Route
            path="templates"
            element={<div data-testid="tab-templates">templates</div>}
          />
          <Route
            path="insights"
            element={<div data-testid="tab-insights">insights</div>}
          />
          <Route
            path="connection"
            element={<div data-testid="tab-connection">connection</div>}
          />
          <Route path="*" element={<Navigate to="overview" replace />} />
        </Route>
      </Routes>
      <LocationProbe />
    </MemoryRouter>
  );
}

describe("WhatsApp hub tab navigation", () => {
  it("keeps the account cards on overview and the compact bar on other screens", async () => {
    const { container } = render(
      <HubHarness initial="/business/biz-1/dashboard/whatsapp/overview" />
    );
    await waitFor(() => screen.getByTestId("tab-overview"));
    expect(container.querySelectorAll(".wa-facts")).toHaveLength(2);
    expect(container.querySelector(".wa-inbox-bar")).toBeNull();

    fireEvent.click(
      screen.getByRole("link", { name: /whatsapp\.nav\.templates/i })
    );
    await waitFor(() => screen.getByTestId("tab-templates"));
    expect(container.querySelectorAll(".wa-facts")).toHaveLength(0);
    expect(container.querySelector(".wa-inbox-bar")).not.toBeNull();
    expect(container.querySelector(".wa-hub--compact")).not.toBeNull();
  });

  it("keeps messages/compose stable (no bounce to overview)", async () => {
    const path = "/business/biz-1/dashboard/whatsapp/messages/compose";
    expect(resolveWhatsAppHubRedirect(path)).toBeNull();

    render(<HubHarness initial={path} />);

    await waitFor(() => {
      expect(screen.getByTestId("tab-compose")).toBeInTheDocument();
    });
    expect(screen.getByTestId("location").textContent).toBe(path);
    expect(screen.getByText("whatsapp.hub.syncWithMeta")).toBeInTheDocument();
  });

  it("navigates overview → messages without rewriting to overview", async () => {
    render(
      <HubHarness initial="/business/biz-1/dashboard/whatsapp/overview" />
    );

    await waitFor(() => {
      expect(screen.getByTestId("tab-overview")).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole("link", { name: /whatsapp\.nav\.messages/i })
    );

    await waitFor(() => {
      expect(screen.getByTestId("tab-compose")).toBeInTheDocument();
    });
    expect(screen.getByTestId("location").textContent).toBe(
      "/business/biz-1/dashboard/whatsapp/messages/compose"
    );
    expect(screen.queryByTestId("tab-overview")).not.toBeInTheDocument();
  });

  it("navigates across sibling tabs without bounce", async () => {
    render(
      <HubHarness initial="/business/biz-1/dashboard/whatsapp/overview" />
    );
    await waitFor(() => screen.getByTestId("tab-overview"));

    fireEvent.click(
      screen.getByRole("link", { name: /whatsapp\.nav\.profile/i })
    );
    await waitFor(() =>
      expect(screen.getByTestId("tab-profile")).toBeInTheDocument()
    );

    fireEvent.click(
      screen.getByRole("link", { name: /whatsapp\.nav\.performance/i })
    );
    await waitFor(() =>
      expect(screen.getByTestId("tab-performance")).toBeInTheDocument()
    );

    fireEvent.click(screen.getByRole("link", { name: /whatsapp\.nav\.inbox/i }));
    await waitFor(() =>
      expect(screen.getByTestId("tab-inbox")).toBeInTheDocument()
    );

    fireEvent.click(
      screen.getByRole("link", { name: /whatsapp\.nav\.overview/i })
    );
    await waitFor(() =>
      expect(screen.getByTestId("tab-overview")).toBeInTheDocument()
    );
  });

  it("does not show Invistimo-only extras for other tenants", async () => {
    render(
      <HubHarness initial="/business/biz-1/dashboard/whatsapp/overview" />
    );
    await waitFor(() => screen.getByTestId("tab-overview"));
    expect(
      screen.queryByRole("link", { name: /whatsapp\.nav\.automations/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /whatsapp\.nav\.contacts/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /whatsapp\.nav\.agents/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /whatsapp\.nav\.scheduled/i })
    ).not.toBeInTheDocument();
  });

  afterEach(() => {
    vi.mocked(getWhatsAppStatus).mockResolvedValue(whatsAppStatus(true));
  });

  it("keeps Invistimo overview when WhatsApp is not linked", async () => {
    vi.mocked(getWhatsAppStatus).mockResolvedValue(whatsAppStatus(false));
    const path = `/business/${INVISTIMO_BUSINESS_ID}/dashboard/whatsapp/overview`;
    render(<HubHarness initial={path} />);
    await waitFor(() => {
      expect(screen.getByTestId("tab-overview")).toBeInTheDocument();
    });
    expect(screen.getByTestId("location").textContent).toBe(path);
  });

  it("keeps Invistimo inbox, templates, and insights when WhatsApp is not linked", async () => {
    vi.mocked(getWhatsAppStatus).mockResolvedValue(whatsAppStatus(false));
    for (const [rest, testId] of [
      ["inbox", "tab-inbox"],
      ["templates", "tab-templates"],
      ["insights", "tab-insights"],
    ] as const) {
      const path = `/business/${INVISTIMO_BUSINESS_ID}/dashboard/whatsapp/${rest}`;
      const view = render(<HubHarness initial={path} />);
      await waitFor(() => {
        expect(screen.getByTestId(testId)).toBeInTheDocument();
      });
      expect(screen.getByTestId("location").textContent).toBe(path);
      view.unmount();
    }
  });

  it("sends a disconnected non-Invistimo tenant from overview to connection", async () => {
    vi.mocked(getWhatsAppStatus).mockResolvedValue(whatsAppStatus(false));
    render(
      <HubHarness initial="/business/biz-1/dashboard/whatsapp/overview" />
    );
    await waitFor(() => {
      expect(screen.getByTestId("location").textContent).toBe(
        "/business/biz-1/dashboard/whatsapp/connection"
      );
    });
    expect(screen.getByTestId("tab-connection")).toBeInTheDocument();
  });
});
