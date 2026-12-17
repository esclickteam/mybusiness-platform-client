import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownUp,
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Grid2X2,
  LayoutGrid,
  LayoutList,
  Layers3,
  LockKeyhole,
  Mail,
  MapPin,
  MoreHorizontal,
  Phone,
  Plus,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import API from "@api";
import { useLocaleDir } from "../../../../hooks/useLocaleDir";
import BizuplyLoader from "../../../../components/ui/BizuplyLoader";
import { formatCrmMoney } from "../../../../utils/crmCurrency";
import { SHOW_BUSINESS_MINI_SAAS } from "./crmFeatureFlags";
import CRMClientDossier, {
  type ClientDetailTab,
} from "./CRMClientDossier";
import {
  type ClientActivity,
} from "./ClientDocumentationPanel";
import {
  type ClientTableFieldValue,
  type ClientTrackingEntry,
  type ClientTrackingFieldValue,
  type ConfiguredClientField,
  type CustomFieldType,
  cleanKey,
  createEmptyClientField,
  createExampleClientFields,
  createTrackingEntry,
  defaultTableFieldValue,
  defaultTrackingFieldValue,
  fetchConfiguredClientFields,
  latestTrackingValue,
  normalizeConfiguredClientField,
  normalizeTableFieldValue,
  normalizeTrackingFieldValue,
  saveConfiguredClientFields,
  uid,
} from "./clientCustomFieldsApi";
import { downloadText, toCsv } from "./crmUi";

type CustomFieldSource =
  | "business_input"
  | "client_input"
  | "crm_profile"
  | "appointments"
  | "payments"
  | "custom";

type CustomField = {
  id: string;
  key: string;
  label: string;
  type: CustomFieldType;
  source: CustomFieldSource;
  showInClientProfile: boolean;
  showInClientPortal: boolean;
  editableByClient: boolean;
  required: boolean;
  placeholder?: string;
  options?: string[];
  value?: unknown;
};

type CustomClientTab = {
  id: string;
  title: string;
  description: string;
  showInClientPortal: boolean;
  whoCanFill: "business" | "client" | "both";
  fields: CustomField[];
  createdAt?: string;
  updatedAt?: string;
};

type CRMClient = {
  _id: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  tags?: string[];
  notes?: string;
  leadId?: string;
  leadSource?: string;
  sourceDetails?: Record<string, unknown>;
  convertedAt?: string;
  appointments?: unknown[];
  appointmentsCount?: number;
  totalSpent?: number;
  unpaidBalance?: number;
  customTabs?: CustomClientTab[];
  activities?: ClientActivity[];
  activityCount?: number;
  lastActivityAt?: string | null;
  customDataValuesCount?: number;
  portalAccessEnabled?: boolean;
  portalAccessStatus?: "not_invited" | "invited" | "active" | "paused";
  hasClientPortal?: boolean;
  miniSaasAccessCount?: number;
  lastAppointmentDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

type CRMClientsTabProps = {
  businessId: string;
};

type ClientFormState = {
  fullName: string;
  phone: string;
  email: string;
  address: string;
};

type ClientDataDraft = Record<string, unknown>;

type PortalAccessSettings = {
  enabled: boolean;
  status: "not_invited" | "invited" | "active" | "paused";
  loginEmail: string;
  paymentStatus: "free" | "included" | "paid" | "unpaid";
  monthlyPrice: string;
  pages: string;
  lastInviteSentAt: string;
};

type Mode = "list" | "create" | "view" | "edit";
type ClientStatus = "Active" | "Inactive" | "Prospect" | "Customer";

const emptyClientForm: ClientFormState = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
};

const CLIENT_DATA_TAB_ID = "client_data_values";
const PORTAL_ACCESS_TAB_ID = "client_portal_access";

function getFieldTypeLabel(type: CustomFieldType, t: TFunction) {
  return t(`crm.clients.fieldTypes.${type}`);
}

function normalizeClientFieldType(value: unknown): CustomFieldType {
  const allowed: CustomFieldType[] = [
    "text",
    "textarea",
    "summary",
    "table",
    "tracking",
    "number",
    "date",
    "status",
    "checkbox",
    "boolean",
    "select",
    "checklist",
    "link",
    "email",
    "phone",
    "file",
    "image",
  ];

  return allowed.includes(value as CustomFieldType)
    ? (value as CustomFieldType)
    : "text";
}

function normalizeCustomTabs(value: unknown, t: TFunction): CustomClientTab[] {
  if (!Array.isArray(value)) return [];

  return value.map((tab: any) => ({
    id: String(tab.id || uid("tab")),
    title: String(tab.title || t("crm.clients.defaults.clientTab")),
    description: String(tab.description || ""),
    showInClientPortal: Boolean(tab.showInClientPortal),
    whoCanFill: ["business", "client", "both"].includes(tab.whoCanFill)
      ? tab.whoCanFill
      : "business",
    fields: Array.isArray(tab.fields)
      ? tab.fields.map((field: any) => ({
          id: String(field.id || uid("field")),
          key: String(field.key || cleanKey(field.label || "field")),
          label: String(field.label || t("crm.clients.defaults.customFieldLabel")),
          type: normalizeClientFieldType(field.type),
          source: [
            "business_input",
            "client_input",
            "crm_profile",
            "appointments",
            "payments",
            "custom",
          ].includes(field.source)
            ? field.source
            : "business_input",
          showInClientProfile: field.showInClientProfile !== false,
          showInClientPortal: Boolean(field.showInClientPortal),
          editableByClient: Boolean(field.editableByClient),
          required: Boolean(field.required),
          placeholder: String(field.placeholder || ""),
          options: Array.isArray(field.options)
            ? field.options.map(String)
            : [],
          value: field.value ?? "",
        }))
      : [],
    createdAt: tab.createdAt,
    updatedAt: tab.updatedAt,
  }));
}

async function fetchClients(
  businessId: string,
  t: TFunction,
): Promise<CRMClient[]> {
  if (!businessId) return [];

  const res = await API.get(`/crm-clients/${businessId}`);
  const rawClients = Array.isArray(res.data) ? res.data : [];

  return rawClients.map((client: any) => mapApiClient(client, t));
}

function mapApiClient(client: any, t: TFunction): CRMClient {
  return {
    _id: client._id,
    fullName: client.fullName || "",
    phone: String(client.phone || "").replace(/\s/g, ""),
    email: String(client.email || "").replace(/\s/g, ""),
    address: client.address || "",
    tags: Array.isArray(client.tags) ? client.tags.map(String) : [],
    notes: client.notes || "",
    leadId: client.leadId ? String(client.leadId) : undefined,
    leadSource: client.leadSource || "",
    sourceDetails: client.sourceDetails || {},
    convertedAt: client.convertedAt,
    appointments: Array.isArray(client.appointments) ? client.appointments : [],
    appointmentsCount: Number(
      client.appointmentsCount ??
        (Array.isArray(client.appointments) ? client.appointments.length : 0)
    ),
    totalSpent: Number(client.totalSpent) || 0,
    unpaidBalance: Number(client.unpaidBalance) || 0,
    customTabs: normalizeCustomTabs(client.customTabs, t),
    activities: Array.isArray(client.activities) ? client.activities : [],
    activityCount: Number(
      client.activityCount ??
        (Array.isArray(client.activities) ? client.activities.length : 0)
    ),
    lastActivityAt: client.lastActivityAt ?? null,
    customDataValuesCount:
      client.customDataValuesCount !== undefined
        ? Number(client.customDataValuesCount) || 0
        : undefined,
    portalAccessEnabled:
      client.portalAccessEnabled !== undefined
        ? Boolean(client.portalAccessEnabled)
        : undefined,
    portalAccessStatus: client.portalAccessStatus,
    hasClientPortal: Boolean(client.hasClientPortal),
    miniSaasAccessCount: Number(client.miniSaasAccessCount) || 0,
    lastAppointmentDate: client.lastAppointmentDate ?? null,
    createdAt: client.createdAt,
    updatedAt: client.updatedAt,
  };
}

async function fetchClientDetail(
  clientId: string,
  t: TFunction,
): Promise<CRMClient | null> {
  if (!clientId) return null;
  const res = await API.get(`/crm-clients/item/${clientId}`);
  return mapApiClient(res.data, t);
}

function getClientDataValues(client: CRMClient, t: TFunction): ClientDataDraft {
  const tabs = normalizeCustomTabs(client.customTabs, t);
  const dataTab = tabs.find((tab) => tab.id === CLIENT_DATA_TAB_ID);
  const values: ClientDataDraft = {};

  tabs.forEach((tab) => {
    tab.fields.forEach((field) => {
      if (field.key) values[field.key] = field.value ?? "";
    });
  });

  dataTab?.fields.forEach((field) => {
    if (field.key) values[field.key] = field.value ?? "";
  });

  return values;
}

function buildClientDataTab(
  configuredFields: ConfiguredClientField[],
  values: ClientDataDraft,
  previousTabs: CustomClientTab[],
  t: TFunction,
): CustomClientTab {
  const previousDataTab = previousTabs.find(
    (tab) => tab.id === CLIENT_DATA_TAB_ID,
  );
  const previousValues = getFieldsValueMap(previousDataTab?.fields || []);
  const now = new Date().toISOString();

  return {
    id: CLIENT_DATA_TAB_ID,
    title: t("crm.clients.clientDataPanel.tabTitle"),
    description: t("crm.clients.clientDataPanel.tabDescription"),
    showInClientPortal: true,
    whoCanFill: "business",
    createdAt: previousDataTab?.createdAt || now,
    updatedAt: now,
    fields: configuredFields.map((field) => ({
      id: field.id || `client_data_${field.key}`,
      key: field.key,
      label: field.label,
      type: field.type,
      source: "business_input",
      showInClientProfile: field.showInClientProfile !== false,
      showInClientPortal: Boolean(field.showInClientPortal),
      editableByClient: Boolean(field.clientCanEdit),
      required: Boolean(field.required),
      placeholder: field.placeholder || field.description || "",
      options: Array.isArray(field.options) ? field.options : [],
      value:
        values[field.key] ??
        previousValues[field.key] ??
        defaultFieldValue(field.type),
    })),
  };
}

function getFieldsValueMap(fields: CustomField[]) {
  return fields.reduce<Record<string, unknown>>((acc, field) => {
    if (field.key) acc[field.key] = field.value ?? "";
    return acc;
  }, {});
}

