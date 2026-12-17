import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type { AutomationStats } from "@/api/automationWorkflowApi";
import {
  fetchReports,
  fetchWorkspaceActivity,
  fetchWorkspaceTasks,
  type CrmActivityItem,
} from "@/pages/business/dashboardPages/crmpages/workspace/crmWorkspaceApi";
import { getApiErrorMessage } from "@/utils/apiErrorMessage";

import {
  buildDashboardActivity,
  isOpenWorkspaceTask,
  sortOpenTasks,
  type DashboardFeedItem,
} from "./dashboardActivity";
import {
  dashboardWidgetStorageKey,
  readDashboardWidgets,
  serializeDashboardWidgets,
  type DashboardWidgetId,
  type DashboardWidgetPrefs,
} from "./dashboardWidgets";
import { formatNumber } from "./dashboardOverviewUtils";

type SourceKey = "meta" | "google" | "website" | "other";

type TaskRow = {
  id?: string;
  title?: string;
  dueAt?: string;
  status?: string;
  source?: string;
  leadId?: string;
  done?: boolean;
};

type ConnectionRow = {
  id: string;
  label: string;
  state: "connected" | "disconnected";
  detail?: string;
  href: string;
};

const SOURCE_KEYS: SourceKey[] = ["meta", "google", "website", "other"];

function readStoredWidgets(businessId?: string) {
  if (!businessId || typeof window === "undefined") return readDashboardWidgets(null);
  return readDashboardWidgets(window.localStorage.getItem(dashboardWidgetStorageKey(businessId)));
}

