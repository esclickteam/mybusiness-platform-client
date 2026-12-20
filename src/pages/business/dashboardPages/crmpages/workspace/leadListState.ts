export type LeadViewMode = "table" | "compact" | "kanban";

export type LeadListState = {
  q: string;
  status: string;
  stage: string;
  source: string;
  campaign: string;
  formId: string;
  assignedTo: string;
  dateFrom: string;
  dateTo: string;
  sort: string;
  dir: "asc" | "desc";
  viewMode: LeadViewMode;
  page: number;
  visibleColumns: string[];
  columnOrder: string[];
  columnWidths: Record<string, number>;
  scrollTop: number;
};

export const DEFAULT_COLUMNS = [
  "name",
  "company",
  "phone",
  "email",
  "status",
  "automation",
  "dealValue",
  "source",
  "campaign",
  "form",
  "assignedToName",
  "createdAt",
  "updatedAt",
];

export const EMPTY_LEAD_LIST_STATE: LeadListState = {
  q: "",
  status: "all",
  stage: "all",
  source: "all",
  campaign: "",
  formId: "",
  assignedTo: "all",
  dateFrom: "",
  dateTo: "",
  sort: "createdAt",
  dir: "desc",
  viewMode: "table",
  page: 1,
  visibleColumns: DEFAULT_COLUMNS,
  columnOrder: DEFAULT_COLUMNS,
  columnWidths: {},
  scrollTop: 0,
};

function mergeColumnOrder(saved?: string[]) {
  const base = saved?.length ? saved : DEFAULT_COLUMNS;
  return [...base, ...DEFAULT_COLUMNS.filter((column) => !base.includes(column))];
}

function insertColumnAfter(columns: string[], column: string, after: string) {
  if (columns.includes(column)) return columns;
  const next = [...columns];
  const index = next.indexOf(after);
  next.splice(index === -1 ? next.length : index + 1, 0, column);
  return next;
}

function withDealValueColumn(saved?: string[]) {
  const columns = saved?.length ? [...saved] : [...DEFAULT_COLUMNS];
  if (columns.includes("dealValue")) return columns;
  const previous = DEFAULT_COLUMNS.filter((column) => column !== "dealValue");
  if (!previous.every((column) => columns.includes(column))) return columns;
  const statusIndex = columns.indexOf("status");
  columns.splice(statusIndex + 1, 0, "dealValue");
  return columns;
}

export function storageKey(businessId?: string) {
  return `bizuply_crm_lead_list_${businessId || "default"}`;
}

export function loadLeadListState(businessId?: string): LeadListState {
  try {
    const raw = sessionStorage.getItem(storageKey(businessId));
    if (!raw) return { ...EMPTY_LEAD_LIST_STATE };
    const parsed = JSON.parse(raw) as Partial<LeadListState>;
    return {
      ...EMPTY_LEAD_LIST_STATE,
      ...parsed,
      visibleColumns: insertColumnAfter(
        insertColumnAfter(withDealValueColumn(parsed.visibleColumns), "company", "name"),
        "automation",
        "status"
      ),
      columnOrder: insertColumnAfter(
        insertColumnAfter(mergeColumnOrder(parsed.columnOrder), "company", "name"),
        "automation",
        "status"
      ),
    };
  } catch {
    return { ...EMPTY_LEAD_LIST_STATE };
  }
}

export function saveLeadListState(businessId: string | undefined, state: LeadListState) {
  try {
    sessionStorage.setItem(storageKey(businessId), JSON.stringify(state));
  } catch {
    /* ignore */
  }
}
