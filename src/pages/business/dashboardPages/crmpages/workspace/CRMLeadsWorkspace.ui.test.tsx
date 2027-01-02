import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const apiGet = vi.fn();
const apiPost = vi.fn();
vi.mock("@api", () => ({
  default: {
    get: (...args: unknown[]) => apiGet(...args),
    post: (...args: unknown[]) => apiPost(...args),
    patch: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("../../../../../context/AuthContext", () => ({
  useAuth: () => ({
    user: {
      subscriptionPlan: "monthly",
      enabledModules: ["dashboard", "billing", "crm", "whatsapp"],
    },
  }),
}));

vi.mock("react-i18next", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-i18next")>();
  return {
    ...actual,
    useTranslation: () => ({
      t: (key: string, opts?: { defaultValue?: string; count?: number }) =>
        opts?.defaultValue || (opts?.count != null ? `${key}:${opts.count}` : key),
      i18n: { language: "he" },
    }),
  };
});

const fetchWorkspaceLeads = vi.fn();
const fetchWorkspaceSettings = vi.fn();
const fetchAgents = vi.fn();
const fetchViews = vi.fn();
const fetchFunnel = vi.fn();
const fetchReports = vi.fn();
const bulkUpdateLeads = vi.fn();
const patchLead = vi.fn();
const fetchDuplicates = vi.fn();
const mergeLeads = vi.fn();
const exportLeadsCsv = vi.fn();
const exportLeadsJson = vi.fn();
const importLeadRows = vi.fn();
const createManualLead = vi.fn();
const fetchTimeline = vi.fn();
const fetchDeals = vi.fn();

vi.mock("./crmWorkspaceApi", async () => {
  const actual = await vi.importActual<typeof import("./crmWorkspaceApi")>("./crmWorkspaceApi");
  return {
    ...actual,
    fetchWorkspaceLeads: (...args: unknown[]) => fetchWorkspaceLeads(...args),
    fetchWorkspaceSettings: (...args: unknown[]) => fetchWorkspaceSettings(...args),
    fetchAgents: (...args: unknown[]) => fetchAgents(...args),
    fetchViews: (...args: unknown[]) => fetchViews(...args),
    fetchFunnel: (...args: unknown[]) => fetchFunnel(...args),
    fetchReports: (...args: unknown[]) => fetchReports(...args),
    bulkUpdateLeads: (...args: unknown[]) => bulkUpdateLeads(...args),
    patchLead: (...args: unknown[]) => patchLead(...args),
    fetchDuplicates: (...args: unknown[]) => fetchDuplicates(...args),
    mergeLeads: (...args: unknown[]) => mergeLeads(...args),
    exportLeadsCsv: (...args: unknown[]) => exportLeadsCsv(...args),
    exportLeadsJson: (...args: unknown[]) => exportLeadsJson(...args),
    importLeadRows: (...args: unknown[]) => importLeadRows(...args),
    createManualLead: (...args: unknown[]) => createManualLead(...args),
    fetchTimeline: (...args: unknown[]) => fetchTimeline(...args),
    fetchDeals: (...args: unknown[]) => fetchDeals(...args),
  };
});

vi.mock("exceljs", () => {
  class Workbook {
    worksheets = [
      {
        getRow() {
          return { eachCell() {} };
        },
        eachRow() {},
      },
    ];
    addWorksheet() {
      return { addRow() {} };
    }
    xlsx = {
      writeBuffer: async () => new ArrayBuffer(8),
      load: async () => {},
    };
  }
  return { default: { Workbook } };
});

import CRMLeadsWorkspace from "./CRMLeadsWorkspace";

function renderWorkspace(entry = "/") {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <CRMLeadsWorkspace businessId="biz-1" />
    </MemoryRouter>
  );
}

const sampleLead = {
  _id: "64f0000000000000000000aa",
  fullName: "Ada Lovelace",
  phone: "0501111111",
  email: "ada@example.com",
  status: "new",
  stageKey: "new",
  source: "meta_lead_ads",
  assignedToName: "",
  createdAt: "2026-01-10T10:00:00.000Z",
  updatedAt: "2026-01-10T10:00:00.000Z",
};

describe("CRMLeadsWorkspace isolated UI", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.removeItem("bizuplyAdminWorkspaceMode");
    localStorage.removeItem("bizuplyWorkspaceContext");
    vi.clearAllMocks();
    window.confirm = vi.fn(() => true);
    fetchWorkspaceLeads.mockResolvedValue({
      leads: [sampleLead],
      total: 1,
      hasMore: false,
      page: 1,
      limit: 50,
    });
    fetchWorkspaceSettings.mockResolvedValue({
      pipelineStages: [
        { key: "new", label: "חדש", order: 1, mapsToStatus: "new" },
        { key: "contacted", label: "נוצר קשר", order: 2, mapsToStatus: "contacted" },
      ],
      leadCustomFields: [],
    });
    fetchAgents.mockResolvedValue([{ _id: "u1", name: "Dana" }]);
    fetchViews.mockResolvedValue([]);
    fetchReports.mockResolvedValue({
      metrics: {
        totals: { leads: 10, newLeads: 4, inProgress: 2, closed: 1 },
        previous: { newLeads: 2, closed: 1 },
      },
    });
    fetchFunnel.mockResolvedValue({
      funnel: [
        { key: "new", label: "חדש", count: 1, amount: 0 },
        { key: "contacted", label: "נוצר קשר", count: 0, amount: 0 },
      ],
    });
    fetchTimeline.mockResolvedValue([
      { type: "created", at: sampleLead.createdAt, actor: "system", text: "הליד נוצר" },
    ]);
    fetchDeals.mockResolvedValue([]);
    apiGet.mockResolvedValue({ data: { lead: { ...sampleLead, details: [{ label: "שירות", value: "עיצוב" }], activities: [] } } });
    bulkUpdateLeads.mockResolvedValue({ success: true, updated: 1 });
    patchLead.mockResolvedValue({ success: true });
    createManualLead.mockResolvedValue({ success: true, lead: sampleLead });
  });

  it("creates a manual lead from the primary button", async () => {
    renderWorkspace();
    fireEvent.click(await screen.findByText("crm.leads.newLead"));
    fireEvent.change(screen.getByPlaceholderText("crm.leads.manualName"), {
      target: { value: "Noa Levi" },
    });
    fireEvent.change(screen.getByPlaceholderText("crm.leads.manualPhone"), {
      target: { value: "0503333333" },
    });
    fireEvent.change(screen.getByPlaceholderText("crm.leads.manualCompany"), {
      target: { value: "Northwind" },
    });
    fireEvent.click(screen.getByText("crm.leads.manualSave"));
    await waitFor(() => {
      expect(createManualLead).toHaveBeenCalledWith({
        name: "Noa Levi",
        company: "Northwind",
        phone: "0503333333",
        email: "",
        message: "",
        confirmDuplicate: false,
      });
    });
  });

  it("shows the saved 30 day change beside new and closed leads", async () => {
    renderWorkspace();
    expect(await screen.findByText("+100%")).toBeTruthy();
    expect(screen.getByText("0%")).toBeTruthy();
    expect(screen.getByText("10")).toBeTruthy();
    expect(screen.getByText("4")).toBeTruthy();
  });

  it("renders searchable sortable table and opens the lead card tabs", async () => {
    renderWorkspace();
    expect(await screen.findByText("Ada Lovelace")).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("crm.workspace.searchPlaceholder"), {
      target: { value: "Ada" },
    });
    await waitFor(() => {
      expect(fetchWorkspaceLeads).toHaveBeenCalled();
    });
    fireEvent.click(screen.getByText("Ada Lovelace"));
    expect(await screen.findByText("crm.workspace.tabs.overview")).toBeInTheDocument();
    fireEvent.click(screen.getByText("crm.workspace.tabs.form"));
    expect(await screen.findByText("עיצוב")).toBeInTheDocument();
    fireEvent.click(screen.getByText("crm.workspace.tabs.activity"));
    expect(screen.getByText("crm.workspace.logCall")).toBeInTheDocument();
  });

  it("sends one Facebook inquiry SMS without a manual consent form", async () => {
    const approved = "היי, כאן צוות Bizuply";
    apiGet.mockImplementation((url: string) => {
      if (String(url).includes("/sms/capability")) {
        return Promise.resolve({
          data: { available: true, sender: "Bizuply", liveSendEnabled: true, approvedText: approved },
        });
      }
      return Promise.resolve({
        data: { lead: { ...sampleLead, source: "meta_lead_ads", details: [], activities: [] } },
      });
    });
    apiPost.mockResolvedValue({
      data: { success: true, message: { status: "queued", from: "Bizuply" } },
    });
    renderWorkspace();
    fireEvent.click(await screen.findByText("Ada Lovelace"));
    fireEvent.click(await screen.findByText("crm.workspace.smsButton"));
    const dialog = await screen.findByRole("dialog", { name: "crm.workspace.smsTitle" });
    expect(within(dialog).getByText("0501111111")).toBeInTheDocument();
    expect(within(dialog).getByText("crm.workspace.smsSender")).toBeInTheDocument();
    expect(within(dialog).queryByText("crm.workspace.smsConsentMissing")).not.toBeInTheDocument();
    expect(within(dialog).queryByText("crm.workspace.smsRecordConsent")).not.toBeInTheDocument();
    fireEvent.click(within(dialog).getByText("crm.workspace.smsUseApproved"));
    expect(within(dialog).getByDisplayValue(approved)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByText("crm.workspace.smsSend"));
    await waitFor(() => {
      expect(apiPost).toHaveBeenCalledWith(
        "/crm/workspace/leads/64f0000000000000000000aa/sms",
        expect.objectContaining({ text: approved, clientRequestId: expect.any(String) })
      );
    });
    expect(JSON.stringify(apiPost.mock.calls)).not.toMatch(/sms-consent|TELNYX_API_KEY|KEY_/);
  });

  it("still requires recorded consent before SMS to a lead who did not come from Facebook", async () => {
    let consented = false;
    const approved = "היי, כאן צוות Bizuply";
    apiGet.mockImplementation((url: string) => {
      if (String(url).includes("/sms/capability")) {
        return Promise.resolve({
          data: { available: true, sender: "Bizuply", liveSendEnabled: true, approvedText: approved },
        });
      }
      return Promise.resolve({
        data: {
          lead: {
            ...sampleLead,
            source: "website",
            provider: "manual",
            details: [],
            activities: [],
            smsConsent: consented
              ? { granted: true, channel: "call", note: "אישר בשיחה לקבל SMS", recordedBy: "נועה" }
              : undefined,
          },
        },
      });
    });
    apiPost.mockImplementation((url: string) => {
      if (String(url).includes("/sms-consent")) {
        consented = true;
        return Promise.resolve({
          data: {
            success: true,
            smsOptOut: false,
            smsConsent: { granted: true, channel: "call", note: "אישר בשיחה לקבל SMS", recordedBy: "נועה" },
          },
        });
      }
      return Promise.resolve({
        data: { success: true, message: { status: "queued", from: "Bizuply" } },
      });
    });
    renderWorkspace();
    fireEvent.click(await screen.findByText("Ada Lovelace"));
    expect(await screen.findByText("crm.common.call")).toBeInTheDocument();
    expect(screen.getByText("crm.common.whatsapp")).toBeInTheDocument();
    fireEvent.click(await screen.findByText("crm.workspace.smsButton"));
    const dialog = await screen.findByRole("dialog", { name: "crm.workspace.smsTitle" });
    expect(within(dialog).getByText("0501111111")).toBeInTheDocument();
    expect(within(dialog).getByText("crm.workspace.smsSender")).toBeInTheDocument();
    expect(within(dialog).getByText("crm.workspace.smsConsentMissing")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByText("crm.workspace.smsUseApproved"));
    expect(within(dialog).getByDisplayValue(approved)).toBeInTheDocument();
    expect(within(dialog).getByText("crm.workspace.smsSend")).toBeDisabled();
    fireEvent.change(within(dialog).getByPlaceholderText("crm.workspace.smsConsentNotePlaceholder"), {
      target: { value: "אישר בשיחה לקבל SMS" },
    });
    fireEvent.click(within(dialog).getByText("crm.workspace.smsRecordConsent"));
    await waitFor(() => {
      expect(apiPost).toHaveBeenCalledWith(
        "/crm/workspace/leads/64f0000000000000000000aa/sms-consent",
        expect.objectContaining({ channel: "call", note: "אישר בשיחה לקבל SMS" })
      );
    });
    fireEvent.click(await within(dialog).findByText("crm.workspace.smsSend"));
    await waitFor(() => {
      expect(apiPost).toHaveBeenCalledWith(
        "/crm/workspace/leads/64f0000000000000000000aa/sms",
        expect.objectContaining({ text: approved, clientRequestId: expect.any(String) })
      );
    });
    expect(JSON.stringify(apiPost.mock.calls)).not.toMatch(/TELNYX_API_KEY|KEY_/);
    expect(screen.queryByText("crm.workspace.smsSend")).not.toBeInTheDocument();
    expect(await screen.findByText("crm.workspace.tabs.activity")).toBeInTheDocument();
  });

  it("shows an incoming WhatsApp activity separately from a note", async () => {
    fetchTimeline.mockResolvedValue([
      { id: "note-1", type: "note", at: sampleLead.createdAt, actor: "system", text: "שמורה" },
      {
        id: "wa-1",
        type: "whatsapp_received",
        at: sampleLead.createdAt,
        actor: "system",
        text: "נכנסה",
      },
    ]);
    renderWorkspace();
    fireEvent.click(await screen.findByText("Ada Lovelace"));
    fireEvent.click(await screen.findByText("crm.workspace.tabs.activity"));
    expect(await screen.findByText("crm.workspace.whatsappReceived")).toBeInTheDocument();
    expect(screen.getByText("נכנסה")).toBeInTheDocument();
    expect(screen.getAllByText("crm.common.note").length).toBeGreaterThan(0);
  });

  it("opens only the lead in the direct link, then switches and stays on the clicked lead", async () => {
    const bella = {
      ...sampleLead,
      _id: "64f0000000000000000000bb",
      fullName: "Bella Bartok",
      phone: "0502222222",
      email: "bella@example.com",
    };
    fetchWorkspaceLeads.mockResolvedValue({
      leads: [sampleLead, bella],
      total: 2,
      hasMore: false,
      page: 1,
      limit: 50,
    });
    apiGet.mockImplementation((url: string) => {
      const id = String(url).includes(bella._id) ? bella._id : sampleLead._id;
      const lead = id === bella._id ? bella : sampleLead;
      const delay = id === sampleLead._id ? 60 : 0;
      return new Promise((resolve) => {
        setTimeout(() => resolve({ data: { lead: { ...lead, details: [], activities: [] } } }), delay);
      });
    });

    renderWorkspace(`/?leadId=${sampleLead._id}`);
    expect(await screen.findByRole("heading", { name: "Ada Lovelace" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Bella Bartok" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Bella Bartok"));
    expect(await screen.findByRole("heading", { name: "Bella Bartok" })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("heading", { name: "Ada Lovelace" })).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "crm.common.close" }));
    await waitFor(() => {
      expect(screen.queryByRole("heading", { name: "Bella Bartok" })).not.toBeInTheDocument();
    });
    fireEvent.change(screen.getByPlaceholderText("crm.workspace.searchPlaceholder"), {
      target: { value: "no-match" },
    });
    expect(screen.queryByRole("heading", { name: "Ada Lovelace" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Bella Bartok" })).not.toBeInTheDocument();
  });

  it("requires confirmation before bulk archive", async () => {
    renderWorkspace();
    await screen.findByText("Ada Lovelace");
    const checkboxes = screen.getAllByRole("checkbox");
    fireEvent.click(checkboxes[1]);
    fireEvent.click(screen.getByText("crm.workspace.archive"));
    expect(window.confirm).toHaveBeenCalled();
    await waitFor(() => {
      expect(bulkUpdateLeads).toHaveBeenCalledWith(
        expect.objectContaining({ confirm: true, action: "archive" })
      );
    });
  });

  it("shows Meta for make, meta_lead_ads and facebook_lead_ads in the table and the card", async () => {
    const rows = [
      { ...sampleLead, _id: "64f0000000000000000000a1", fullName: "נועה ברק", source: "meta_lead_ads" },
      { ...sampleLead, _id: "64f0000000000000000000a2", fullName: "יעל דהן", source: "make", provider: "manual" },
      { ...sampleLead, _id: "64f0000000000000000000a3", fullName: "דנה לוי", source: "facebook_lead_ads" },
      { ...sampleLead, _id: "64f0000000000000000000a4", fullName: "תמר לוי", source: "website" },
    ];
    fetchWorkspaceLeads.mockResolvedValue({ leads: rows, total: 4, hasMore: false, page: 1, limit: 50 });
    apiGet.mockImplementation((url: string) => {
      const lead = rows.find((item) => String(url).includes(item._id)) || rows[0];
      return Promise.resolve({ data: { lead: { ...lead, details: [], activities: [] } } });
    });
    renderWorkspace();
    expect(await screen.findByText("נועה ברק")).toBeInTheDocument();
    expect(screen.getAllByText("Meta")).toHaveLength(3);
    expect(screen.queryByText("make")).not.toBeInTheDocument();
    expect(screen.queryByText("meta_lead_ads")).not.toBeInTheDocument();
    expect(screen.getByText("website")).toBeInTheDocument();

    fireEvent.click(screen.getByText("יעל דהן"));
    expect(await screen.findByRole("heading", { name: "יעל דהן" })).toBeInTheDocument();
    expect(screen.getAllByText("Meta").length).toBeGreaterThanOrEqual(3);
    expect(screen.queryByText("make")).not.toBeInTheDocument();
  });

  it("shows the open deal value and filters untreated leads", async () => {
    fetchWorkspaceLeads.mockResolvedValue({
      leads: [{ ...sampleLead, openDealAmount: 1500, openDealCurrency: "ILS" }],
      total: 1,
      hasMore: false,
      page: 1,
      limit: 50,
    });
    renderWorkspace();
    expect(await screen.findByText(/1[,.]?500/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "crm.leads.boardView" }));
    expect(screen.getAllByText(/1[,.]?500/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByText("crm.workspace.untreated"));
    await waitFor(() => {
      expect(fetchWorkspaceLeads).toHaveBeenCalledWith(
        expect.objectContaining({ status: "new" })
      );
    });
  });

  it("switches between list, compact table and kanban", async () => {
    renderWorkspace();
    await screen.findByText("Ada Lovelace");
    fireEvent.click(screen.getByRole("button", { name: "crm.leads.boardView" }));
    expect(await screen.findByText(/חדש · 1/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "crm.workspace.compactView" }));
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "crm.leads.listView" }));
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
  });
});
