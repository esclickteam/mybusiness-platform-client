import React, { useCallback, useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import API from "../../api";
import AutomationsLayout from "../business/dashboardPages/automations/AutomationsLayout";
import AutomationsHomePage from "../business/dashboardPages/automations/AutomationsHomePage";
import AutomationsTemplatesPage from "../business/dashboardPages/automations/AutomationsTemplatesPage";
import AutomationsRunsPage from "../business/dashboardPages/automations/AutomationsRunsPage";
import AutomationsAiResultsPage from "../business/dashboardPages/automations/AutomationsAiResultsPage";
import AutomationsConnectionsPage from "../business/dashboardPages/automations/AutomationsConnectionsPage";
import AutomationsEditorPage from "../business/dashboardPages/automations/AutomationsEditorPage";
import { ADMIN_AUTOMATIONS_BASE } from "../business/dashboardPages/automations/automationHostPaths";

type PlatformContext = {
  businessId?: string;
};

type SalesRun = {
  executionId?: string;
  status?: string;
  current?: string;
};

type SalesStatus = {
  ok?: boolean;
  active?: boolean;
  versionNumber?: number | null;
  publishedAt?: string | null;
  description?: string;
  phoneLock?: boolean;
  newLeadsFollowPublishedVersion?: boolean;
  descriptionRepaired?: boolean;
  phoneLockRemoved?: boolean;
  moved?: SalesRun[];
  kept?: SalesRun[];
  runsOnPublishedVersion?: SalesRun[];
  runsOnEarlierVersions?: SalesRun[];
  messagesSent?: number;
};

function formatIsrael(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("he-IL", {
    timeZone: "Asia/Jerusalem",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function publishMessage(data: SalesStatus) {
  const when = formatIsrael(data.publishedAt);
  const moved = data.moved?.length || 0;
  const kept = data.kept?.length || 0;
  return `אוטומציית המכירה פורסמה. גרסה ${data.versionNumber ?? ""}. מועד הפרסום: ${when || "עכשיו"}. הרצות שעברו לגרסה החדשה: ${moved}. הרצות שנשארו על הגרסה הקודמת: ${kept}.`;
}

const COPY = {
  he: {
    loadError: "טעינת אוטומציות הפלטפורמה נכשלה",
    loading: "טוען את מערכת האוטומציות…",
  },
  en: {
    loadError: "Could not load platform automations",
    loading: "Loading the automation system…",
  },
} as const;

export default function AdminAutomations() {
  const { i18n } = useTranslation();
  const english = String(i18n.resolvedLanguage || i18n.language || "").startsWith(
    "en"
  );
  const copy = english ? COPY.en : COPY.he;
  const [context, setContext] = useState<PlatformContext | null>(null);
  const [error, setError] = useState("");
  const queryClient = useQueryClient();
  const [publishing, setPublishing] = useState(false);
  const [publishMessageText, setPublishMessageText] = useState("");
  const [publishError, setPublishError] = useState("");
  const [salesStatus, setSalesStatus] = useState<SalesStatus | null>(null);

  useEffect(() => {
    let cancelled = false;
    API.get("/admin/platform-automations/context")
      .then((response: { data?: PlatformContext }) => {
        if (!cancelled) setContext(response.data || null);
      })
      .catch(() => {
        if (!cancelled) setError(copy.loadError);
      });
    return () => {
      cancelled = true;
    };
  }, [copy.loadError]);

  const businessId = String(context?.businessId || "");

  const refreshAutomations = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["automations", "workflows"] });
    void queryClient.invalidateQueries({ queryKey: ["automations", "stats"] });
    void queryClient.invalidateQueries({ queryKey: ["automations", "executions"] });
  }, [queryClient]);

  const loadSalesStatus = useCallback(async () => {
    const response = await API.get("/admin/platform-automations/bizuply-meta-sales-status");
    setSalesStatus(response.data || null);
    refreshAutomations();
  }, [refreshAutomations]);

  useEffect(() => {
    if (!businessId) return;
    void loadSalesStatus().catch(() => {
      setPublishError("לא ניתן לקרוא את מצב אוטומציית המכירה");
    });
  }, [businessId, loadSalesStatus]);

  const publishSales = async () => {
    const confirmed = window.confirm(
      "לפרסם גרסה חדשה של אוטומציית המכירה הקיימת? לא תיווצר אוטומציה נוספת ולא תישלח הודעה."
    );
    if (!confirmed) return;
    setPublishing(true);
    setPublishMessageText("");
    setPublishError("");
    try {
      const response = await API.post("/admin/platform-automations/bizuply-meta-sales-publish");
      const data = (response.data || {}) as SalesStatus;
      if (!data.ok) {
        setPublishError("הפרסום לא הושלם.");
      } else {
        setPublishMessageText(publishMessage(data));
      }
      await loadSalesStatus();
    } catch (error: unknown) {
      const data = (error as { response?: { data?: { error?: string } } })?.response?.data;
      setPublishError(data?.error || "הפרסום לא הושלם.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="admin-platform-automations">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="rounded-full bg-[#075E54] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
          disabled={publishing || !businessId}
          onClick={() => void publishSales()}
        >
          {publishing ? "מפרסם…" : "פרסום גרסת המכירה"}
        </button>
        <span className="text-xs font-semibold text-slate-500">
          מעדכן את האוטומציה הקיימת בלבד. הרצה שהשלב שלה לא קיים בגרסה החדשה נשארת על הגרסה הקודמת.
        </span>
      </div>
      {publishMessageText ? (
        <p className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-950" dir="rtl">
          {publishMessageText}
        </p>
      ) : null}
      {publishError ? (
        <p className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900" dir="rtl">
          {publishError}
        </p>
      ) : null}
      {salesStatus?.ok ? (
        <div className="mb-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800" dir="rtl">
          <p className="font-bold">
            {salesStatus.active
              ? `גרסה ${salesStatus.versionNumber} פעילה`
              : "אין גרסה פעילה"}
            {salesStatus.publishedAt ? ` · ${formatIsrael(salesStatus.publishedAt)}` : ""}
          </p>
          <p className="mt-1">{salesStatus.description}</p>
          <p className="mt-1">
            {salesStatus.phoneLock
              ? "יש הגבלת מספרים בטריגר."
              : "אין הגבלת מספרים. ליד Meta חדש עם הסכמה לוואטסאפ נכנס לגרסה הפעילה, לפי הרשאות השליחה."}
          </p>
          <p className="mt-1">
            הרצות פעילות על הגרסה הנוכחית: {salesStatus.runsOnPublishedVersion?.length || 0}.
            הרצות פעילות על גרסה קודמת: {salesStatus.runsOnEarlierVersions?.length || 0}.
          </p>
          {salesStatus.runsOnPublishedVersion?.length ? (
            <ul className="mt-2 list-disc pr-5">
              {salesStatus.runsOnPublishedVersion.map((run) => (
                <li key={run.executionId}>
                  {run.executionId} · {run.current || run.status}
                </li>
              ))}
            </ul>
          ) : null}
          {salesStatus.runsOnEarlierVersions?.length ? (
            <ul className="mt-2 list-disc pr-5 text-slate-600">
              {salesStatus.runsOnEarlierVersions.map((run) => (
                <li key={run.executionId}>
                  נשארה על גרסה קודמת: {run.executionId} · {run.current || run.status}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      {error ? <p className="ax-empty">{error}</p> : null}
      {!error && !businessId ? <p className="ax-empty">{copy.loading}</p> : null}
      {businessId ? (
        <Routes>
          <Route
            element={
              <AutomationsLayout
                hostBusinessId={businessId}
                hostBasePath={ADMIN_AUTOMATIONS_BASE}
              />
            }
          >
            <Route index element={<AutomationsHomePage />} />
            <Route path="templates" element={<AutomationsTemplatesPage />} />
            <Route path="runs" element={<AutomationsRunsPage />} />
            <Route path="ai-results" element={<AutomationsAiResultsPage />} />
            <Route path="connections" element={<AutomationsConnectionsPage />} />
            <Route path=":workflowId" element={<AutomationsEditorPage />} />
          </Route>
        </Routes>
      ) : null}
    </div>
  );
}
