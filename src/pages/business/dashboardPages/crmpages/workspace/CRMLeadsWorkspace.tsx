import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { canUseCrmWhatsApp, crmWhatsAppPath, externalWhatsAppHref } from "../crmWhatsApp";
import { useAuth } from "../../../../../context/AuthContext";
import {
  Archive,
  Columns3,
  Download,
  Filter,
  LayoutGrid,
  LayoutList,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  UserPlus,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { getTextDirection } from "../../../../../i18n/localeUtils";
import { periodChange } from "../crmUi";
import {
  assignLead,
  bulkUpdateLeads,
  createView,
  deleteView,
  exportLeadsCsv,
  exportLeadsJson,
  fetchAgents,
  fetchDuplicates,
  fetchFunnel,
  fetchReports,
  fetchViews,
  fetchWorkspaceLeads,
  fetchWorkspaceSettings,
  createManualLead,
  importLeadRows,
  mergeLeads,
  patchLead,
  type PipelineStage,
  type SavedView,
  type WorkspaceLead,
} from "./crmWorkspaceApi";
import CRMLeadCard from "./CRMLeadCard";
import { leadSourceLabel } from "./leadSourceLabel";
import { automationRunLabel } from "./automationRunLabel";
import { summarizeLeadFunnel } from "./leadFunnelSummary";
import "../crmDesign.css";
import {
  DEFAULT_COLUMNS,
  EMPTY_LEAD_LIST_STATE,
  loadLeadListState,
  saveLeadListState,
  type LeadListState,
} from "./leadListState";
import { getApiErrorMessage } from "../../../../../utils/apiErrorMessage";

const PAGE_SIZE = 50;

export default function CRMLeadsWorkspace({
  businessId,
  mode = "active",
  onConnectAds,
}: {
  businessId?: string;
  mode?: "active" | "old";
  onConnectAds?: () => void;
}) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const canWhatsApp = canUseCrmWhatsApp(user);
  const locale = i18n.language || "he";
  const [searchParams, setSearchParams] = useSearchParams();
  const leadIdFromUrl = searchParams.get("leadId") || "";
  const [state, setState] = useState<LeadListState>(() => loadLeadListState(businessId));
  const [leads, setLeads] = useState<WorkspaceLead[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [openLeadId, setOpenLeadId] = useState("");
  const [stages, setStages] = useState<PipelineStage[]>([]);
  const [agents, setAgents] = useState<Array<{ _id: string; name: string }>>([]);
  const [views, setViews] = useState<SavedView[]>([]);
  const [funnel, setFunnel] = useState<Array<{ key: string; label: string; count: number; amount: number }>>([]);
  const [period, setPeriod] = useState<{
    current: Record<string, number>;
    previous: Record<string, number>;
  } | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const [duplicates, setDuplicates] = useState<Array<any>>([]);
  const [showDuplicates, setShowDuplicates] = useState(false);
  const [createOpen, setCreateOpen] = useState(() => searchParams.get("create") === "1");
  const [draft, setDraft] = useState({ name: "", company: "", phone: "", email: "", message: "" });
  const [duplicateLead, setDuplicateLead] = useState<{ _id?: string; name?: string; fullName?: string } | null>(null);
  const [savingLead, setSavingLead] = useState(false);
  const [bulkStatus, setBulkStatus] = useState("contacted");
  const [bulkAgent, setBulkAgent] = useState("");
  const tableRef = useRef<HTMLDivElement | null>(null);
  const summary = useMemo(
    () =>
      summarizeLeadFunnel(
        funnel.map((item) => ({
          key: item.key,
          count: item.count,
          mapsToStatus: stages.find((stage) => stage.key === item.key)?.mapsToStatus,
        }))
      ),
    [funnel, stages]
  );
  const shown = period
    ? {
        total: Number(period.current.leads) || 0,
        fresh: Number(period.current.newLeads) || 0,
        progress: Number(period.current.inProgress) || 0,
        converted: Number(period.current.closed) || 0,
      }
    : summary;
  const freshDelta = period ? periodChange(shown.fresh, period.previous.newLeads) : null;
  const convertedDelta = period ? periodChange(shown.converted, period.previous.closed) : null;
  const fileRef = useRef<HTMLInputElement | null>(null);
  const loadingMoreRef = useRef(false);

  const query = useMemo(
    () => ({
      businessId,
      page: state.page,
      limit: PAGE_SIZE,
      q: state.q,
      status: mode === "old" ? "old" : state.status,
      stage: state.stage,
      source: state.source,
      campaign: state.campaign,
      formId: state.formId,
      assignedTo: state.assignedTo === "all" ? undefined : state.assignedTo,
      dateFrom: state.dateFrom,
      dateTo: state.dateTo,
      sort: state.sort,
      dir: state.dir,
    }),
    [businessId, mode, state]
  );

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError("");
      try {
        const data = await fetchWorkspaceLeads(query);
        setLeads((prev) =>
          query.page && query.page > 1
            ? [...prev, ...(data.leads || [])]
            : data.leads || []
        );
        setTotal(data.total || 0);
        setHasMore(Boolean(data.hasMore));
      } catch (err) {
        setError(getApiErrorMessage(err, t("crm.leads.errors.loadFailed")));
      } finally {
        if (!silent) setLoading(false);
        loadingMoreRef.current = false;
      }
    },
    [query, t]
  );

  async function saveManualLead(confirmDuplicate: boolean) {
    setSavingLead(true);
    setError("");
    try {
      await createManualLead({
        name: draft.name.trim(),
        company: draft.company.trim(),
        phone: draft.phone.trim(),
        email: draft.email.trim(),
        message: draft.message.trim(),
        confirmDuplicate,
      });
      setCreateOpen(false);
      setDuplicateLead(null);
      setDraft({ name: "", company: "", phone: "", email: "", message: "" });
      setNotice(t("crm.leads.manualCreated"));
      await load(true);
    } catch (err) {
      const response = (err as { response?: { status?: number; data?: { code?: string; lead?: { _id?: string; name?: string; fullName?: string } } } })?.response;
      if (response?.status === 409 && response.data?.code === "duplicate") {
        setDuplicateLead(response.data.lead || { name: "" });
        return;
      }
      setError(getApiErrorMessage(err, t("crm.leads.manualFailed")));
    } finally {
      setSavingLead(false);
    }
  }

  useEffect(() => {
    saveLeadListState(businessId, state);
  }, [businessId, state]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void Promise.all([
      fetchWorkspaceSettings(),
      fetchAgents(),
      fetchViews(),
      fetchFunnel(),
    ]).then(([settings, agentRows, viewRows, funnelData]) => {
      setStages(settings.pipelineStages || []);
      setAgents(agentRows);
      setViews(viewRows);
      setFunnel(funnelData.funnel || []);
    });
  }, []);

  useEffect(() => {
    if (mode !== "active") return;
    const end = new Date();
    const start = new Date(end.getTime() - 29 * 86400000);
    const iso = (date: Date) => date.toISOString().slice(0, 10);
    let cancelled = false;
    fetchReports(iso(start), iso(end))
      .then((data) => {
        const totals = data?.metrics?.totals;
        const previous = data?.metrics?.previous;
        if (cancelled || !totals) return;
        setPeriod({ current: totals, previous: previous || {} });
      })
      .catch(() => {
        if (!cancelled) setPeriod(null);
      });
    return () => {
      cancelled = true;
    };
  }, [mode]);

  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("status");
    const allowedStatus = new Set([
      "new",
      "contacted",
      "in_progress",
      "interested",
      "quote",
      "negotiation",
      "converted",
      "lost",
      "old",
    ]);
    if (!status || !allowedStatus.has(status)) return;
    setState((prev) => (prev.status === status ? prev : { ...prev, status, page: 1 }));
  }, []);

  useEffect(() => {
    setOpenLeadId(leadIdFromUrl);
  }, [leadIdFromUrl]);

  const setLeadInUrl = (id: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (id) next.set("leadId", id);
      else next.delete("leadId");
      return next;
    }, { replace: true });
  };

  const openLead = (id: string) => {
    setState((prev) => ({ ...prev, scrollTop: tableRef.current?.scrollTop || 0 }));
    setLeadInUrl(id);
  };

  const closeLead = () => {
    setLeadInUrl("");
  };

  useEffect(() => {
    const onOpen = (event: Event) => {
      const detail = (event as CustomEvent).detail || {};
      if (detail.leadId) setLeadInUrl(String(detail.leadId));
    };
    const onUpdated = () => void load(true);
    window.addEventListener("bizuply:open-lead", onOpen as EventListener);
    window.addEventListener("bizuply:leads-updated", onUpdated);
    return () => {
      window.removeEventListener("bizuply:open-lead", onOpen as EventListener);
      window.removeEventListener("bizuply:leads-updated", onUpdated);
    };
  }, [load, setSearchParams]);

  useEffect(() => {
    if (tableRef.current) tableRef.current.scrollTop = state.scrollTop;
  }, [openLeadId]);

  const updateState = (patch: Partial<LeadListState>) => {
    setState((prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }));
  };

  const toggleSort = (column: string) => {
    setState((prev) => ({
      ...prev,
      sort: column,
      dir: prev.sort === column && prev.dir === "asc" ? "desc" : "asc",
      page: 1,
    }));
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const confirmBulk = async (action: string, extra: Record<string, unknown> = {}) => {
    if (!selected.length) return;
    if (!window.confirm(t("crm.workspace.confirmBulk", { count: selected.length }))) return;
    try {
      await bulkUpdateLeads({ confirm: true, action, leadIds: selected, ...extra });
      setSelected([]);
      setNotice(t("crm.workspace.bulkDone"));
      void load(true);
    } catch (err) {
      setError(getApiErrorMessage(err, t("crm.leads.errors.requestFailed")));
    }
  };

  const visibleColumns = state.columnOrder.filter((column) => state.visibleColumns.includes(column));

  const onImport = async (file: File) => {
    const rows: Array<Record<string, string>> = [];
    if (file.name.endsWith(".csv")) {
      const text = await file.text();
      const [headerLine, ...rest] = text.split(/\r?\n/).filter(Boolean);
      const headers = headerLine.split(",").map((item) => item.trim());
      rest.forEach((line) => {
        const cells = line.split(",");
        const row: Record<string, string> = {};
        headers.forEach((header, index) => {
          row[header] = cells[index] || "";
        });
        rows.push(row);
      });
    } else {
      const { ensureBrowserBuffer } = await import("../../../../../utils/browserBuffer");
      await ensureBrowserBuffer();
      const ExcelJS = (await import("exceljs")).default;
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const sheet = workbook.worksheets[0];
      const headers: string[] = [];
      sheet.getRow(1).eachCell((cell, col) => {
        headers[col] = String(cell.value || "");
      });
      sheet.eachRow((row, index) => {
        if (index === 1) return;
        const item: Record<string, string> = {};
        headers.forEach((header, col) => {
          if (!header) return;
          item[header] = String(row.getCell(col).value || "");
        });
        rows.push(item);
      });
    }
    const result = await importLeadRows(rows);
    setNotice(t("crm.workspace.imported", { count: result.created }));
    void load();
  };

  const onExportExcel = async () => {
    const rows = await exportLeadsJson(query);
    const { ensureBrowserBuffer } = await import("../../../../../utils/browserBuffer");
    await ensureBrowserBuffer();
    const ExcelJS = (await import("exceljs")).default;
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("leads");
    if (rows[0]) sheet.addRow(Object.keys(rows[0]));
    rows.forEach((row) => sheet.addRow(Object.values(row)));
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "leads.xlsx";
    link.click();
    URL.revokeObjectURL(url);
  };

  function startColumnResize(event: React.PointerEvent<HTMLSpanElement>, column: string) {
    event.preventDefault();
    event.stopPropagation();
    const header = event.currentTarget.parentElement;
    const startWidth = header?.getBoundingClientRect().width || 120;
    const startX = event.clientX;
    const rtl = getTextDirection(i18n.language) === "rtl";
    const move = (pointer: PointerEvent) => {
      const delta = rtl ? startX - pointer.clientX : pointer.clientX - startX;
      const width = Math.max(72, Math.round(startWidth + delta));
      setState((prev) => ({
        ...prev,
        columnWidths: { ...prev.columnWidths, [column]: width },
      }));
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  }

  const moveCard = async (leadId: string, stageKey: string) => {
    await patchLead(leadId, { stageKey });
    void load(true);
    const nextFunnel = await fetchFunnel();
    setFunnel(nextFunnel.funnel || []);
  };

  const activeFilters = [
    state.status !== "all",
    state.stage !== "all",
    state.source !== "all",
    Boolean(state.campaign),
    Boolean(state.formId),
    state.assignedTo !== "all",
    Boolean(state.dateFrom),
    Boolean(state.dateTo),
  ].filter(Boolean).length;

  const pendingDemoTarget = useRef("");
  useEffect(() => {
    const openForTarget = (target: string) => {
      const match = (prefix: string) =>
        leads.find((lead) => String(lead.email || "").toLowerCase().startsWith(prefix));
      if (
        target === "crm-lead-card-sarah" ||
        target === "crm-status-select" ||
        target === "crm-activity-text" ||
        target === "crm-activity-submit"
      ) {
        const sarah = match("sarah.cohen@");
        if (sarah) openLead(sarah._id);
      }
      if (target === "crm-lead-card-daniel" || target === "crm-lead-card-maya") {
        const daniel = match("daniel.cohen@");
        if (daniel) openLead(daniel._id);
      }
    };
    const onStep = (event: Event) => {
      const target = String((event as CustomEvent).detail?.step?.target || "");
      pendingDemoTarget.current = target;
      openForTarget(target);
    };
    if (pendingDemoTarget.current) openForTarget(pendingDemoTarget.current);
    window.addEventListener("guided-demo:step-change", onStep);
    return () => window.removeEventListener("guided-demo:step-change", onStep);
  }, [leads]);

  return (
    <div
      className="crm-leads"
      dir={getTextDirection(i18n.language)}
      data-demo-loading={loading && !leads.length ? "true" : undefined}
    >
      {error && <div className="crm-notice is-error">{error}</div>}
      {notice && <div className="crm-notice is-ok">{notice}</div>}

      {mode === "active" ? (
        <section className="crm-summary" aria-label={t("crm.leads.workspaceTitle")}>
          <article>
            <span>{t("crm.workspace.metrics.leads")}</span>
            <strong>{shown.total}</strong>
          </article>
          <article>
            <span>{t("crm.workspace.metrics.newLeads")}</span>
            <strong>{shown.fresh}</strong>
            {freshDelta ? <small className={`crm-delta is-${freshDelta.dir}`}>{freshDelta.label}</small> : null}
          </article>
          <article>
            <span>{t("crm.workspace.metrics.inProgress")}</span>
            <strong>{shown.progress}</strong>
          </article>
          <article>
            <span>{t("crm.workspace.metrics.closed")}</span>
            <strong>{shown.converted}</strong>
            {convertedDelta ? <small className={`crm-delta is-${convertedDelta.dir}`}>{convertedDelta.label}</small> : null}
          </article>
        </section>
      ) : null}

      <div className="crm-leads-bar">
        <div className="crm-search">
          <Search className="h-4 w-4 text-[#2541F5]" />
          <input
            value={state.q}
            onChange={(event) => updateState({ q: event.target.value })}
            placeholder={t("crm.workspace.searchPlaceholder")}
          />
        </div>
        <button
          type="button"
          className={`crm-tool${state.status === "new" ? " is-on" : ""}`}
          onClick={() => updateState({ status: state.status === "new" ? "all" : "new" })}
        >
          {t("crm.workspace.untreated")}
        </button>
        <button
          type="button"
          className={`crm-tool${showFilters || activeFilters ? " is-on" : ""}`}
          onClick={() => setShowFilters((value) => !value)}
        >
          <Filter className="h-4 w-4" /> {t("crm.common.filter")}
          {activeFilters > 0 && <span className="crm-count">{activeFilters}</span>}
        </button>
        <div className="crm-view-switch" role="group" aria-label={t("crm.clients.toolbar.view")}>
          <button
            type="button"
            className={`crm-tool${state.viewMode === "table" ? " is-on" : ""}`}
            aria-label={t("crm.leads.listView")}
            onClick={() => setState((prev) => ({ ...prev, viewMode: "table" }))}
          >
            <LayoutList className="h-4 w-4" />
          </button>
          <button
            type="button"
            className={`crm-tool${state.viewMode === "compact" ? " is-on" : ""}`}
            aria-label={t("crm.workspace.compactView")}
            onClick={() => setState((prev) => ({ ...prev, viewMode: "compact" }))}
          >
            <Columns3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            className={`crm-tool${state.viewMode === "kanban" ? " is-on" : ""}`}
            aria-label={t("crm.leads.boardView")}
            onClick={() => setState((prev) => ({ ...prev, viewMode: "kanban" }))}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
        </div>
        <button type="button" className={`crm-tool${showColumns ? " is-on" : ""}`} onClick={() => setShowColumns((value) => !value)}>
          {t("crm.workspace.columns")}
        </button>
        <button type="button" className="crm-tool" onClick={() => void load()}>
          <RefreshCw className="h-4 w-4" />
        </button>
        <details className="crm-menu">
          <summary>{t("crm.clients.toolbar.export")}</summary>
          <div className="crm-menu-panel">
            <button
              type="button"
              className="crm-tool"
              onClick={() => void exportLeadsCsv(query).then((blob) => {
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = "leads.csv";
                link.click();
              })}
            >
              <Download className="h-4 w-4" /> CSV
            </button>
            <button type="button" className="crm-tool" onClick={() => void onExportExcel()}>
              <Download className="h-4 w-4" /> Excel
            </button>
            {onConnectAds && (
              <button type="button" className="crm-tool" onClick={onConnectAds}>
                {t("crm.leads.connectAdNetwork")}
              </button>
            )}
          </div>
        </details>
        {mode === "active" ? (
          <button type="button" className="crm-primary" onClick={() => setCreateOpen(true)}>
            <UserPlus className="h-4 w-4" /> {t("crm.leads.newLead")}
          </button>
        ) : null}
        <button type="button" className="crm-tool" onClick={() => fileRef.current?.click()}>
          <Upload className="h-4 w-4" /> {t("crm.leads.importLeads")}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,.xlsx"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void onImport(file);
          }}
        />
      </div>

      {mode === "active" ? (
        <div className="crm-inline-filters">
          <label>
            {t("crm.common.status")}
            <select value={state.status} onChange={(event) => updateState({ status: event.target.value })}>
              <option value="all">{t("crm.common.all")}</option>
              {["new", "contacted", "in_progress", "interested", "quote", "negotiation", "converted", "lost"].map((status) => (
                <option key={status} value={status}>{t(`crm.leads.statuses.${status}`, { defaultValue: status })}</option>
              ))}
            </select>
          </label>
          <label>
            {t("crm.workspace.cols.source")}
            <select value={state.source} onChange={(event) => updateState({ source: event.target.value })}>
              <option value="all">{t("crm.leads.filters.allSources")}</option>
              <option value="meta">{t("crm.leads.filters.metaOnly")}</option>
              <option value="google">{t("crm.leads.filters.googleOnly")}</option>
              <option value="website">{t("crm.leads.filters.websiteOnly")}</option>
              <option value="other">{t("crm.leads.filters.otherSources")}</option>
            </select>
          </label>
          <label>
            {t("crm.workspace.cols.assignedToName")}
            <select value={state.assignedTo} onChange={(event) => updateState({ assignedTo: event.target.value })}>
              <option value="all">{t("crm.common.all")}</option>
              <option value="unassigned">{t("crm.leads.unassignedAgent")}</option>
              {agents.map((agent) => (
                <option key={agent._id} value={agent._id}>{agent.name}</option>
              ))}
            </select>
          </label>
        </div>
      ) : null}

      {createOpen && mode === "active" ? (
        <form
          className="crm-filter-panel"
          onSubmit={(event) => {
            event.preventDefault();
            void saveManualLead(false);
          }}
        >
          <input
            className="field"
            required
            minLength={2}
            value={draft.name}
            placeholder={t("crm.leads.manualName")}
            onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
          />
          <input
            className="field"
            value={draft.company}
            placeholder={t("crm.leads.manualCompany")}
            onChange={(event) => setDraft((prev) => ({ ...prev, company: event.target.value }))}
          />
          <input
            className="field"
            value={draft.phone}
            placeholder={t("crm.leads.manualPhone")}
            onChange={(event) => setDraft((prev) => ({ ...prev, phone: event.target.value }))}
          />
          <input
            className="field"
            type="email"
            value={draft.email}
            placeholder={t("crm.leads.manualEmail")}
            onChange={(event) => setDraft((prev) => ({ ...prev, email: event.target.value }))}
          />
          <input
            className="field"
            value={draft.message}
            placeholder={t("crm.leads.manualNote")}
            onChange={(event) => setDraft((prev) => ({ ...prev, message: event.target.value }))}
          />
          {duplicateLead ? (
            <p className="text-sm text-[#111932]">
              {t("crm.leads.manualDuplicate")}
              <button type="button" className="crm-tool" onClick={() => void saveManualLead(true)}>
                {t("crm.leads.manualSaveAnyway")}
              </button>
            </p>
          ) : null}
          <button type="submit" className="crm-primary" disabled={savingLead}>
            {t("crm.leads.manualSave")}
          </button>
          <button type="button" className="crm-tool" onClick={() => setCreateOpen(false)}>
            {t("common.cancel", { defaultValue: "Cancel" })}
          </button>
        </form>
      ) : null}

      {showFilters && (
        <div className="crm-filter-panel">
          <select className="field" value={state.stage} onChange={(event) => updateState({ stage: event.target.value })}>
            <option value="all">{t("crm.workspace.allStages")}</option>
            {stages.map((stage) => (
              <option key={stage.key} value={stage.key}>{stage.label}</option>
            ))}
          </select>
          <input className="field" placeholder={t("crm.leads.drawer.campaign")} value={state.campaign} onChange={(event) => updateState({ campaign: event.target.value })} />
          <input className="field" placeholder={t("crm.leads.drawer.form")} value={state.formId} onChange={(event) => updateState({ formId: event.target.value })} />
          <input className="field" type="date" value={state.dateFrom} onChange={(event) => updateState({ dateFrom: event.target.value })} />
          <input className="field" type="date" value={state.dateTo} onChange={(event) => updateState({ dateTo: event.target.value })} />
          <button type="button" className="crm-tool" onClick={() => setState({ ...EMPTY_LEAD_LIST_STATE })}>
            {t("crm.workspace.clearFilters")}
          </button>
        </div>
      )}

      {showColumns && (
        <div className="crm-columns">
          {DEFAULT_COLUMNS.map((column) => (
            <label key={column} className="text-xs font-bold">
              <input
                type="checkbox"
                checked={state.visibleColumns.includes(column)}
                onChange={(event) => {
                  setState((prev) => ({
                    ...prev,
                    visibleColumns: event.target.checked
                      ? [...prev.visibleColumns, column]
                      : prev.visibleColumns.filter((item) => item !== column),
                  }));
                }}
              />{" "}
              {t(`crm.workspace.cols.${column}`, { defaultValue: column })}
            </label>
          ))}
        </div>
      )}

      <div className="crm-views">
        <input
          className="field max-w-[180px]"
          placeholder={t("crm.workspace.saveView")}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              const name = event.currentTarget.value.trim();
              if (!name) return;
              void createView(name, state, false).then((view) => setViews((prev) => [view, ...prev]));
              event.currentTarget.value = "";
            }
          }}
        />
        {views.map((view) => (
          <button
            key={view._id}
            type="button"
            className="crm-tool"
            onClick={() => setState({ ...EMPTY_LEAD_LIST_STATE, ...(view.state as LeadListState) })}
            onDoubleClick={() => void deleteView(view._id).then(() => setViews((prev) => prev.filter((item) => item._id !== view._id)))}
          >
            {view.name}
          </button>
        ))}
        <button
          type="button"
          className="crm-tool"
          onClick={() =>
            void fetchDuplicates().then((data) => {
              setDuplicates(data.groups || []);
              setShowDuplicates(true);
            })
          }
        >
          {t("crm.workspace.duplicates")}
        </button>
      </div>

      {selected.length > 0 && (
        <div className="crm-bulk">
          <span>{t("crm.workspace.selected", { count: selected.length })}</span>
          <select className="field" value={bulkStatus} onChange={(event) => setBulkStatus(event.target.value)}>
            {["new", "contacted", "in_progress", "interested", "quote", "negotiation", "converted", "lost"].map((status) => (
              <option key={status} value={status}>{t(`crm.leads.statuses.${status}`, { defaultValue: status })}</option>
            ))}
          </select>
          <button type="button" className="crm-tool" onClick={() => void confirmBulk("status", { status: bulkStatus })}>
            {t("crm.workspace.applyStatus")}
          </button>
          <select className="field" value={bulkAgent} onChange={(event) => setBulkAgent(event.target.value)}>
            <option value="">{t("crm.leads.unassignedAgent")}</option>
            {agents.map((agent) => (
              <option key={agent._id} value={agent._id}>{agent.name}</option>
            ))}
          </select>
          <button
            type="button"
            className="crm-tool"
            onClick={() =>
              void confirmBulk("assign", {
                assignedToUserId: bulkAgent,
                assignedToName: agents.find((agent) => agent._id === bulkAgent)?.name || "",
              })
            }
          >
            {t("crm.workspace.applyAgent")}
          </button>
          <button type="button" className="crm-tool" onClick={() => void confirmBulk("archive")}>
            <Archive className="h-4 w-4" /> {t("crm.workspace.archive")}
          </button>
          <button type="button" className="crm-tool text-rose-700" onClick={() => void confirmBulk("delete")}>
            <Trash2 className="h-4 w-4" /> {t("crm.common.delete")}
          </button>
        </div>
      )}

      {state.viewMode === "kanban" ? (
        <div className="grid gap-3 overflow-x-auto md:grid-cols-4 xl:grid-cols-8">
          {(funnel.length ? funnel : stages.map((stage) => ({ ...stage, count: 0, amount: 0 }))).map((column) => (
            <section key={column.key} className="min-w-[180px] bg-white p-2 shadow-[0_14px_36px_rgba(50,16,100,0.08)]">
              <header className="mb-2 text-xs font-black">
                {column.label} · {column.count}
                {column.amount ? ` · ${column.amount}` : ""}
              </header>
              <div
                className="min-h-[120px] space-y-2"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  const leadId = event.dataTransfer.getData("text/lead-id");
                  if (leadId) void moveCard(leadId, column.key);
                }}
              >
                {leads
                  .filter((lead) => (lead.stageKey || lead.status) === column.key)
                  .map((lead) => (
                    <article
                      key={lead._id}
                      draggable
                      onDragStart={(event) => event.dataTransfer.setData("text/lead-id", lead._id)}
                      onClick={() => openLead(lead._id)}
                      data-demo-target={leadDemoTarget(lead)}
                      className="crm-kanban-card cursor-pointer text-xs font-bold"
                    >
                      <p className="line-clamp-1">{lead.fullName || lead.name}</p>
                      <p className="text-slate-400" dir="ltr">{lead.phone}</p>
                      {lead.openDealAmount ? (
                        <p className="mt-1 text-[11px] font-black text-[#2541F5]">
                          {formatDeal(lead.openDealAmount, lead.openDealCurrency, locale)}
                        </p>
                      ) : null}
                      <p className="mt-1 text-[10px] font-semibold text-slate-400">
                        {lead.assignedToName || t("crm.leads.unassignedAgent")} · {leadSourceLabel(lead, t) || "—"}
                      </p>
                      <p className={`crm-automation is-${automationRunLabel(lead.automationRun, t).state}`}>
                        {automationRunLabel(lead.automationRun, t).text}
                      </p>
                      {lead.phone && businessId ? (
                        <p className="mt-1 flex gap-2">
                          {canWhatsApp ? (
                          <Link
                            to={crmWhatsAppPath(businessId, { phone: lead.phone, leadId: lead._id })}
                            className="text-[10px] font-black text-[#2541F5]"
                            onClick={(event) => event.stopPropagation()}
                          >
                            {t("crm.common.whatsapp")}
                          </Link>
                          ) : null}
                          <a
                            href={externalWhatsAppHref(lead.phone)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] font-semibold text-slate-400"
                            onClick={(event) => event.stopPropagation()}
                          >
                            {t("crm.whatsapp.openExternal")}
                          </a>
                        </p>
                      ) : null}
                    </article>
                  ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div
          ref={tableRef}
          className="crm-leads-table"
          onScroll={(event) => {
            const node = event.currentTarget;
            if (
              hasMore &&
              !loading &&
              !loadingMoreRef.current &&
              node.scrollTop + node.clientHeight >= node.scrollHeight - 80
            ) {
              loadingMoreRef.current = true;
              setState((prev) => ({ ...prev, page: prev.page + 1, scrollTop: node.scrollTop }));
            }
          }}
        >
          <table className={`w-full text-right ${state.viewMode === "compact" ? "text-[11px]" : "text-xs"}`}>
            <thead className="sticky top-0 bg-slate-50">
              <tr>
                <th className="p-2">
                  <input
                    type="checkbox"
                    checked={selected.length > 0 && selected.length === leads.length}
                    onChange={(event) => setSelected(event.target.checked ? leads.map((lead) => lead._id) : [])}
                  />
                </th>
                {visibleColumns.map((column) => (
                  <th
                    key={column}
                    className="cursor-pointer p-2 font-black"
                    style={{ width: state.columnWidths[column] }}
                    onClick={() => toggleSort(column)}
                  >
                    {t(`crm.workspace.cols.${column}`, { defaultValue: column })}
                    {state.sort === column ? (state.dir === "asc" ? " ↑" : " ↓") : ""}
                    <span
                      role="separator"
                      aria-orientation="vertical"
                      aria-label={t("crm.workspace.resizeColumn")}
                      className="crm-col-resize"
                      onClick={(event) => event.stopPropagation()}
                      onPointerDown={(event) => startColumnResize(event, column)}
                    />
                  </th>
                ))}
                <th className="p-2 font-black">{t("crm.common.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {loading && !leads.length ? (
                <tr>
                  <td className="p-4 font-bold text-slate-500" colSpan={visibleColumns.length + 2}>
                    <div className="h-8 animate-pulse rounded bg-slate-100" />
                  </td>
                </tr>
              ) : leads.length ? (
                leads.map((lead) => (
                  <tr key={lead._id} data-demo-target={leadDemoTarget(lead)} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="p-2">
                      <input type="checkbox" checked={selected.includes(lead._id)} onChange={() => toggleSelect(lead._id)} />
                    </td>
                    {visibleColumns.map((column) => (
                      <td
                        key={column}
                        className="cursor-pointer p-2 font-semibold"
                        onClick={() => openLead(lead._id)}
                      >
                        {renderCell(lead, column, locale, t)}
                      </td>
                    ))}
                    <td className="p-2">
                      <div className="crm-row-actions">
                        {lead.phone ? (
                          <a href={`tel:${lead.phone}`} aria-label={t("crm.common.call")} onClick={(event) => event.stopPropagation()}>
                            <Phone className="h-3.5 w-3.5" />
                          </a>
                        ) : null}
                        {lead.phone && businessId && canWhatsApp ? (
                          <Link
                            to={crmWhatsAppPath(businessId, { phone: lead.phone, leadId: lead._id })}
                            aria-label={t("crm.common.whatsapp")}
                            onClick={(event) => event.stopPropagation()}
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </Link>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="p-6 font-bold text-slate-500" colSpan={visibleColumns.length + 2}>
                    {t("crm.leads.emptyTitle")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="crm-pager">
        <span>{t("crm.workspace.showing", { count: leads.length, total })}</span>
        <div className="flex gap-2">
          <button type="button" className="crm-tool" disabled={state.page <= 1} onClick={() => setState((prev) => ({ ...prev, page: prev.page - 1 }))}>
            {t("crm.common.back")}
          </button>
          <span>{state.page}</span>
          <button type="button" className="crm-tool" disabled={!hasMore} onClick={() => setState((prev) => ({ ...prev, page: prev.page + 1 }))}>
            {t("crm.workspace.next")}
          </button>
        </div>
      </div>

      {openLeadId && (
        <CRMLeadCard
          key={openLeadId}
          leadId={openLeadId}
          businessId={businessId}
          agents={agents}
          onClose={closeLead}
          onChanged={() => void load(true)}
        />
      )}

      {showDuplicates && (
        <div className="crm-dossier fixed inset-0 z-40 p-4">
          <div className="crm-dossier-panel mx-auto max-h-full max-w-3xl overflow-auto p-4">
            <div className="mb-3 flex justify-between">
              <h3 className="text-lg font-black">{t("crm.workspace.duplicates")}</h3>
              <button type="button" onClick={() => setShowDuplicates(false)}>{t("crm.common.close")}</button>
            </div>
            {duplicates.map((group, index) => (
              <div key={index} className="mb-3 rounded-xl border p-3 text-sm">
                <p className="font-black">{group.matchType}: {group.key}</p>
                <div className="mt-2 space-y-1">
                  {(group.leads || []).map((lead: WorkspaceLead) => (
                    <p key={lead._id}>{lead.fullName || lead.name} · {lead.phone} · {lead.email}</p>
                  ))}
                </div>
                {(group.leadIds || []).length >= 2 && (
                  <button
                    type="button"
                    className="crm-tool mt-2"
                    onClick={() => {
                      if (!window.confirm(t("crm.workspace.confirmMerge"))) return;
                      void mergeLeads(group.leadIds[0], group.leadIds[1]).then(() => {
                        setNotice(t("crm.workspace.merged"));
                        void load();
                      });
                    }}
                  >
                    {t("crm.workspace.merge")}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

function leadDemoTarget(lead: WorkspaceLead) {
  const email = String(lead.email || "").toLowerCase();
  if (email.startsWith("sarah.cohen@")) return "crm-lead-card-sarah";
  if (email.startsWith("daniel.cohen@")) return "crm-lead-card-daniel";
  return undefined;
}

function formatDeal(amount: number, currency = "ILS", locale = "he") {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

function renderCell(lead: WorkspaceLead, column: string, locale: string, t: (key: string, opts?: any) => string) {
  switch (column) {
    case "name":
      return <span className="crm-lead-name">{lead.fullName || lead.name || ""}</span>;
    case "company":
      return lead.company || "";
    case "phone":
      return lead.phone ? <span dir="ltr">{lead.phone}</span> : "";
    case "email":
      return lead.email ? <span dir="ltr">{lead.email}</span> : "";
    case "status":
      return (
        <span className={`crm-status is-${lead.status || "new"}`}>
          {t(`crm.leads.statuses.${lead.status || "new"}`, { defaultValue: lead.status })}
        </span>
      );
    case "automation": {
      const automation = automationRunLabel(lead.automationRun, t);
      return <span className={`crm-automation is-${automation.state}`}>{automation.text}</span>;
    }
    case "dealValue":
      return lead.openDealAmount
        ? formatDeal(lead.openDealAmount, lead.openDealCurrency, locale)
        : "";
    case "source":
      return leadSourceLabel(lead, t) ? <span className="crm-source">{leadSourceLabel(lead, t)}</span> : "";
    case "campaign":
      return lead.campaignName || lead.campaignId || "";
    case "form":
      return lead.formName || lead.formId || "";
    case "assignedToName":
      return lead.assignedToName || t("crm.leads.unassignedAgent");
    case "createdAt":
      return lead.createdAt ? <span className="crm-date">{new Date(lead.createdAt).toLocaleString(locale)}</span> : "";
    case "updatedAt":
      return lead.updatedAt ? <span className="crm-date">{new Date(lead.updatedAt).toLocaleString(locale)}</span> : "";
    default:
      return "";
  }
}