function defaultFieldValue(type: CustomFieldType) {
  if (type === "checkbox" || type === "boolean") return false;
  if (type === "checklist") return [];
  if (type === "table") return defaultTableFieldValue();
  if (type === "tracking") return defaultTrackingFieldValue();
  return "";
}

function getPortalAccessSettings(
  client: CRMClient,
  t: TFunction,
): PortalAccessSettings {
  const tabs = normalizeCustomTabs(client.customTabs, t);
  const portalTab = tabs.find((tab) => tab.id === PORTAL_ACCESS_TAB_ID);
  const values = getFieldsValueMap(portalTab?.fields || []);
  const hasPortalTab = Boolean(portalTab);

  // List responses may only include portal summary fields (no customTabs).
  if (!hasPortalTab && client.portalAccessEnabled !== undefined) {
    return {
      enabled: Boolean(client.portalAccessEnabled),
      status: (client.portalAccessStatus ||
        "not_invited") as PortalAccessSettings["status"],
      loginEmail: client.email || "",
      paymentStatus: "included",
      monthlyPrice: "0",
      pages: "",
      lastInviteSentAt: "",
    };
  }

  return {
    enabled: Boolean(values.portal_enabled),
    status:
      String(values.portal_status || "not_invited") === "invited" ||
      String(values.portal_status || "not_invited") === "active" ||
      String(values.portal_status || "not_invited") === "paused"
        ? (String(values.portal_status) as PortalAccessSettings["status"])
        : "not_invited",
    loginEmail: String(values.portal_login_email || client.email || ""),
    paymentStatus:
      String(values.portal_payment_status || "included") === "free" ||
      String(values.portal_payment_status || "included") === "paid" ||
      String(values.portal_payment_status || "included") === "unpaid"
        ? (String(
            values.portal_payment_status,
          ) as PortalAccessSettings["paymentStatus"])
        : "included",
    monthlyPrice: String(values.portal_monthly_price || "0"),
    pages: String(values.portal_pages || ""),
    lastInviteSentAt: String(values.portal_last_invite_sent_at || ""),
  };
}

function buildPortalAccessTab(
  settings: PortalAccessSettings,
  previousTabs: CustomClientTab[],
  t: TFunction,
): CustomClientTab {
  const previousPortalTab = previousTabs.find(
    (tab) => tab.id === PORTAL_ACCESS_TAB_ID,
  );
  const now = new Date().toISOString();

  return {
    id: PORTAL_ACCESS_TAB_ID,
    title: t("crm.clients.portal.tabTitle"),
    description: t("crm.clients.portal.tabDescription"),
    showInClientPortal: false,
    whoCanFill: "business",
    createdAt: previousPortalTab?.createdAt || now,
    updatedAt: now,
    fields: [
      createPortalField(
        "portal_enabled",
        t("crm.clients.portal.fieldAccessEnabled"),
        "boolean",
        settings.enabled,
      ),
      createPortalField(
        "portal_status",
        t("crm.clients.portal.fieldAccessStatus"),
        "status",
        settings.status,
        ["not_invited", "invited", "active", "paused"],
      ),
      createPortalField(
        "portal_login_email",
        t("crm.clients.portal.fieldLoginEmail"),
        "email",
        settings.loginEmail,
      ),
      createPortalField(
        "portal_payment_status",
        t("crm.clients.portal.fieldPaymentStatus"),
        "status",
        settings.paymentStatus,
        ["free", "included", "paid", "unpaid"],
      ),
      createPortalField(
        "portal_monthly_price",
        t("crm.clients.portal.fieldMonthlyPrice"),
        "number",
        settings.monthlyPrice,
      ),
      createPortalField(
        "portal_pages",
        t("crm.clients.portal.fieldEnabledPages"),
        "textarea",
        settings.pages,
      ),
      createPortalField(
        "portal_last_invite_sent_at",
        t("crm.clients.portal.fieldLastInvite"),
        "date",
        settings.lastInviteSentAt,
      ),
    ],
  };
}

function createPortalField(
  key: string,
  label: string,
  type: CustomFieldType,
  value: unknown,
  options: string[] = [],
): CustomField {
  return {
    id: key,
    key,
    label,
    type,
    source: "business_input",
    showInClientProfile: false,
    showInClientPortal: false,
    editableByClient: false,
    required: false,
    placeholder: "",
    options,
    value,
  };
}

function upsertTab(tabs: CustomClientTab[], nextTab: CustomClientTab) {
  const exists = tabs.some((tab) => tab.id === nextTab.id);

  if (!exists) return [nextTab, ...tabs];

  return tabs.map((tab) => (tab.id === nextTab.id ? nextTab : tab));
}

function getClientStatusLabel(status: ClientStatus, t: TFunction): string {
  return t(`crm.clients.statuses.${status}`);
}

