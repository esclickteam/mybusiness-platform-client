export const DASHBOARD_WIDGETS = ["sources", "tasks", "activity", "connections"] as const;

export type DashboardWidgetId = (typeof DASHBOARD_WIDGETS)[number];

export type DashboardWidgetPrefs = Record<DashboardWidgetId, boolean>;

export function defaultDashboardWidgets(): DashboardWidgetPrefs {
  return {
    sources: true,
    tasks: true,
    activity: true,
    connections: true,
  };
}

export function readDashboardWidgets(raw: string | null): DashboardWidgetPrefs {
  const prefs = defaultDashboardWidgets();
  if (!raw) return prefs;
  try {
    const parsed = JSON.parse(raw) as Partial<DashboardWidgetPrefs>;
    for (const id of DASHBOARD_WIDGETS) {
      if (typeof parsed?.[id] === "boolean") prefs[id] = parsed[id];
    }
  } catch {
    return defaultDashboardWidgets();
  }
  return prefs;
}

export function serializeDashboardWidgets(prefs: DashboardWidgetPrefs) {
  return JSON.stringify(prefs);
}

export function dashboardWidgetStorageKey(businessId: string) {
  return `bizuply.dashboard.widgets.${businessId}`;
}
