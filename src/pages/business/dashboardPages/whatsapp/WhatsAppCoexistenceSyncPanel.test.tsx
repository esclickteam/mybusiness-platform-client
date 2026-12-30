import React from "react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { render, screen, waitFor, fireEvent, act } from "@testing-library/react";

const getConfig = vi.fn();
const getStatus = vi.fn();
const getProgress = vi.fn();
const decide = vi.fn();

vi.mock("react-i18next", () => ({
  initReactI18next: { type: "3rdParty", init: () => {} },
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "he" },
  }),
}));

vi.mock("../../../../utils/apiErrorMessage", () => ({
  getApiErrorMessage: () => "error",
}));

vi.mock("react-toastify", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("../../../../api/whatsappApi", () => ({
  getWhatsAppEmbeddedSignupConfig: (...args: unknown[]) => getConfig(...args),
  getWhatsAppCoexistenceProgress: (...a: unknown[]) => getProgress(...a),
  requestWhatsAppCoexistenceImport: (...a: unknown[]) => decide(...a),
  getWhatsAppStatus: (...args: unknown[]) => getStatus(...args),
  getInvistimoShareReadiness: vi.fn(),
  runInvistimoTemplateMigrationDryRun: vi.fn(),
  completeWhatsAppEmbeddedSignup: vi.fn(),
  getWhatsAppStagingStatus: vi.fn(async () => null),
  getInvistimoWhatsAppMigration: vi.fn(async () => null),
  saveInvistimoWhatsAppInventory: vi.fn(),
  runInvistimoWhatsAppDryRun: vi.fn(),
  discardWhatsAppStaging: vi.fn(),
  activateWhatsAppStaging: vi.fn(),
  validateWhatsAppStaging: vi.fn(),
  registerPendingWhatsAppPhone: vi.fn(),
  registerWhatsAppPhone: vi.fn(),
  retryPendingWhatsAppWebhook: vi.fn(),
  disconnectWhatsApp: vi.fn(),
  sendWhatsAppTest: vi.fn(),
  listWhatsAppTemplates: vi.fn(async () => []),
  startWhatsAppVoiceVerification: vi.fn(),
  getWhatsAppVoiceVerificationStatus: vi.fn(),
  consumeWhatsAppVoiceOtp: vi.fn(),
  requestWhatsAppVoiceVerificationCode: vi.fn(),
  submitWhatsAppVoiceVerificationCode: vi.fn(),
}));

vi.mock("../../../../utils/loadFacebookSdk", () => ({
  loadFacebookSdk: vi.fn(async () => ({})),
}));

vi.mock("../../../../context/AuthContext", () => ({
  useAuth: () => ({
    user: { businessId: "biz-1", subscriptionPlan: "crm" },
  }),
}));

vi.mock("../../../dev/whatsappVisualQaContext", () => ({
  useWhatsAppVisualQaOverride: () => null,
}));


import WhatsAppSettingsTab from "./WhatsAppSettingsTab";
import Panel, { CoexistenceAccountEventsNotice } from "./WhatsAppCoexistenceSyncPanel";
import { coexistenceSyncCopy } from "./coexistenceSyncCopy";
import { extractEmbeddedSignupSessionAssets } from "./embeddedSignupSessionAssets";

const en = coexistenceSyncCopy("en");
const he = coexistenceSyncCopy("he");
const labels = { title: "T", body: "B", contacts: "Contacts", history: "History" };
const awaiting = {
  enabled: true,
  onboardingId: "onb-1",
  confirmation: "awaiting" as const,
  importAvailable: true,
  contactsSyncStatus: "pending",
  historySyncStatus: "pending",
};

afterEach(() => vi.useRealTimers());

describe("Coexistence sync panel", () => {
  it("requires both confirmations and submits once on double click", async () => {
    let finish = () => {};
    const onDecide = vi.fn(() => new Promise<void>((r) => (finish = r)));
    render(<Panel status={awaiting} apiLogs={[]} language="en" labels={labels} onDecide={onDecide} />);
    const start = screen.getByRole("button", { name: en.start });
    expect(start).toBeDisabled();
    fireEvent.click(screen.getByLabelText(en.approvalSeen));
    expect(start).toBeDisabled();
    fireEvent.click(screen.getByLabelText(en.shareChats));
    fireEvent.click(start);
    fireEvent.click(start);
    expect(onDecide).toHaveBeenCalledTimes(1);
    expect(onDecide).toHaveBeenCalledWith({ onboardingId: "onb-1", phoneApprovalSeen: true, shareChatsSelected: true });
    await act(async () => finish());
  });

  it("stops when no approval appeared", async () => {
    const onDecide = vi.fn().mockResolvedValue(undefined);
    render(<Panel status={awaiting} apiLogs={[]} language="en" labels={labels} onDecide={onDecide} />);
    fireEvent.click(screen.getByRole("button", { name: en.stop }));
    await waitFor(() => expect(onDecide).toHaveBeenCalledWith({ onboardingId: "onb-1", stop: true }));
  });

  it("shows failures without offering a retry", () => {
    render(
      <Panel
        status={{ ...awaiting, confirmation: "confirmed", importAvailable: false, contactsSyncStatus: "failed", contactsSyncError: "denied", historySyncStatus: "failed", historySyncError: "timeout" }}
        apiLogs={[{ id: "1", operation: "smb_app_data", syncType: "history", requestedAt: new Date().toISOString(), outcome: "timeout" }]}
        language="en"
        labels={labels}
        onDecide={vi.fn()}
      />
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText(en.failedNote)).toBeInTheDocument();
    expect(screen.getByText(/Timeout/)).toBeInTheDocument();
  });

  it("shows the disconnect event and expected assets", () => {
    render(
      <CoexistenceAccountEventsNotice
        events={{ disconnectedAt: new Date().toISOString(), disconnectEvent: "PARTNER_REMOVED" }}
        connected={false}
        expected={{ metaBusinessId: "111", wabaId: "222" }}
        language="en"
      />
    );
    expect(screen.getByText("PARTNER_REMOVED")).toBeInTheDocument();
    expect(screen.getByText(new RegExp(en.waitHint))).toBeInTheDocument();
    expect(screen.getByText("111")).toBeInTheDocument();
  });

  it("accepts a Coexistence event without a phone only when asked", () => {
    const event = { type: "WA_EMBEDDED_SIGNUP", event: "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING", data: { waba_id: "222" } };
    expect(extractEmbeddedSignupSessionAssets(event)).toBeNull();
    expect(extractEmbeddedSignupSessionAssets(event, { allowCoexistenceWithoutPhone: true })?.wabaId).toBe("222");
  });
});

describe("Coexistence in settings", () => {
  it("confirms, then refreshes progress automatically", async () => {
    const base = { connected: true, readyToSend: true, tokenSendable: true, phoneNumberId: "1", wabaId: "2", embeddedSignup: { ready: true, encryptionReady: true, coexistenceEnabled: true } };
    const running = { ...awaiting, confirmation: "confirmed", importAvailable: false, contactsSyncStatus: "started", historySyncStatus: "started" };
    getStatus.mockResolvedValue({ ...base, coexistence: awaiting });
    getProgress.mockResolvedValue({ connected: true, coexistence: awaiting, coexistenceAccountEvents: null, apiLogs: [] });
    decide.mockImplementation(async () => {
      getProgress.mockResolvedValue({ connected: true, coexistence: { ...running, historySyncStatus: "receiving", historyProgress: 60, historyImportedCount: 42 }, coexistenceAccountEvents: null, apiLogs: [] });
      return { ...base, coexistence: running };
    });
    render(
      <MemoryRouter initialEntries={["/w/c"]}>
        <Routes>
          <Route path="/w" element={<Outlet context={{ businessId: "biz-1" }} />}>
            <Route path="c" element={<WhatsAppSettingsTab />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    fireEvent.click(await screen.findByLabelText(he.approvalSeen));
    fireEvent.click(screen.getByLabelText(he.shareChats));
    fireEvent.click(screen.getByRole("button", { name: he.start }));
    await waitFor(() => expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "60"));
    expect(screen.getByTestId("coexistence-history")).toHaveTextContent("42");
    expect(decide).toHaveBeenCalledTimes(1);
  });
});