export default function CRMClientsTab({ businessId }: CRMClientsTabProps) {
  const { t } = useTranslation();
  const dir = useLocaleDir();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedClientId = searchParams.get("clientId") || "";
  const [detailVerifiedId, setDetailVerifiedId] = useState("");
  const [clientRecordError, setClientRecordError] = useState("");
  const openedClientRef = useRef("");
  const clientIsCurrent = (
    client: { _id?: string } | null | undefined,
  ): boolean =>
    Boolean(
      client &&
        requestedClientId &&
        detailVerifiedId === requestedClientId &&
        String(client._id) === requestedClientId
    );

  const [mode, setMode] = useState<Mode>("list");
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState<CRMClient | null>(null);
  const [formClient, setFormClient] =
    useState<ClientFormState>(emptyClientForm);
  const [isSaving, setIsSaving] = useState(false);
  const [activeClientTab, setActiveClientTab] =
    useState<ClientDetailTab>("profile");
  const [configuredClientFields, setConfiguredClientFields] = useState<
    ConfiguredClientField[]
  >([]);
  const [fieldsManagerOpen, setFieldsManagerOpen] = useState(false);
  const [fieldsLoading, setFieldsLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | ClientStatus>("all");
  const [sortNewest, setSortNewest] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [page, setPage] = useState(1);
  const [duplicates, setDuplicates] = useState<Array<{ matchType: string; key: string; leads: CRMClient[] }>>([]);
  const PAGE_SIZE = 20;

  const {
    data: clientRows,
    isLoading,
    error,
  } = useQuery<CRMClient[]>({
    queryKey: ["clients", businessId],
    queryFn: () => fetchClients(businessId, t),
    enabled: Boolean(businessId),
  });
  const clients: CRMClient[] = clientRows ?? [];

  useEffect(() => {
    let cancelled = false;

    const loadFields = async () => {
      if (!businessId) {
        setConfiguredClientFields([]);
        return;
      }

      setFieldsLoading(true);
      try {
        const fields = await fetchConfiguredClientFields(businessId, t);
        if (!cancelled) {
          setConfiguredClientFields(
            fields.filter((field) => field.showInClientProfile !== false),
          );
        }
      } catch (err) {
        console.error("Load client custom fields failed:", err);
        if (!cancelled) setConfiguredClientFields([]);
      } finally {
        if (!cancelled) setFieldsLoading(false);
      }
    };

    void loadFields();

    return () => {
      cancelled = true;
    };
  }, [businessId, t]);

  const handleSaveFieldDefinitions = async (
    nextFields: ConfiguredClientField[],
  ) => {
    const saved = await saveConfiguredClientFields(businessId, nextFields);
    setConfiguredClientFields(
      saved.filter((field) => field.showInClientProfile !== false),
    );
  };

  useEffect(() => {
    const clientId = searchParams.get("clientId");
    if (!clientId) return;
    if (isLoading && clients.length === 0) return;

    const match = clients.find((client) => String(client._id) === String(clientId));
    if (!match) {
      setSelectedClient(null);
      setDetailVerifiedId("");
      setClientRecordError(t("crm.clients.alerts.recordMismatch"));
      setMode("list");
      return;
    }

    setClientRecordError("");
    setSelectedClient((current) =>
      current && String(current._id) === String(clientId) ? current : match
    );
    setMode((current) => (current === "edit" || current === "create" ? current : "view"));
    if (openedClientRef.current !== clientId) {
      openedClientRef.current = clientId;
      setActiveClientTab("profile");
      setDetailVerifiedId("");
    }

    let cancelled = false;
    fetchClientDetail(clientId, t)
      .then((detail) => {
        if (cancelled) return;
        if (!detail || String(detail._id) !== String(clientId)) {
          setSelectedClient(null);
          setDetailVerifiedId("");
          setClientRecordError(t("crm.clients.alerts.recordMismatch"));
          setMode("list");
          return;
        }
        setSelectedClient(detail);
        setDetailVerifiedId(clientId);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed loading client detail:", err);
        setSelectedClient(null);
        setDetailVerifiedId("");
        setClientRecordError(t("crm.clients.customerFile.loadFailed"));
        setMode("list");
      });

    return () => {
      cancelled = true;
    };
  }, [clients, isLoading, searchParams, t]);

  const filteredClients = useMemo(() => {
    const query = search.trim().toLowerCase();
    const next = clients.filter((client) => {
      const status = getClientStatus(client);
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (!query) return true;
      return (
        client.fullName.toLowerCase().includes(query) ||
        client.phone.includes(query) ||
        client.email.toLowerCase().includes(query) ||
        client.address.toLowerCase().includes(query) ||
        String(client._id).toLowerCase().includes(query)
      );
    });
    next.sort((a, b) => {
      const aTime = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const bTime = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return sortNewest ? bTime - aTime : aTime - bTime;
    });
    return next;
  }, [clients, search, statusFilter, sortNewest]);

  const activeClients = useMemo(() => {
    return clients.filter((client) => getClientStatus(client) === "Active")
      .length;
  }, [clients]);

  const prospectClients = useMemo(() => {
    return clients.filter((client) => getClientStatus(client) === "Prospect")
      .length;
  }, [clients]);

  const customerClients = useMemo(() => {
    return clients.filter((client) => getClientStatus(client) === "Customer")
      .length;
  }, [clients]);

  const inactiveClients = Math.max(clients.length - activeClients, 0);
  const pageCount = Math.max(1, Math.ceil(filteredClients.length / PAGE_SIZE));
  const pagedClients = filteredClients.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, sortNewest]);

  const totalAppointments = useMemo(() => {
    return clients.reduce((sum, client) => {
      return (
        sum +
        Number(
          client.appointmentsCount ??
            (Array.isArray(client.appointments)
              ? client.appointments.length
              : 0)
        )
      );
    }, 0);
  }, [clients]);

  const revenue = useMemo(() => {
    return clients.reduce(
      (sum, client) => sum + (Number(client.totalSpent) || 0),
      0,
    );
  }, [clients]);

  const portalAccessCount = useMemo(() => {
    return clients.filter((client) => getPortalAccessSettings(client, t).enabled)
      .length;
  }, [clients, t]);

  const customDataCount = configuredClientFields.length;

  useEffect(() => {
    if (mode === "edit" && selectedClient) {
      setFormClient({
        fullName: selectedClient.fullName || "",
        phone: selectedClient.phone || "",
        email: selectedClient.email || "",
        address: selectedClient.address || "",
      });
    }
  }, [mode, selectedClient]);

  const resetForm = () => {
    setFormClient(emptyClientForm);
  };

  const openCreate = () => {
    resetForm();
    setSelectedClient(null);
    setMode("create");
  };

  const openView = (client: CRMClient) => {
    openedClientRef.current = "";
    setDetailVerifiedId("");
    setClientRecordError("");
    setSelectedClient(client);
    setActiveClientTab("profile");
    setMode("view");
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("clientId", client._id);
      return next;
    }, { replace: true });
  };

  const closeForm = () => {
    if (mode === "edit" && selectedClient) {
      setMode("view");
      return;
    }

    setMode("list");
    resetForm();
  };

  const invalidateClients = async () => {
    await queryClient.invalidateQueries({
      queryKey: ["clients", businessId],
    });
  };

  const closeClientDossier = () => {
    openedClientRef.current = "";
    setSelectedClient(null);
    setDetailVerifiedId("");
    setClientRecordError("");
    setMode("list");
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("clientId");
      return next;
    }, { replace: true });
    void invalidateClients();
  };

  const persistClientCustomTabs = async (
    clientId: string,
    customTabs: CustomClientTab[],
  ) => {
    try {
      await API.put(`/crm-clients/${clientId}/custom-tabs`, {
        customTabs,
      });
    } catch (err) {
      console.warn(
        "Client custom data was updated locally, but server route is missing/not ready:",
        err,
      );
    }
  };

  const updateSelectedClientCustomTabs = async (
    updater: (tabs: CustomClientTab[]) => CustomClientTab[],
  ) => {
    if (!selectedClient || !clientIsCurrent(selectedClient)) return;

    const currentTabs = normalizeCustomTabs(selectedClient.customTabs, t);
    const nextTabs = updater(currentTabs);

    const nextClient: CRMClient = {
      ...selectedClient,
      customTabs: nextTabs,
      updatedAt: new Date().toISOString(),
    };

    setSelectedClient(nextClient);

    queryClient.setQueryData<CRMClient[]>(["clients", businessId], (old) => {
      if (!old) return old;

      return old.map((client) => {
        if (client._id !== selectedClient._id) return client;
        return nextClient;
      });
    });

    await persistClientCustomTabs(selectedClient._id, nextTabs);
  };

  const handleSaveClientData = async (values: ClientDataDraft) => {
    if (!clientIsCurrent(selectedClient)) return;

    await updateSelectedClientCustomTabs((currentTabs) => {
      const nextDataTab = buildClientDataTab(
        configuredClientFields,
        values,
        currentTabs,
        t,
      );
      return upsertTab(currentTabs, nextDataTab);
    });
  };

  const handleSavePortalAccess = async (settings: PortalAccessSettings) => {
    if (!clientIsCurrent(selectedClient)) return;

    await updateSelectedClientCustomTabs((currentTabs) => {
      const nextPortalTab = buildPortalAccessTab(settings, currentTabs, t);
      return upsertTab(currentTabs, nextPortalTab);
    });
  };

  const handleSendPortalInvite = async () => {
    if (!clientIsCurrent(selectedClient)) return;

    const current = getPortalAccessSettings(selectedClient, t);

    await handleSavePortalAccess({
      ...current,
      enabled: true,
      status: current.status === "active" ? "active" : "invited",
      lastInviteSentAt: new Date().toISOString(),
    });

    alert(t("crm.clients.portal.inviteAlert"));
  };

  const handleDelete = async (
    client: CRMClient,
    event?: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event?.stopPropagation();
    if (!clientIsCurrent(client)) return;

    if (!window.confirm(t("crm.clients.alerts.deleteConfirm", { name: client.fullName }))) return;

    try {
      await API.delete(`/crm-clients/${client._id}`);
      await invalidateClients();

      if (selectedClient?._id === client._id) {
        setSelectedClient(null);
        setMode("list");
        const next = new URLSearchParams(searchParams);
        next.delete("clientId");
        setSearchParams(next, { replace: true });
      }
    } catch (err) {
      console.error("Delete client error:", err);
      alert(t("crm.clients.alerts.deleteFailed"));
    }
  };

  const exportClientsCsv = () => {
    const rows = [
      ["id", "fullName", "phone", "email", "address", "status"],
      ...filteredClients.map((client) => [
        client._id,
        client.fullName,
        client.phone,
        client.email,
        client.address,
        getClientStatus(client),
      ]),
    ];
    downloadText("crm-clients.csv", toCsv(rows));
  };

  const importClientsCsv = async (file: File) => {
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((line) => line.trim());
    if (lines.length < 2) return;
    const header = lines[0].split(",").map((item) => item.trim().replace(/^"|"$/g, "").toLowerCase());
    let imported = 0;
    for (const line of lines.slice(1)) {
      const cols = line.split(",").map((item) => item.trim().replace(/^"|"$/g, ""));
      const row: Record<string, string> = {};
      header.forEach((key, index) => {
        row[key] = cols[index] || "";
      });
      const fullName = row.fullname || row.name || row.full_name || "";
      const phone = row.phone || row.tel || "";
      if (!fullName || !phone) continue;
      await API.post("/crm-clients", {
        fullName,
        phone,
        email: row.email || "",
        address: row.address || "",
        businessId,
      });
      imported += 1;
    }
    await invalidateClients();
    alert(t("crm.clients.imported", { count: imported }));
  };

  const bulkDeleteSelected = async () => {
    if (!selectedIds.length) return;
    if (!window.confirm(t("crm.clients.confirmBulk", { count: selectedIds.length }))) return;
    for (const id of selectedIds) {
      await API.delete(`/crm-clients/${id}`);
    }
    setSelectedIds([]);
    await invalidateClients();
  };

  const loadDuplicates = async () => {
    const { data } = await API.get("/crm-clients/duplicates");
    setDuplicates(data.groups || []);
  };

  const mergeDuplicate = async (primaryId: string, secondaryId: string) => {
    if (!window.confirm(t("crm.workspace.confirmMerge"))) return;
    await API.post("/crm-clients/merge", {
      confirm: true,
      primaryClientId: primaryId,
      secondaryClientId: secondaryId,
    });
    await loadDuplicates();
    await invalidateClients();
  };

  const validateForm = () => {
    if (!formClient.fullName.trim()) {
      alert(t("crm.clients.alerts.nameRequired"));
      return false;
    }

    if (!formClient.phone.trim()) {
      alert(t("crm.clients.alerts.phoneRequired"));
      return false;
    }

    if (!businessId) {
      alert(t("crm.clients.alerts.businessIdMissing"));
      return false;
    }

    return true;
  };

  const handleCreate = async () => {
    if (isSaving || !validateForm()) return;

    setIsSaving(true);

    try {
      const res = await API.post("/crm-clients", {
        ...formClient,
        fullName: formClient.fullName.trim(),
        phone: formClient.phone.trim(),
        email: formClient.email.trim(),
        address: formClient.address.trim(),
        businessId,
      });

      await invalidateClients();

      const createdClient: CRMClient = {
        _id: res.data?._id,
        fullName: res.data?.fullName || formClient.fullName,
        phone: res.data?.phone || formClient.phone,
        email: res.data?.email || formClient.email,
        address: res.data?.address || formClient.address,
        appointments: res.data?.appointments || [],
        totalSpent: res.data?.totalSpent || 0,
        customTabs: normalizeCustomTabs(res.data?.customTabs, t),
      };

      setSelectedClient(createdClient);
      resetForm();
      setActiveClientTab("profile");
      setMode("view");
      if (createdClient._id) {
        const next = new URLSearchParams(searchParams);
        next.set("clientId", createdClient._id);
        setSearchParams(next, { replace: true });
      }
    } catch (err) {
      console.error("Create client error:", err);
      alert(t("crm.clients.alerts.createFailed"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (isSaving || !validateForm() || !clientIsCurrent(selectedClient)) return;

    setIsSaving(true);

    try {
      await API.put(`/crm-clients/${selectedClient._id}`, {
        fullName: formClient.fullName.trim(),
        phone: formClient.phone.trim(),
        email: formClient.email.trim(),
        address: formClient.address.trim(),
      });

      await invalidateClients();

      setSelectedClient((prev) =>
        prev
          ? {
              ...prev,
              ...formClient,
            }
          : prev,
      );

      setMode("view");
    } catch (err) {
      console.error("Update client error:", err);
      alert(t("crm.clients.alerts.updateFailed"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleClientActivitiesChange = (activities: ClientActivity[]) => {
    if (!clientIsCurrent(selectedClient)) return;

    const nextClient: CRMClient = {
      ...selectedClient,
      activities,
      updatedAt: new Date().toISOString(),
    };

    setSelectedClient(nextClient);
    queryClient.setQueryData<CRMClient[]>(["clients", businessId], (old) => {
      if (!old) return old;
      return old.map((client) =>
        client._id === selectedClient._id ? nextClient : client
      );
    });
  };

  const handleClientTagsChange = async (tags: string[]) => {
    if (!clientIsCurrent(selectedClient)) return;

    await API.put(`/crm-clients/${selectedClient._id}`, { tags });

    const nextClient: CRMClient = {
      ...selectedClient,
      tags,
      updatedAt: new Date().toISOString(),
    };

    setSelectedClient(nextClient);
    queryClient.setQueryData<CRMClient[]>(["clients", businessId], (old) => {
      if (!old) return old;
      return old.map((client) =>
        client._id === selectedClient._id ? nextClient : client
      );
    });
  };

  let clientDrawer: React.ReactNode = null;
  if (requestedClientId && clientRecordError) {
    clientDrawer = (
      <ClientRecordDrawer onClose={closeClientDossier}>
        <div dir={dir} className="bg-white p-6">
          <p className="text-sm font-bold text-rose-700">{clientRecordError}</p>
          <button type="button" className="crm-close mt-4" onClick={closeClientDossier}>
            {t("crm.common.close")}
          </button>
        </div>
      </ClientRecordDrawer>
    );
  } else if (requestedClientId && mode === "view" && !clientIsCurrent(selectedClient)) {
    const pendingName =
      selectedClient && String(selectedClient._id) === requestedClientId
        ? selectedClient.fullName
        : "";
    clientDrawer = (
      <ClientRecordDrawer onClose={closeClientDossier}>
        <div dir={dir} className="bg-white p-6">
          <p className="text-sm font-bold text-slate-500">{t("crm.common.loading")}</p>
          {pendingName ? <p className="mt-2 text-lg font-black">{pendingName}</p> : null}
          <button type="button" className="crm-close mt-4" onClick={closeClientDossier}>
            {t("crm.common.close")}
          </button>
        </div>
      </ClientRecordDrawer>
    );
  } else if (mode === "view" && selectedClient && clientIsCurrent(selectedClient)) {
    clientDrawer = (
      <ClientRecordDrawer onClose={closeClientDossier}>
        <CRMClientDossier
          key={selectedClient._id}
          client={selectedClient}
          businessId={businessId}
          activeTab={activeClientTab}
          setActiveTab={setActiveClientTab}
          statusLabel={getClientStatusLabel(getClientStatus(selectedClient), t)}
          onBack={closeClientDossier}
          onEdit={() => setMode("edit")}
          onDelete={(event) => handleDelete(selectedClient, event)}
          onActivitiesChange={handleClientActivitiesChange}
          onTagsChange={handleClientTagsChange}
          clientDataPanel={
            <>
              <ClientDataPanel
                client={selectedClient}
                fields={configuredClientFields}
                onSave={handleSaveClientData}
                onManageFields={() => setFieldsManagerOpen(true)}
                loading={fieldsLoading}
              />
              {fieldsManagerOpen ? (
                <ClientCustomFieldsManager
                  fields={configuredClientFields}
                  onClose={() => setFieldsManagerOpen(false)}
                  onSave={async (next) => {
                    await handleSaveFieldDefinitions(next);
                    setFieldsManagerOpen(false);
                  }}
                />
              ) : null}
            </>
          }
          portalAccessPanel={
            SHOW_BUSINESS_MINI_SAAS ? (
              <PortalAccessPanel
                client={selectedClient}
                settings={getPortalAccessSettings(selectedClient, t)}
                onSave={handleSavePortalAccess}
                onSendInvite={handleSendPortalInvite}
              />
            ) : null
          }
        />
      </ClientRecordDrawer>
    );
  }

  if (mode === "create" || mode === "edit") {
    return (
      <ClientFormPanel
        mode={mode}
        formClient={formClient}
        setFormClient={setFormClient}
        isSaving={isSaving}
        onCancel={closeForm}
        onSave={mode === "create" ? handleCreate : handleUpdate}
      />
    );
  }

  return (
    <div dir={dir} className="space-y-4 bg-[#F7F8FC] text-start">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            {t("crm.clients.title")}
          </h2>
          <p className="mt-1 max-w-2xl text-sm font-semibold leading-6 text-slate-500">
            {t("crm.clients.subtitle")}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => setFieldsManagerOpen(true)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 text-sm font-black text-violet-800 shadow-sm transition hover:bg-violet-100"
          >
            <Layers3 className="h-4 w-4" />
            {t("crm.clients.customFields.manageButton")}
          </button>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2541F5] px-4 text-sm font-black text-white transition hover:bg-[#2541F5]"
          >
            <Plus className="h-4 w-4" />
            {t("crm.clients.addClient")}
          </button>

          <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-black text-slate-700 shadow-sm transition hover:bg-slate-50">
            <Upload className="h-4 w-4" />
            {t("crm.clients.importClients")}
            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void importClientsCsv(file);
                event.target.value = "";
              }}
            />
          </label>
        </div>
      </section>

      {fieldsManagerOpen ? (
        <ClientCustomFieldsManager
          fields={configuredClientFields}
          onClose={() => setFieldsManagerOpen(false)}
          onSave={async (next) => {
            await handleSaveFieldDefinitions(next);
            setFieldsManagerOpen(false);
          }}
        />
      ) : null}

      <section
        className={[
          "grid gap-3 sm:grid-cols-2",
          SHOW_BUSINESS_MINI_SAAS ? "xl:grid-cols-6" : "xl:grid-cols-5",
        ].join(" ")}
      >
        <StatCard
          label={t("crm.clients.stats.totalClients")}
          value={clients.length.toLocaleString()}
          icon={UsersRound}
          tone="sky"
          featured
        />
        <StatCard
          label={t("crm.clients.stats.activeClients")}
          value={activeClients.toLocaleString()}
          icon={UserRound}
          tone="emerald"
        />
        <StatCard
          label={t("crm.clients.stats.appointments")}
          value={totalAppointments.toLocaleString()}
          icon={CalendarDays}
          tone="blue"
        />
        <StatCard
          label={t("crm.clients.stats.monthlyRevenue")}
          value={formatCrmMoney(revenue)}
          icon={Building2}
          tone="sky"
        />
        <StatCard
          label={t("crm.clients.stats.clientDataFields")}
          value={customDataCount.toLocaleString()}
          icon={Layers3}
          tone="amber"
        />
        {SHOW_BUSINESS_MINI_SAAS && (
          <StatCard
            label={t("crm.clients.stats.portalAccess")}
            value={portalAccessCount.toLocaleString()}
            icon={ShieldCheck}
            tone="emerald"
          />
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
        <div className="border-b border-slate-100 p-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative w-full xl:max-w-[360px]">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("crm.clients.searchPlaceholder")}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <ToolbarButton
                icon={ArrowDownUp}
                label={sortNewest ? t("crm.clients.toolbar.sortNewest") : t("crm.clients.toolbar.sortOldest")}
                onClick={() => setSortNewest((prev) => !prev)}
              />
              <IconButton icon={Download} label={t("crm.clients.toolbar.export")} onClick={exportClientsCsv} />
              <IconButton
                icon={viewMode === "table" ? LayoutGrid : LayoutList}
                label={t("crm.clients.toolbar.view")}
                onClick={() => setViewMode((prev) => (prev === "table" ? "cards" : "table"))}
              />
              <ToolbarButton icon={Filter} label={t("crm.workspace.duplicates")} onClick={() => void loadDuplicates()} />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <FilterPill active={statusFilter === "all"} label={t("crm.clients.filters.all", { count: clients.length })} onClick={() => setStatusFilter("all")} />
            <FilterPill active={statusFilter === "Active"} label={t("crm.clients.filters.active", { count: activeClients })} onClick={() => setStatusFilter("Active")} />
            <FilterPill active={statusFilter === "Inactive"} label={t("crm.clients.filters.inactive", { count: inactiveClients })} onClick={() => setStatusFilter("Inactive")} />
            <FilterPill active={statusFilter === "Prospect"} label={t("crm.clients.filters.prospects", { count: prospectClients })} onClick={() => setStatusFilter("Prospect")} />
            <FilterPill active={statusFilter === "Customer"} label={t("crm.clients.filters.customers", { count: customerClients })} onClick={() => setStatusFilter("Customer")} />
          </div>
        </div>

        {isLoading ? (
          <div className="p-10 text-center">
            <BizuplyLoader size="lg" />
            <p className="text-sm font-bold text-slate-500">{t("crm.clients.loading")}</p>
          </div>
        ) : error ? (
          <div className="m-5 rounded-2xl border border-red-100 bg-red-50 p-10 text-center">
            <p className="text-lg font-black text-red-700">
              {t("crm.clients.loadFailedTitle")}
            </p>
            <p className="mt-2 text-sm text-red-500">
              {t("crm.clients.loadFailedDescription")}
            </p>
          </div>
        ) : filteredClients.length === 0 ? (
          <EmptyClientsState onCreate={openCreate} />
        ) : viewMode === "cards" ? (
          <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {pagedClients.map((client) => (
              <button
                key={client._id}
                type="button"
                onClick={() => openView(client)}
                className="rounded-xl border border-slate-200/80 bg-white p-3 text-start"
              >
                <p className="font-black text-slate-900">{client.fullName}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500">{client.phone}</p>
                <p className="text-xs text-slate-400">{client.email}</p>
              </button>
            ))}
          </div>
        ) : (
          <ClientsTable
            clients={pagedClients}
            selectedIds={selectedIds}
            onToggle={(id) =>
              setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
            }
            onToggleAll={(checked) => setSelectedIds(checked ? pagedClients.map((client) => client._id) : [])}
            onOpen={openView}
            onDelete={handleDelete}
          />
        )}
        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 border-t border-violet-100 bg-violet-50 px-4 py-3 text-xs font-black">
            <span>{t("crm.workspace.selected", { count: selectedIds.length })}</span>
            <button type="button" className="crm-btn text-rose-700" onClick={() => void bulkDeleteSelected()}>
              {t("crm.common.delete")}
            </button>
          </div>
        )}
        {duplicates.length > 0 && (
          <div className="space-y-2 border-t border-slate-100 p-4 text-sm">
            {duplicates.map((group) => (
              <div key={`${group.matchType}-${group.key}`} className="rounded-xl border border-slate-200 p-3">
                <p className="font-black">{group.matchType}: {group.key}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(group.leads || []).map((client) => (
                    <button
                      key={client._id}
                      type="button"
                      className="crm-btn"
                      onClick={() => {
                        const other = (group.leads || []).find((item) => item._id !== client._id);
                        if (other) void mergeDuplicate(client._id, other._id);
                      }}
                    >
                      {t("crm.workspace.merge")} {client.fullName}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-slate-500">
            {t("crm.workspace.showing", { count: pagedClients.length, total: filteredClients.length })}
          </p>

          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50"
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-black">{page} / {pageCount}</span>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50"
              onClick={() => setPage((prev) => Math.min(pageCount, prev + 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-600 transition hover:bg-slate-50">
            {t("crm.clients.perPage")}
          </button>
        </div>
      </section>
      {clientDrawer}
    </div>
  );
}

function ClientRecordDrawer({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="crm-dossier crm-client-drawer fixed inset-0 z-[90]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crm-client-drawer-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="crm-dossier-panel crm-client-panel">{children}</div>
    </div>
  );
}

function ClientDataPanel({
  client,
  fields,
  onSave,
  onManageFields,
  loading = false,
}: {
  client: CRMClient;
  fields: ConfiguredClientField[];
  onSave: (values: ClientDataDraft) => Promise<void>;
  onManageFields?: () => void;
  loading?: boolean;
}) {
  const { t } = useTranslation();
  const dir = useLocaleDir();
  const [draft, setDraft] = useState<ClientDataDraft>(() =>
    getClientDataValues(client, t),
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(getClientDataValues(client, t));
  }, [client, t]);

  const updateValue = (key: string, value: unknown) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const save = async () => {
    setSaving(true);
    try {
      await onSave(draft);
      alert(t("crm.clients.clientDataPanel.savedAlert"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      dir={dir}
      className="rounded-2xl border border-white/80 bg-white p-5 shadow-[0_24px_80px_rgba(15,23,42,0.07)] sm:p-6"
    >
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-50 text-violet-700">
            <Layers3 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800">{t("crm.clients.clientDataPanel.title")}</h3>
            <p className="text-sm font-bold text-slate-500">
              {t("crm.clients.clientDataPanel.subtitle")}
            </p>
            <p className="mt-1 text-xs font-bold text-violet-700">
              {t("crm.clients.clientDataPanel.perClientHint")}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          {onManageFields ? (
            <button
              type="button"
              onClick={onManageFields}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-violet-200 bg-violet-50 px-4 text-sm font-black text-violet-800 transition hover:bg-violet-100"
            >
              <Layers3 className="h-4 w-4" />
              {t("crm.clients.customFields.manageButton")}
            </button>
          ) : null}
          <button
            type="button"
            onClick={save}
            disabled={saving || fields.length === 0}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#2541F5] px-4 text-white shadow-lg shadow-slate-200 transition hover:-translate-y-0.5 hover:bg-[#2541F5] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? t("crm.common.saving") : t("crm.clients.clientDataPanel.savingData")}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-10 text-center text-sm font-bold text-slate-500">
          {t("crm.common.loading")}
        </div>
      ) : fields.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/40 p-10 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-violet-600" />
          <h4 className="mt-3 text-xl font-black text-slate-800">
            {t("crm.clients.clientDataPanel.emptyTitle")}
          </h4>
          <p className="mx-auto mt-2 max-w-2xl text-sm font-bold leading-7 text-slate-500">
            {t("crm.clients.clientDataPanel.emptyDescription")}
          </p>
          {onManageFields ? (
            <button
              type="button"
              onClick={onManageFields}
              className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#2541F5] px-5 text-sm font-black text-white transition hover:bg-[#2541F5]"
            >
              <Plus className="h-4 w-4" />
              {t("crm.clients.customFields.defineNow")}
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {fields.map((field) => (
            <ConfiguredFieldInput
              key={field.key}
              field={field}
              value={draft[field.key] ?? defaultFieldValue(field.type)}
              onChange={(value) => updateValue(field.key, value)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function ClientCustomFieldsManager({
  fields,
  onClose,
  onSave,
}: {
  fields: ConfiguredClientField[];
  onClose: () => void;
  onSave: (fields: ConfiguredClientField[]) => Promise<void>;
}) {
  const { t } = useTranslation();
  const dir = useLocaleDir();
  const [draft, setDraft] = useState<ConfiguredClientField[]>(() =>
    fields.map((field, index) => normalizeConfiguredClientField(field, index, t)),
  );
  const [saving, setSaving] = useState(false);

  const updateField = (
    id: string,
    patch: Partial<ConfiguredClientField>,
  ) => {
    setDraft((prev) =>
      prev.map((field) => {
        if (field.id !== id) return field;
        const next = { ...field, ...patch };
        if (patch.label && !patch.key) {
          next.key = cleanKey(patch.label) || field.key;
        }
        if (patch.key) {
          next.key = cleanKey(patch.key) || field.key;
        }
        return next;
      }),
    );
  };

  const addField = () => {
    setDraft((prev) => [...prev, createEmptyClientField(prev.length)]);
  };

  const addExamples = () => {
    setDraft((prev) => {
      const existingKeys = new Set(prev.map((field) => field.key));
      const extras = createExampleClientFields().filter(
        (field) => !existingKeys.has(field.key),
      );
      return [...prev, ...extras].map((field, index) => ({
        ...field,
        order: index + 1,
      }));
    });
  };

  const removeField = (id: string) => {
    setDraft((prev) => prev.filter((field) => field.id !== id));
  };

  const save = async () => {
    setSaving(true);
    try {
      const normalized = draft.map((field, index) =>
        normalizeConfiguredClientField(field, index, t),
      );
      await onSave(normalized);
      alert(t("crm.clients.customFields.savedAlert"));
    } catch (err) {
      console.error(err);
      alert(t("crm.clients.customFields.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  const typeOptions: CustomFieldType[] = [
    "text",
    "textarea",
    "summary",
    "table",
    "tracking",
    "number",
    "date",
    "select",
    "status",
    "checkbox",
    "boolean",
    "checklist",
    "link",
    "email",
    "phone",
  ];

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/45 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        dir={dir}
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-xl font-black text-slate-900 sm:text-2xl">
              {t("crm.clients.customFields.title")}
            </h3>
            <p className="mt-1 max-w-2xl text-sm font-semibold text-slate-500">
              {t("crm.clients.customFields.subtitle")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
            aria-label={t("crm.common.close")}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4 sm:px-6">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={addField}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#2541F5] px-4 text-sm font-black text-white transition hover:bg-[#2541F5]"
            >
              <Plus className="h-4 w-4" />
              {t("crm.clients.customFields.addField")}
            </button>
            <button
              type="button"
              onClick={addExamples}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-black text-slate-700 transition hover:bg-white"
            >
              <Sparkles className="h-4 w-4" />
              {t("crm.clients.customFields.addExamples")}
            </button>
          </div>

          {draft.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
              <p className="text-sm font-bold text-slate-500">
                {t("crm.clients.customFields.empty")}
              </p>
            </div>
          ) : (
            draft.map((field, index) => (
              <div
                key={field.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase tracking-wide text-slate-400">
                    {t("crm.clients.customFields.fieldN", { n: index + 1 })}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeField(field.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-black text-rose-600 transition hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t("crm.common.delete")}
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-start">
                    <span className="mb-1 block text-xs font-black text-slate-500">
                      {t("crm.clients.customFields.label")}
                    </span>
                    <input
                      value={field.label}
                      onChange={(event) =>
                        updateField(field.id, { label: event.target.value })
                      }
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800 outline-none focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
                    />
                  </label>

                  <label className="block text-start">
                    <span className="mb-1 block text-xs font-black text-slate-500">
                      {t("crm.clients.customFields.key")}
                    </span>
                    <input
                      value={field.key}
                      onChange={(event) =>
                        updateField(field.id, { key: event.target.value })
                      }
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800 outline-none focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
                      dir="ltr"
                    />
                  </label>

                  <label className="block text-start">
                    <span className="mb-1 block text-xs font-black text-slate-500">
                      {t("crm.clients.customFields.type")}
                    </span>
                    <select
                      value={field.type}
                      onChange={(event) =>
                        updateField(field.id, {
                          type: event.target.value as CustomFieldType,
                        })
                      }
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800 outline-none focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
                    >
                      {typeOptions.map((type) => (
                        <option key={type} value={type}>
                          {getFieldTypeLabel(type, t)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-start">
                    <span className="mb-1 block text-xs font-black text-slate-500">
                      {t("crm.clients.customFields.placeholder")}
                    </span>
                    <input
                      value={field.placeholder || ""}
                      onChange={(event) =>
                        updateField(field.id, {
                          placeholder: event.target.value,
                        })
                      }
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800 outline-none focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
                    />
                  </label>
                </div>

                {(field.type === "select" ||
                  field.type === "status" ||
                  field.type === "checklist" ||
                  field.type === "table") && (
                  <label className="mt-3 block text-start">
                    <span className="mb-1 block text-xs font-black text-slate-500">
                      {field.type === "table"
                        ? t("crm.clients.customFields.tableColumns")
                        : t("crm.clients.customFields.options")}
                    </span>
                    <input
                      value={(field.options || []).join(", ")}
                      onChange={(event) =>
                        updateField(field.id, {
                          options: event.target.value
                            .split(",")
                            .map((item) => item.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder={
                        field.type === "table"
                          ? t("crm.clients.customFields.tableColumnsPlaceholder")
                          : t("crm.clients.customFields.optionsPlaceholder")
                      }
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800 outline-none focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
                    />
                  </label>
                )}

                <div className="mt-3 flex flex-wrap gap-4">
                  <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(field.showInClientPortal)}
                      onChange={(event) =>
                        updateField(field.id, {
                          showInClientPortal: event.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-violet-700"
                    />
                    {t("crm.clients.customFields.showInPortal")}
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(field.required)}
                      onChange={(event) =>
                        updateField(field.id, {
                          required: event.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-violet-700"
                    />
                    {t("crm.clients.customFields.required")}
                  </label>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 px-5 text-sm font-black text-slate-700 transition hover:bg-slate-50"
          >
            {t("crm.common.cancel")}
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#2541F5] px-5 text-sm font-black text-white transition hover:bg-[#2541F5] disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving
              ? t("crm.common.saving")
              : t("crm.clients.customFields.save")}
          </button>
        </div>
      </div>
    </div>
  );
}

function ConfiguredFieldInput({
  field,
  value,
  onChange,
}: {
  field: ConfiguredClientField;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const { t } = useTranslation();
  const dir = useLocaleDir();
  const stringValue = value == null ? "" : String(value);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [summaryDraft, setSummaryDraft] = useState(stringValue);

  useEffect(() => {
    if (!summaryOpen) setSummaryDraft(stringValue);
  }, [stringValue, summaryOpen]);

  if (field.type === "summary") {
    const preview = stringValue.trim();
    return (
      <DataFieldShell field={field} wide>
        <button
          type="button"
          onClick={() => {
            setSummaryDraft(stringValue);
            setSummaryOpen(true);
          }}
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-start transition hover:border-violet-300 hover:bg-white hover:ring-4 hover:ring-violet-100"
        >
          <p className="text-sm font-bold leading-6 text-slate-800">
            {preview ||
              field.placeholder ||
              t("crm.clients.clientDataPanel.summaryEmpty")}
          </p>
          <span className="mt-2 inline-flex text-xs font-black text-violet-700">
            {t("crm.clients.clientDataPanel.openSummaryModal")}
          </span>
        </button>

        {summaryOpen ? (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/45 p-4"
            role="dialog"
            aria-modal="true"
          >
            <div
              dir={dir}
              className="flex w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
                <div>
                  <h4 className="text-xl font-black text-slate-800">
                    {field.label}
                  </h4>
                  <p className="mt-1 text-sm font-bold text-slate-500">
                    {t("crm.clients.clientDataPanel.summaryModalHint")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSummaryOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
                  aria-label={t("crm.common.close")}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-5">
                <textarea
                  value={summaryDraft}
                  onChange={(event) => setSummaryDraft(event.target.value)}
                  placeholder={field.placeholder || field.description || ""}
                  rows={10}
                  className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-300 focus:bg-white focus:ring-4 focus:ring-violet-100"
                  autoFocus
                />
              </div>
              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setSummaryOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 px-5 text-sm font-black text-slate-700 transition hover:bg-slate-50"
                >
                  {t("crm.common.cancel")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChange(summaryDraft);
                    setSummaryOpen(false);
                  }}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#2541F5] px-5 text-sm font-black text-white transition hover:bg-[#2541F5]"
                >
                  <Save className="h-4 w-4" />
                  {t("crm.clients.clientDataPanel.saveSummary")}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </DataFieldShell>
    );
  }

  if (field.type === "table") {
    return (
      <DataFieldShell field={field} wide>
        <ClientTableFieldEditor
          field={field}
          value={value}
          onChange={onChange}
        />
      </DataFieldShell>
    );
  }

  if (field.type === "tracking") {
    return (
      <DataFieldShell field={field} wide>
        <ClientTrackingFieldEditor
          field={field}
          value={value}
          onChange={onChange}
        />
      </DataFieldShell>
    );
  }

  if (field.type === "textarea") {
    return (
      <DataFieldShell field={field} wide>
        <textarea
          value={stringValue}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder || field.description || ""}
          rows={4}
          className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-300 focus:bg-white focus:ring-4 focus:ring-violet-100"
        />
      </DataFieldShell>
    );
  }

  if (field.type === "select" || field.type === "status") {
    return (
      <DataFieldShell field={field}>
        <select
          value={stringValue}
          onChange={(event) => onChange(event.target.value)}
          className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-black text-slate-800 outline-none transition focus:border-violet-300 focus:bg-white focus:ring-4 focus:ring-violet-100"
        >
          <option value="">{t("crm.common.select")}</option>
          {(field.options || []).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </DataFieldShell>
    );
  }

  if (field.type === "checkbox" || field.type === "boolean") {
    return (
      <DataFieldShell field={field}>
        <button
          type="button"
          onClick={() => onChange(!Boolean(value))}
          className={[
            "flex h-12 w-full items-center justify-between rounded-2xl border px-4 text-sm font-black transition",
            Boolean(value)
              ? "border-violet-300 bg-violet-50 text-violet-700"
              : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-white",
          ].join(" ")}
        >
          <span>{Boolean(value) ? t("crm.common.yes") : t("crm.common.no")}</span>
          <span
            className={[
              "grid h-6 w-6 place-items-center rounded-full border text-xs font-black",
              Boolean(value)
                ? "bg-[#2541F5] text-white"
                : "border-slate-300 bg-white text-transparent",
            ].join(" ")}
          >
            ✓
          </span>
        </button>
      </DataFieldShell>
    );
  }

  if (field.type === "checklist") {
    const selected = Array.isArray(value) ? value.map(String) : [];

    return (
      <DataFieldShell field={field} wide>
        <div className="grid gap-2 sm:grid-cols-2">
          {(field.options || []).map((option) => {
            const checked = selected.includes(option);
            return (
              <button
                key={option}
                type="button"
                onClick={() => {
                  const next = checked
                    ? selected.filter((item) => item !== option)
                    : [...selected, option];
                  onChange(next);
                }}
                className={[
                  "rounded-2xl border p-3 text-start text-sm font-black transition",
                  checked
                    ? "border-violet-300 bg-violet-50 text-violet-700"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-white",
                ].join(" ")}
              >
                {option}
              </button>
            );
          })}
        </div>
      </DataFieldShell>
    );
  }

  return (
    <DataFieldShell field={field}>
      <input
        type={inputTypeForField(field.type)}
        value={stringValue}
        onChange={(event) => onChange(event.target.value)}
        placeholder={field.placeholder || field.description || ""}
        className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-black text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-300 focus:bg-white focus:ring-4 focus:ring-violet-100"
      />
    </DataFieldShell>
  );
}

function ClientTableFieldEditor({
  field,
  value,
  onChange,
}: {
  field: ConfiguredClientField;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const { t } = useTranslation();
  const table = normalizeTableFieldValue(
    value,
    field.options?.length ? field.options : undefined,
  );

  const commit = (next: ClientTableFieldValue) => onChange(next);

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="min-w-full border-collapse text-sm">
        <thead>
          <tr className="bg-slate-50">
            {table.columns.map((column, columnIndex) => (
              <th
                key={`${column}-${columnIndex}`}
                className="border-b border-slate-200 px-3 py-2 text-start text-xs font-black text-slate-600"
              >
                {column}
              </th>
            ))}
            <th className="border-b border-slate-200 px-2 py-2" />
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={`row-${rowIndex}`}>
              {table.columns.map((_, columnIndex) => (
                <td
                  key={`cell-${rowIndex}-${columnIndex}`}
                  className="border-b border-slate-100 px-2 py-1.5"
                >
                  <input
                    value={row[columnIndex] || ""}
                    onChange={(event) => {
                      const rows = table.rows.map((item, index) =>
                        index === rowIndex
                          ? item.map((cell, cellIndex) =>
                              cellIndex === columnIndex
                                ? event.target.value
                                : cell,
                            )
                          : item,
                      );
                      commit({ ...table, rows });
                    }}
                    className="h-10 w-full min-w-[110px] rounded-xl border border-transparent bg-slate-50 px-2 text-sm font-bold text-slate-800 outline-none transition focus:border-violet-300 focus:bg-white focus:ring-2 focus:ring-violet-100"
                  />
                </td>
              ))}
              <td className="border-b border-slate-100 px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (table.rows.length <= 1) {
                      commit({
                        ...table,
                        rows: [table.columns.map(() => "")],
                      });
                      return;
                    }
                    commit({
                      ...table,
                      rows: table.rows.filter((_, index) => index !== rowIndex),
                    });
                  }}
                  className="grid h-9 w-9 place-items-center rounded-lg text-rose-600 transition hover:bg-rose-50"
                  aria-label={t("crm.common.delete")}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="border-t border-slate-100 p-2">
        <button
          type="button"
          onClick={() =>
            commit({
              ...table,
              rows: [...table.rows, table.columns.map(() => "")],
            })
          }
          className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-black text-violet-700 transition hover:bg-violet-50"
        >
          <Plus className="h-4 w-4" />
          {t("crm.clients.clientDataPanel.addTableRow")}
        </button>
      </div>
    </div>
  );
}

function ClientTrackingFieldEditor({
  field,
  value,
  onChange,
}: {
  field: ConfiguredClientField;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const { t } = useTranslation();
  const dir = useLocaleDir();
  const tracking = normalizeTrackingFieldValue(value);
  const latest = latestTrackingValue(tracking);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ClientTrackingFieldValue>(tracking);

  useEffect(() => {
    if (!open) setDraft(normalizeTrackingFieldValue(value));
  }, [value, open]);

  const updateEntry = (
    entryId: string,
    key: keyof ClientTrackingEntry,
    nextValue: string,
  ) => {
    setDraft((prev) => ({
      entries: prev.entries.map((entry) =>
        entry.id === entryId ? { ...entry, [key]: nextValue } : entry,
      ),
    }));
  };

  const filledCount = tracking.entries.filter(
    (entry) => String(entry.value || "").trim(),
  ).length;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setDraft(normalizeTrackingFieldValue(value));
          setOpen(true);
        }}
        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-start transition hover:border-violet-300 hover:bg-white hover:ring-4 hover:ring-violet-100"
      >
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-2xl font-black tracking-tight text-slate-900">
              {latest ||
                field.placeholder ||
                t("crm.clients.clientDataPanel.trackingEmpty")}
            </p>
            <p className="mt-1 text-xs font-bold text-slate-500">
              {filledCount
                ? t("crm.clients.clientDataPanel.trackingEntriesCount", {
                    count: filledCount,
                  })
                : t("crm.clients.clientDataPanel.trackingEmptyHint")}
            </p>
          </div>
          <span className="inline-flex text-xs font-black text-violet-700">
            {t("crm.clients.clientDataPanel.openTrackingModal")}
          </span>
        </div>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            dir={dir}
            className="flex w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h4 className="text-xl font-black text-slate-800">
                  {field.label}
                </h4>
                <p className="mt-1 text-sm font-bold text-slate-500">
                  {t("crm.clients.clientDataPanel.trackingModalHint")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
                aria-label={t("crm.common.close")}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-auto p-5">
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="min-w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border-b border-slate-200 px-3 py-2 text-start text-xs font-black text-slate-600">
                        {t("crm.clients.clientDataPanel.trackingDate")}
                      </th>
                      <th className="border-b border-slate-200 px-3 py-2 text-start text-xs font-black text-slate-600">
                        {t("crm.clients.clientDataPanel.trackingTime")}
                      </th>
                      <th className="border-b border-slate-200 px-3 py-2 text-start text-xs font-black text-slate-600">
                        {field.label}
                      </th>
                      <th className="border-b border-slate-200 px-2 py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {draft.entries.map((entry) => (
                      <tr key={entry.id}>
                        <td className="border-b border-slate-100 px-2 py-1.5">
                          <input
                            type="date"
                            value={entry.date}
                            onChange={(event) =>
                              updateEntry(entry.id, "date", event.target.value)
                            }
                            className="h-10 w-full min-w-[140px] rounded-xl border border-transparent bg-slate-50 px-2 text-sm font-bold text-slate-800 outline-none transition focus:border-violet-300 focus:bg-white focus:ring-2 focus:ring-violet-100"
                          />
                        </td>
                        <td className="border-b border-slate-100 px-2 py-1.5">
                          <input
                            type="time"
                            value={entry.time}
                            onChange={(event) =>
                              updateEntry(entry.id, "time", event.target.value)
                            }
                            className="h-10 w-full min-w-[110px] rounded-xl border border-transparent bg-slate-50 px-2 text-sm font-bold text-slate-800 outline-none transition focus:border-violet-300 focus:bg-white focus:ring-2 focus:ring-violet-100"
                          />
                        </td>
                        <td className="border-b border-slate-100 px-2 py-1.5">
                          <input
                            type="number"
                            inputMode="decimal"
                            value={entry.value}
                            onChange={(event) =>
                              updateEntry(entry.id, "value", event.target.value)
                            }
                            placeholder={field.placeholder || ""}
                            className="h-10 w-full min-w-[110px] rounded-xl border border-transparent bg-slate-50 px-2 text-sm font-bold text-slate-800 outline-none transition focus:border-violet-300 focus:bg-white focus:ring-2 focus:ring-violet-100"
                          />
                        </td>
                        <td className="border-b border-slate-100 px-2 py-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setDraft((prev) => {
                                if (prev.entries.length <= 1) {
                                  return { entries: [createTrackingEntry()] };
                                }
                                return {
                                  entries: prev.entries.filter(
                                    (item) => item.id !== entry.id,
                                  ),
                                };
                              });
                            }}
                            className="grid h-9 w-9 place-items-center rounded-lg text-rose-600 transition hover:bg-rose-50"
                            aria-label={t("crm.common.delete")}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="border-t border-slate-100 p-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        entries: [...prev.entries, createTrackingEntry()],
                      }))
                    }
                    className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-black text-violet-700 transition hover:bg-violet-50"
                  >
                    <Plus className="h-4 w-4" />
                    {t("crm.clients.clientDataPanel.addTrackingRow")}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 px-5 text-sm font-black text-slate-700 transition hover:bg-slate-50"
              >
                {t("crm.common.cancel")}
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(normalizeTrackingFieldValue(draft));
                  setOpen(false);
                }}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#2541F5] px-5 text-sm font-black text-white transition hover:bg-[#2541F5]"
              >
                <Save className="h-4 w-4" />
                {t("crm.clients.clientDataPanel.saveTracking")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function DataFieldShell({
  field,
  wide,
  children,
}: {
  field: ConfiguredClientField;
  wide?: boolean;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();

  return (
    <div className={wide ? "lg:col-span-2" : ""}>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label className="text-sm font-black text-slate-800">
          {field.label}
          {field.required && <span className="mr-1 text-rose-500">*</span>}
        </label>
        <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-black text-violet-700 ring-1 ring-violet-100">
          {getFieldTypeLabel(field.type, t)}
        </span>
      </div>
      {children}
      <p className="mt-2 text-xs font-bold text-slate-400">
        {"{{"}
        {field.key}
        {"}}"}
      </p>
    </div>
  );
}

function inputTypeForField(type: CustomFieldType) {
  if (type === "number") return "number";
  if (type === "date") return "date";
  if (type === "email") return "email";
  if (type === "phone") return "tel";
  if (type === "link") return "url";
  if (type === "file" || type === "image") return "url";
  return "text";
}

function PortalAccessPanel({
  client,
  settings,
  onSave,
  onSendInvite,
}: {
  client: CRMClient;
  settings: PortalAccessSettings;
  onSave: (settings: PortalAccessSettings) => Promise<void>;
  onSendInvite: () => Promise<void>;
}) {
  const { t, i18n } = useTranslation();
  const dir = useLocaleDir();
  const locale = i18n.language || "en";
  const emDash = t("crm.common.emDash");
  const [draft, setDraft] = useState<PortalAccessSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const update = <K extends keyof PortalAccessSettings>(
    key: K,
    value: PortalAccessSettings[K],
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const save = async () => {
    setSaving(true);
    try {
      await onSave(draft);
      alert(t("crm.clients.portal.savedAlert"));
    } finally {
      setSaving(false);
    }
  };

  const sendInvite = async () => {
    setSending(true);
    try {
      await onSendInvite();
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      dir={dir}
      className="rounded-2xl border border-white/80 bg-white p-5 shadow-[0_24px_80px_rgba(15,23,42,0.07)] sm:p-6"
    >
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-50 text-sky-700">
            <LockKeyhole className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800">
              {t("crm.clients.portal.title")}
            </h3>
            <p className="text-sm font-bold text-slate-500">
              {t("crm.clients.portal.subtitle")}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={sendInvite}
            disabled={sending || !draft.loginEmail}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-black text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Mail className="h-4 w-4" />
            {sending ? t("crm.clients.portal.sending") : t("crm.clients.portal.sendInvitation")}
          </button>

          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#2541F5] text-white shadow-lg shadow-slate-200 transition hover:-translate-y-0.5 hover:bg-[#2541F5] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? t("crm.common.saving") : t("crm.clients.portal.savingAccess")}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
          <button
            type="button"
            onClick={() => update("enabled", !draft.enabled)}
            className={[
              "flex w-full items-center justify-between rounded-2xl border p-4 text-start transition",
              draft.enabled
                ? "border-emerald-200 bg-emerald-50"
                : "border-slate-200 bg-white",
            ].join(" ")}
          >
            <div>
              <p className="text-sm font-black text-slate-800">
                {t("crm.clients.portal.privateAccess")}
              </p>
              <p className="mt-1 text-xs font-bold text-slate-500">
                {t("crm.clients.portal.privateAccessHint")}
              </p>
            </div>
            <span
              className={[
                "grid h-7 w-7 place-items-center rounded-full border text-xs font-black",
                draft.enabled
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-slate-300 bg-white text-transparent",
              ].join(" ")}
            >
              ✓
            </span>
          </button>

          <div className="mt-4 grid gap-4">
            <PortalFormField label={t("crm.clients.portal.accessStatus")}>
              <select
                value={draft.status}
                onChange={(event) =>
                  update(
                    "status",
                    event.target.value as PortalAccessSettings["status"],
                  )
                }
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-black text-slate-800 outline-none focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
              >
                <option value="not_invited">{t("crm.common.notInvited")}</option>
                <option value="invited">{t("crm.common.invited")}</option>
                <option value="active">{t("crm.common.active")}</option>
                <option value="paused">{t("crm.common.paused")}</option>
              </select>
            </PortalFormField>

            <PortalFormField label={t("crm.clients.portal.loginEmail")}>
              <input
                type="email"
                value={draft.loginEmail}
                onChange={(event) => update("loginEmail", event.target.value)}
                placeholder={client.email || t("crm.clients.portal.emailPlaceholder")}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-black text-slate-800 outline-none focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
              />
            </PortalFormField>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
          <div className="grid gap-4">
            <PortalFormField label={t("crm.clients.portal.paymentType")}>
              <select
                value={draft.paymentStatus}
                onChange={(event) =>
                  update(
                    "paymentStatus",
                    event.target.value as PortalAccessSettings["paymentStatus"],
                  )
                }
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-black text-slate-800 outline-none focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
              >
                <option value="included">{t("crm.clients.portal.paymentIncluded")}</option>
                <option value="free">{t("crm.clients.portal.paymentFree")}</option>
                <option value="paid">{t("crm.clients.portal.paymentPaid")}</option>
                <option value="unpaid">{t("crm.clients.portal.paymentUnpaid")}</option>
              </select>
            </PortalFormField>

            <PortalFormField label={t("crm.clients.portal.monthlyPrice")}>
              <input
                type="number"
                value={draft.monthlyPrice}
                onChange={(event) => update("monthlyPrice", event.target.value)}
                placeholder="0"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-black text-slate-800 outline-none focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
              />
            </PortalFormField>

            <PortalFormField label={t("crm.clients.portal.enabledPages")}>
              <textarea
                value={draft.pages}
                onChange={(event) => update("pages", event.target.value)}
                placeholder={t("crm.clients.portal.pagesPlaceholder")}
                rows={3}
                className="w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
              />
            </PortalFormField>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50 via-white to-violet-50 p-5">
        <div className="grid gap-3 md:grid-cols-3">
          <SummaryBox label={t("crm.clients.portal.statusSummary")} value={accessStatusLabel(draft.status, t)} />
          <SummaryBox label={t("crm.clients.portal.loginEmail")} value={draft.loginEmail || emDash} />
          <SummaryBox
            label={t("crm.clients.portal.lastInvitation")}
            value={
              draft.lastInviteSentAt
                ? formatDate(draft.lastInviteSentAt, locale, emDash)
                : t("crm.clients.portal.notSent")
            }
          />
        </div>
      </div>
    </section>
  );
}

function PortalFormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-slate-800">
        {label}
      </span>
      {children}
    </label>
  );
}

function SummaryBox({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
      <p className="text-[11px] font-black uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-base font-black text-slate-800">{value}</p>
    </div>
  );
}

function ClientsTable({
  clients,
  selectedIds,
  onToggle,
  onToggleAll,
  onOpen,
  onDelete,
}: {
  clients: CRMClient[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onToggleAll: (checked: boolean) => void;
  onOpen: (client: CRMClient) => void;
  onDelete: (
    client: CRMClient,
    event?: React.MouseEvent<HTMLButtonElement>,
  ) => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[1120px] w-full border-collapse">
        <thead>
          <tr className="border-b border-slate-100 bg-white text-start">
            <th className="w-12 px-4 py-4">
              <input
                type="checkbox"
                checked={selectedIds.length > 0 && selectedIds.length === clients.length}
                onChange={(event) => onToggleAll(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-slate-800 focus:ring-sky-500"
              />
            </th>
            <TableHead>{t("crm.clients.table.customer")}</TableHead>
            <TableHead>{t("crm.clients.table.contactDetails")}</TableHead>
            <TableHead>{t("crm.clients.table.location")}</TableHead>
            <TableHead>{t("crm.clients.table.status")}</TableHead>
            <TableHead>{t("crm.clients.table.appointments")}</TableHead>
            {SHOW_BUSINESS_MINI_SAAS && (
              <TableHead>{t("crm.clients.table.portalAccess")}</TableHead>
            )}
            <TableHead>{t("crm.clients.table.clientData")}</TableHead>
            <TableHead>{t("crm.clients.table.totalSpent")}</TableHead>
            <TableHead align="right">{t("crm.clients.table.actions")}</TableHead>
          </tr>
        </thead>

        <tbody>
          {clients.map((client) => {
            const status = getClientStatus(client);
            const initials = getInitials(client.fullName);
            const portalAccess = getPortalAccessSettings(client, t);
            const dataValues =
              client.customDataValuesCount !== undefined
                ? Number(client.customDataValuesCount) || 0
                : Object.keys(getClientDataValues(client, t)).length;

            return (
              <tr
                key={client._id}
                onClick={() => onOpen(client)}
                data-demo-target={
                  (client.tags || []).includes("demo:yael")
                    ? "crm-client-card-yael"
                    : undefined
                }
                className="group cursor-pointer border-b border-slate-100 transition hover:bg-slate-50/80"
              >
                <td
                  className="px-4 py-4"
                  onClick={(event) => event.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(client._id)}
                    onChange={() => onToggle(client._id)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-800 focus:ring-sky-500"
                  />
                </td>

                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-50 text-xs font-black text-sky-900">
                      {initials || <UserRound className="h-4 w-4" />}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-black text-slate-800">
                        {client.fullName || t("crm.common.unnamedClient")}
                      </p>
                      <p className="truncate text-xs font-semibold text-slate-400">
                        {client.address || t("crm.clients.table.noAddress")}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-4">
                  <div className="space-y-1">
                    {client.phone && (
                      <p className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <Phone className="h-3.5 w-3.5 text-sky-800" />
                        {formatPhone(client.phone)}
                      </p>
                    )}
                    {client.email && (
                      <p className="flex max-w-[170px] items-center gap-2 truncate text-xs font-semibold text-slate-600">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-sky-800" />
                        {client.email}
                      </p>
                    )}
                  </div>
                </td>

                <td className="px-4 py-4">
                  <p className="max-w-[140px] truncate text-xs font-bold text-slate-600">
                    {client.address || t("crm.common.emDash")}
                  </p>
                  <p className="text-xs font-semibold text-slate-400">{t("crm.clients.table.israel")}</p>
                </td>

                <td className="px-4 py-4">
                  <StatusBadge status={status} />
                </td>

                <td className="px-4 py-4 text-center">
                  <p className="text-sm font-black text-slate-900">
                    {client.appointmentsCount ??
                      client.appointments?.length ??
                      0}
                  </p>
                  <p className="text-xs font-semibold text-slate-400">
                    {t("crm.clients.table.customerOnly")}
                  </p>
                </td>

                {SHOW_BUSINESS_MINI_SAAS && (
                  <td className="px-4 py-4">
                    <span
                      className={[
                        "inline-flex rounded-xl px-3 py-1.5 text-xs font-black",
                        portalAccess.enabled
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-50 text-slate-500",
                      ].join(" ")}
                    >
                      {portalAccess.enabled
                        ? accessStatusLabel(portalAccess.status, t)
                        : t("crm.common.off")}
                    </span>
                  </td>
                )}

                <td className="px-4 py-4 text-center">
                  <p className="text-sm font-black text-slate-900">
                    {dataValues}
                  </p>
                  <p className="text-xs font-semibold text-slate-400">{t("crm.clients.table.values")}</p>
                </td>

                <td className="px-4 py-4">
                  <p className="text-sm font-black text-slate-900">
                    {formatCrmMoney(Number(client.totalSpent || 0))}
                  </p>
                </td>

                <td
                  className="px-4 py-4 text-start"
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onOpen(client)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-[#2541F5] hover:text-white"
                      aria-label={t("crm.clients.table.openClient")}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={(event) => onDelete(client, event)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-rose-700 transition hover:bg-rose-600 hover:text-white"
                      aria-label={t("crm.clients.table.deleteClient")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ClientFormPanel({
  mode,
  formClient,
  setFormClient,
  isSaving,
  onCancel,
  onSave,
}: {
  mode: "create" | "edit";
  formClient: ClientFormState;
  setFormClient: React.Dispatch<React.SetStateAction<ClientFormState>>;
  isSaving: boolean;
  onCancel: () => void;
  onSave: () => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="client-edit-sheet">
      <div className="mb-5 flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-sky-700">
            {mode === "create"
              ? t("crm.clients.form.newContact")
              : t("crm.clients.form.editContact")}
          </p>

          <h3 className="mt-1 text-2xl font-black text-slate-800">
            {mode === "create"
              ? t("crm.clients.form.addClient")
              : t("crm.clients.form.editClient")}
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {t("crm.clients.form.subtitle")}
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 transition hover:bg-slate-200"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="client-edit-fields grid gap-4 lg:grid-cols-2">
        <FormField label={t("crm.clients.form.fullName")} required>
          <input
            placeholder={t("crm.clients.form.fullName")}
            value={formClient.fullName}
            onChange={(event) =>
              setFormClient((prev) => ({
                ...prev,
                fullName: event.target.value,
              }))
            }
            className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
          />
        </FormField>

        <FormField label={t("crm.clients.form.phone")} required>
          <input
            placeholder={t("crm.clients.form.phone")}
            value={formClient.phone}
            onChange={(event) =>
              setFormClient((prev) => ({
                ...prev,
                phone: event.target.value,
              }))
            }
            className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
          />
        </FormField>

        <FormField label={t("crm.clients.form.email")}>
          <input
            placeholder={t("crm.clients.form.email")}
            type="email"
            value={formClient.email}
            onChange={(event) =>
              setFormClient((prev) => ({
                ...prev,
                email: event.target.value,
              }))
            }
            className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
          />
        </FormField>

        <FormField label={t("crm.clients.form.address")}>
          <input
            placeholder={t("crm.clients.form.address")}
            value={formClient.address}
            onChange={(event) =>
              setFormClient((prev) => ({
                ...prev,
                address: event.target.value,
              }))
            }
            className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:bg-white focus:ring-4 focus:ring-sky-100"
          />
        </FormField>
      </div>

      <div className="crm-form-bar">
        <p className="crm-unsaved" />
        <div className="crm-form-bar-actions">
        <button
          type="button"
          onClick={onCancel}
          className="crm-cancel"
        >
          {t("crm.common.cancel")}
        </button>

        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="crm-save"
        >
          {isSaving ? t("crm.common.saving") : t("crm.clients.form.saveClient")}
        </button>
        </div>
      </div>
    </div>
  );
}

function HeroMock() {
  return (
    <div className="relative hidden h-44 xl:block">
      <div className="absolute left-10 top-0 h-40 w-72 rounded-3xl border border-white bg-white/70 shadow-[0_24px_60px_rgba(14,165,233,0.16)] backdrop-blur" />
      <div className="absolute left-44 top-12 flex h-24 w-32 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-violet-100 shadow-sm">
        <UserRound className="h-10 w-10 text-sky-700" />
      </div>
      <div className="absolute left-20 top-10 h-28 w-44 rounded-2xl bg-white/85 p-5 shadow-sm ring-1 ring-sky-100 backdrop-blur">
        <div className="h-4 w-24 rounded-full bg-sky-200" />
        <div className="mt-4 h-3 w-32 rounded-full bg-slate-100" />
        <div className="mt-3 h-3 w-24 rounded-full bg-slate-100" />
        <div className="mt-3 h-3 w-28 rounded-full bg-slate-100" />
      </div>
      <div className="absolute right-0 top-9 h-28 w-32 rounded-2xl bg-white/85 p-5 shadow-sm ring-1 ring-violet-100 backdrop-blur">
        <div className="flex h-full items-end gap-3">
          <span className="h-12 w-4 rounded-full bg-sky-200" />
          <span className="h-20 w-4 rounded-full bg-violet-300" />
          <span className="h-10 w-4 rounded-full bg-emerald-200" />
        </div>
      </div>
      <div className="absolute right-[-16px] top-5 grid gap-3">
        {[Phone, Mail, MapPin].map((Icon, index) => (
          <div
            key={index}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sky-700 shadow-sm ring-1 ring-sky-100"
          >
            <Icon className="h-4 w-4" />
          </div>
        ))}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  featured,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ElementType;
  tone: "sky" | "emerald" | "blue" | "amber";
  featured?: boolean;
}) {
  const iconClass =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-600"
      : tone === "amber"
        ? "bg-amber-50 text-amber-600"
        : tone === "blue"
          ? "bg-blue-50 text-blue-600"
          : "bg-sky-50 text-sky-800";

  if (featured) {
    return (
      <div className="crm-kpi bg-gradient-to-br from-[#2541F5] to-[#2563EB] text-white">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-white/80">{label}</h3>
            <p className="text-white">{value}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="crm-kpi">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3>{label}</h3>
          <p>{value}</p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function ToolbarButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-black text-slate-600 transition hover:bg-slate-50">
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

function IconButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

function FilterPill({ label, active, onClick }: { label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "rounded-xl px-4 py-2 text-xs font-black transition",
        active
          ? "bg-[#2541F5] text-white shadow-lg shadow-slate-200"
          : "border border-slate-200 bg-white text-slate-500 hover:bg-slate-50",
      ].join(" ")}
    >
      {label}
    </button>
  );
}

function TableHead({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      className={[
        "px-4 py-4 text-xs font-black text-slate-400",
        align === "right" ? "text-start" : "text-start",
      ].join(" ")}
    >
      {children}
    </th>
  );
}

function StatusBadge({ status }: { status: ClientStatus }) {
  const { t } = useTranslation();
  const className =
    status === "Active"
      ? "bg-emerald-50 text-emerald-700"
      : status === "Customer"
        ? "bg-sky-50 text-sky-800"
        : status === "Prospect"
          ? "bg-blue-50 text-blue-700"
          : "bg-amber-50 text-amber-700";

  return (
    <span
      className={`inline-flex rounded-xl px-3 py-1.5 text-xs font-black ${className}`}
    >
      {getClientStatusLabel(status, t)}
    </span>
  );
}

function EmptyClientsState({ onCreate }: { onCreate: () => void }) {
  const { t } = useTranslation();

  return (
    <div className="crm-empty">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-slate-800 shadow-sm">
        <UsersRound className="h-7 w-7" />
      </div>

      <h4 className="text-xl font-black text-slate-800">{t("crm.clients.emptyTitle")}</h4>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {t("crm.clients.emptyDescription")}
      </p>

      <button
        type="button"
        onClick={onCreate}
        className="mt-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#2541F5] text-white shadow-lg shadow-slate-300 transition hover:-translate-y-0.5 hover:bg-[#2541F5]"
      >
        <Plus className="h-5 w-5" />
        {t("crm.clients.createClient")}
      </button>
    </div>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-slate-800">
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </span>
      {children}
    </label>
  );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getClientStatus(client: CRMClient): ClientStatus {
  const appts = Number(
    client.appointmentsCount ??
      (Array.isArray(client.appointments) ? client.appointments.length : 0)
  );

  if (appts >= 3) return "Customer";
  if (appts >= 1) return "Active";
  if (client.email || client.phone) return "Prospect";
  return "Inactive";
}

function formatPhone(phone: string) {
  if (!phone) return "";
  return phone.replace(/(\d{3})(?=\d)/g, "$1 ").trim();
}

function formatDate(value?: unknown, locale = "en-US", emDash = "—") {
  if (!value) return emDash;

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
}

function accessStatusLabel(
  status: PortalAccessSettings["status"],
  t: TFunction,
) {
  if (status === "active") return t("crm.common.active");
  if (status === "invited") return t("crm.common.invited");
  if (status === "paused") return t("crm.common.paused");
  return t("crm.common.notInvited");
}