export default function DashboardOps({
  businessId,
  basePath,
  startDate,
  endDate,
  showLeads,
  showWhatsapp,
  showAutomations,
  connections,
  whatsappLogs,
  automationStats,
  onOpen,
}: {
  businessId?: string;
  basePath: string;
  startDate: string;
  endDate: string;
  showLeads: boolean;
  showWhatsapp: boolean;
  showAutomations: boolean;
  connections: ConnectionRow[];
  whatsappLogs: Array<{
    _id?: string;
    recipientName?: string;
    recipientPhone?: string;
    direction?: string;
    status?: string;
    body?: string;
    createdAt?: string;
    sentAt?: string | null;
  }>;
  automationStats: AutomationStats | null;
  onOpen: (href: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const [widgets, setWidgets] = useState<DashboardWidgetPrefs>(() => readStoredWidgets(businessId));
  const [clock, setClock] = useState(0);
  const [sources, setSources] = useState<Record<SourceKey, number> | null>(null);
  const [previousSources, setPreviousSources] = useState<Record<SourceKey, number> | null>(null);
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [activity, setActivity] = useState<CrmActivityItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!showLeads) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    Promise.all([
      fetchReports(startDate, endDate),
      fetchWorkspaceTasks(),
      fetchWorkspaceActivity(30),
    ])
      .then(([reports, taskRows, events]) => {
        if (cancelled) return;
        const metrics = (reports as { metrics?: { bySource?: Record<SourceKey, number>; previousBySource?: Record<SourceKey, number> } })
          .metrics;
        setSources(metrics?.bySource || { meta: 0, google: 0, website: 0, other: 0 });
        setPreviousSources(
          metrics?.previousBySource || { meta: 0, google: 0, website: 0, other: 0 }
        );
        setTasks((taskRows || []) as TaskRow[]);
        setActivity(events || []);
        setClock(Date.now());
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err, t("overview.cmdLoadFailed")));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [endDate, showLeads, startDate, t]);

  const toggle = (id: DashboardWidgetId) => {
    setWidgets((current) => {
      const next = { ...current, [id]: !current[id] };
      if (businessId && typeof window !== "undefined") {
        window.localStorage.setItem(
          dashboardWidgetStorageKey(businessId),
          serializeDashboardWidgets(next)
        );
      }
      return next;
    });
  };

  const openTasks = useMemo(() => {
    const now = clock || Number.MAX_SAFE_INTEGER;
    return sortOpenTasks(
      (showLeads ? tasks : []).filter((task) => isOpenWorkspaceTask(task)),
      now
    )
      .slice(0, 6)
      .map((task) => {
        const due = Date.parse(String(task.dueAt || ""));
        return {
          ...task,
          overdue: clock > 0 && Number.isFinite(due) && due < clock,
        };
      });
  }, [clock, showLeads, tasks]);
  const feed: DashboardFeedItem[] = useMemo(
    () =>
      buildDashboardActivity({
        crm: activity,
        whatsapp: whatsappLogs,
        automations: automationStats?.recentRuns || [],
        basePath,
      }),
    [activity, automationStats?.recentRuns, basePath, whatsappLogs]
  );
  const sourceView = showLeads ? sources : null;
  const previousView = showLeads ? previousSources : null;
  const sourceTotal = SOURCE_KEYS.reduce((sum, key) => sum + (sourceView?.[key] || 0), 0);
  const visibleConnections = widgets.connections ? connections : [];
  const showSources = showLeads && widgets.sources;
  const showTasks = showLeads && widgets.tasks;
  const showActivity = widgets.activity && (showLeads || showWhatsapp || showAutomations);
  const availableToggles: DashboardWidgetId[] = [
    showLeads ? "sources" : null,
    showLeads ? "tasks" : null,
    showLeads || showWhatsapp || showAutomations ? "activity" : null,
    connections.length ? "connections" : null,
  ].filter(Boolean) as DashboardWidgetId[];

  if (!availableToggles.length) return null;

  const formatWhen = (value?: string) => {
    const time = Date.parse(String(value || ""));
    if (!Number.isFinite(time)) return t("overview.cmdNoDue");
    return new Intl.DateTimeFormat(i18n.language || "en", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(time);
  };

  return (
    <section className="bx-ops" aria-label={t("overview.cmdCustomize")}>
      <div className="bx-row">
        <h2>{t("overview.cmdCustomize")}</h2>
        <div className="bx-row">
          {availableToggles.map((id) => (
            <label key={id} className={`bx-chip ${widgets[id] ? "is-on" : ""}`}>
              <input
                type="checkbox"
                checked={widgets[id]}
                onChange={() => toggle(id)}
              />
              {t(`overview.cmdWidget.${id}`)}
            </label>
          ))}
        </div>
      </div>

      {error ? <p className="bx-note">{error}</p> : null}
      {loading && !sources && showLeads ? <p className="bx-note">{t("overview.loadingDashboard")}</p> : null}

      <div className="bx-ops-grid">
        {showSources ? (
          <article className="bx-panel">
            <div className="bx-row">
              <h2>{t("overview.cmdLeadSources")}</h2>
              <button type="button" className="bx-btn" onClick={() => onOpen(`${basePath}/crm/reports`)}>
                {t("common.viewAll")}
              </button>
            </div>
            <p className="bx-note">{t("overview.cmdLeadSourcesNote")}</p>
            {sourceTotal > 0 ? (
              <div className="bx-funnel-list">
                {SOURCE_KEYS.map((key) => {
                  const count = sourceView?.[key] || 0;
                  const previous = previousView?.[key] || 0;
                  const width = Math.max(count > 0 ? 8 : 0, Math.round((count / sourceTotal) * 100));
                  return (
                    <button
                      key={key}
                      type="button"
                      className="bx-funnel-row"
                      onClick={() => onOpen(`${basePath}/crm/reports`)}
                    >
                      <span>{t(`overview.cmdSource.${key}`)}</span>
                      <span className="bx-meter" aria-hidden="true">
                        <i style={{ width: `${width}%` }} />
                      </span>
                      <b>
                        {formatNumber(count)}
                        <span className="bx-note"> {t("overview.cmdPrevCount", { count: formatNumber(previous) })}</span>
                      </b>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="bx-note">{t("overview.noLeadsText")}</p>
            )}
          </article>
        ) : null}

        {showTasks ? (
          <article className="bx-panel">
            <div className="bx-row">
              <h2>{t("overview.cmdTasks")}</h2>
              <span className="bx-note">{t("overview.cmdOpenTasksCount", { count: formatNumber(openTasks.length) })}</span>
            </div>
            {openTasks.length ? (
              <div className="bx-list">
                {openTasks.map((task) => {
                  return (
                    <button
                      key={String(task.id)}
                      type="button"
                      className="bx-lead"
                      onClick={() =>
                        onOpen(
                          task.leadId
                            ? `${basePath}/crm/leads?leadId=${encodeURIComponent(String(task.leadId))}`
                            : `${basePath}/crm/leads`
                        )
                      }
                    >
                      <span className="bx-lead-main">
                        <strong>{task.title || t("overview.cmdTasks")}</strong>
                        <span className="bx-note">{formatWhen(task.dueAt)}</span>
                      </span>
                      <span className={`bx-status ${task.overdue ? "is-lost" : "is-new"}`}>
                        {task.overdue ? t("overview.cmdOverdue") : task.source === "meeting" ? t("overview.metricAppointments") : t("overview.cmdTasks")}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="bx-note">{t("overview.cmdTasksEmpty")}</p>
            )}
          </article>
        ) : null}

        {showActivity ? (
          <article className="bx-panel">
            <h2>{t("overview.cmdActivity")}</h2>
            {feed.length ? (
              <div className="bx-list">
                {feed.map((item) => (
                  <button key={item.id} type="button" className="bx-lead" onClick={() => onOpen(item.href)}>
                    <span className="bx-lead-main">
                      <strong>{item.title || t(`overview.cmdModule.${item.module}`)}</strong>
                      <span className="bx-note">{item.detail}</span>
                    </span>
                    <span className="bx-note">{formatWhen(item.at)}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="bx-note">{t("overview.cmdActivityEmpty")}</p>
            )}
          </article>
        ) : null}

        {visibleConnections.length ? (
          <article className="bx-panel">
            <h2>{t("overview.cmdConnections")}</h2>
            <div className="bx-list">
              {visibleConnections.map((row) => (
                <button key={row.id} type="button" className="bx-lead" onClick={() => onOpen(row.href)}>
                  <span className="bx-lead-main">
                    <strong>{row.label}</strong>
                    {row.detail ? <span className="bx-note">{row.detail}</span> : null}
                  </span>
                  <span className={`bx-status ${row.state === "connected" ? "is-converted" : "is-lost"}`}>
                    {row.state === "connected" ? t("overview.cmdConnected") : t("overview.cmdNotConnected")}
                  </span>
                </button>
              ))}
            </div>
          </article>
        ) : null}
      </div>
    </section>
  );
}
