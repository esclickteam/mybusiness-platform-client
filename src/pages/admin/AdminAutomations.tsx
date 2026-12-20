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

type KnowledgeEntry = {
  key: string;
  topic?: string;
  planKey?: string;
  phrases: string[];
  answer: string;
  enabled?: boolean;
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
  const [testScenario, setTestScenario] = useState("buttons");
  const [testRunning, setTestRunning] = useState(false);
  const [testMessage, setTestMessage] = useState("");
  const [knowledge, setKnowledge] = useState<KnowledgeEntry[]>([]);
  const [knowledgeMessage, setKnowledgeMessage] = useState("");
  const [savingKnowledge, setSavingKnowledge] = useState(false);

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

  const runSalesTest = async (scenario: string) => {
    const confirmed = window.confirm(
      "להריץ את מסלול הבדיקה על 0526850711 בגרסה שכבר פורסמה? לא תפורסם גרסה חדשה, היסטוריית ההרצות תישמר, ולידים אחרים לא יאופסו."
    );
    if (!confirmed) return;
    setTestRunning(true);
    setTestMessage("");
    setPublishError("");
    try {
      const response = await API.post("/admin/platform-automations/bizuply-meta-sales-test-run", {
        scenario,
        reset: true,
      });
      const data = response.data || {};
      if (!data.ok) {
        setPublishError("הרצת הבדיקה לא התחילה.");
      } else {
        setTestMessage(
          `הרצת בדיקה התחילה על גרסה ${data.versionNumber ?? ""} עבור 0526850711. מסלול: ${scenario}. הרצות בדיקה קודמות שבוטלו: ${(data.cancelled || []).length}. טיימרים שבוטלו: ${data.timersRemoved || 0}. לא פורסמה גרסה חדשה.`
        );
      }
      await loadSalesStatus();
    } catch (error: unknown) {
      const data = (error as { response?: { data?: { error?: string; code?: string } } })?.response?.data;
      setPublishError(data?.error || data?.code || "הרצת הבדיקה לא התחילה.");
    } finally {
      setTestRunning(false);
    }
  };

  const stopSalesTest = async () => {
    const confirmed = window.confirm(
      "לבטל את הרצות הבדיקה הפעילות ואת הטיימרים של 0526850711? היסטוריית ההרצות תישמר, וגרסת המכירה תישאר פעילה."
    );
    if (!confirmed) return;
    setTestRunning(true);
    setTestMessage("");
    setPublishError("");
    try {
      const response = await API.post("/admin/platform-automations/bizuply-meta-sales-test-stop");
      const data = response.data || {};
      if (!data.ok) {
        setPublishError("ניקוי הרצת הבדיקה לא הושלם.");
      } else {
        setTestMessage(
          `הרצות הבדיקה הפעילות של 0526850711 בוטלו: ${(data.cancelled || []).length}. טיימרים שבוטלו: ${data.timersRemoved || 0}. גרסה ${data.versionNumber ?? ""} נשארה פעילה.`
        );
      }
      await loadSalesStatus();
    } catch (error: unknown) {
      const data = (error as { response?: { data?: { error?: string; code?: string } } })?.response?.data;
      setPublishError(data?.error || data?.code || "ניקוי הרצת הבדיקה לא הושלם.");
    } finally {
      setTestRunning(false);
    }
  };

  const loadKnowledge = useCallback(async () => {
    const response = await API.get("/admin/platform-automations/bizuply-sales-knowledge");
    const entries = (response.data?.entries || []) as KnowledgeEntry[];
    setKnowledge(entries);
  }, []);

  useEffect(() => {
    if (!businessId) return;
    void loadKnowledge().catch(() => {
      setKnowledgeMessage("לא ניתן לטעון את מאגר הידע");
    });
  }, [businessId, loadKnowledge]);

  const saveKnowledge = async () => {
    setSavingKnowledge(true);
    setKnowledgeMessage("");
    try {
      const response = await API.put("/admin/platform-automations/bizuply-sales-knowledge", {
        entries: knowledge,
      });
      setKnowledge((response.data?.entries || knowledge) as KnowledgeEntry[]);
      setKnowledgeMessage("מאגר הידע נשמר. התשובות נכנסות לשיחה הבאה בלי פרסום גרסה.");
    } catch {
      setKnowledgeMessage("שמירת מאגר הידע לא הושלמה.");
    } finally {
      setSavingKnowledge(false);
    }
  };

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
      <div className="mb-4 flex flex-wrap items-center gap-3" dir="rtl">
        <label className="text-sm font-semibold text-slate-700" htmlFor="sales-test-scenario">
          בדיקה ל-0526850711
        </label>
        <select
          id="sales-test-scenario"
          className="rounded-full border border-slate-300 bg-white px-3 py-2 text-sm"
          value={testScenario}
          onChange={(event) => setTestScenario(event.target.value)}
          disabled={testRunning}
        >
          <option value="buttons">כפתורים</option>
          <option value="question">שאלה חופשית</option>
          <option value="plans">התאמת חבילה</option>
          <option value="demo">הדגמה</option>
          <option value="purchase">רכישה</option>
          <option value="human">העברה לנציג</option>
        </select>
        <button
          type="button"
          className="rounded-full border border-[#075E54] px-4 py-2 text-sm font-bold text-[#075E54] disabled:opacity-60"
          disabled={testRunning || !businessId}
          onClick={() => void runSalesTest(testScenario)}
        >
          {testRunning ? "מריץ…" : "הרצת מסלול הבדיקה"}
        </button>
        <button
          type="button"
          className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-60"
          disabled={testRunning || !businessId}
          onClick={() => void stopSalesTest()}
        >
          סיום וניקוי בדיקה
        </button>
      </div>
      <details className="mb-4 rounded-xl border border-slate-200 bg-white px-4 py-3" dir="rtl">
        <summary className="cursor-pointer text-sm font-bold text-slate-800">מאגר הידע למכירה</summary>
        <p className="mt-2 text-xs text-slate-500">
          המחיר בתוך התשובה נלקח מהקטלוג באמצעות {"{{price}}"}. אפשר לערוך ניסוח, להוסיף מילות מפתח, או להוסיף שאלה חדשה.
        </p>
        <div className="mt-3 space-y-3">
          {knowledge.map((entry, index) => (
            <div key={`${entry.key}-${index}`} className="rounded-lg border border-slate-100 p-3">
              <p className="text-xs font-bold text-slate-500">{entry.key}</p>
              <input
                className="mt-2 w-full rounded border border-slate-200 px-2 py-1 text-sm"
                value={entry.phrases.join(", ")}
                onChange={(event) => {
                  const phrases = event.target.value.split(",").map((item) => item.trim()).filter(Boolean);
                  setKnowledge((rows) => rows.map((row, rowIndex) => (rowIndex === index ? { ...row, phrases } : row)));
                }}
              />
              <textarea
                className="mt-2 w-full rounded border border-slate-200 px-2 py-1 text-sm"
                rows={3}
                value={entry.answer}
                onChange={(event) => {
                  const answer = event.target.value;
                  setKnowledge((rows) => rows.map((row, rowIndex) => (rowIndex === index ? { ...row, answer } : row)));
                }}
              />
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold"
            onClick={() =>
              setKnowledge((rows) => [
                ...rows,
                { key: `custom_${rows.length + 1}`, topic: "custom", phrases: ["שאלה חדשה"], answer: "תשובה", enabled: true },
              ])
            }
          >
            הוספת שאלה
          </button>
          <button
            type="button"
            className="rounded-full bg-[#075E54] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
            disabled={savingKnowledge || !businessId}
            onClick={() => void saveKnowledge()}
          >
            {savingKnowledge ? "שומר…" : "שמירת מאגר הידע"}
          </button>
        </div>
        {knowledgeMessage ? <p className="mt-2 text-sm font-semibold text-slate-700">{knowledgeMessage}</p> : null}
      </details>
      {testMessage ? (
        <p className="mb-4 rounded-xl bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-950" dir="rtl">
          {testMessage}
        </p>
      ) : null}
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
