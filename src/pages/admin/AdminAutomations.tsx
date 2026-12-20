import React, { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { useTranslation } from "react-i18next";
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
  const [publishing, setPublishing] = useState(false);
  const [publishReport, setPublishReport] = useState("");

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

  const publishSales = async () => {
    const confirmed = window.confirm(
      "לפרסם גרסה חדשה של אוטומציית המכירה הקיימת? לא תיווצר אוטומציה נוספת ולא תישלח הודעה."
    );
    if (!confirmed) return;
    setPublishing(true);
    setPublishReport("");
    try {
      const response = await API.post("/admin/platform-automations/bizuply-meta-sales-publish");
      setPublishReport(JSON.stringify(response.data || {}, null, 2));
    } catch (publishError: unknown) {
      const data = (publishError as { response?: { data?: unknown } })?.response?.data;
      setPublishReport(typeof data === "string" ? data : JSON.stringify(data || { ok: false }, null, 2));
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
      {publishReport ? (
        <pre className="mb-4 max-h-64 overflow-auto rounded-xl bg-slate-950 p-3 text-xs text-slate-100" dir="ltr">
          {publishReport}
        </pre>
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
