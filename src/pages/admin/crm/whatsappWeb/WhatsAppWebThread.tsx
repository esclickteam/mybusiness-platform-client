import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import adminCrmApi from "../../../../api/adminCrmApi";
import { getAdminManagedWhatsAppStatus } from "../../../../api/adminManagedWhatsAppApi";
import { Badge, WHATSAPP_INBOX_STATUS_LABELS } from "../adminCrmLabels";
import { SecondaryButton } from "../AdminCrmUi";
import { WhatsAppMessageBody } from "./WhatsAppMediaBubble";
import { WhatsAppMessageComposer } from "./WhatsAppMessageComposer";
import type { StagedWhatsAppFile } from "./whatsappMedia";
import { WhatsAppWebTicks } from "./WhatsAppWebTicks";
import { useAdminCrmWhatsAppRealtime } from "./useAdminCrmWhatsAppRealtime";
import {
  applyStatusPatch,
  buildMessageFeed,
  connectionBadgeLabel,
  crmConnectionNeedsPin,
  conversationViaDetailLabel,
  managedSenderCanSend,
  formatClock,
  inboundEventMatches,
  mergeMessages,
  normalizeManagedConnectionId,
  templatesForManagedConnection,
  outboundSentViaLabel,
  sendFromPhoneLabel,
  tickKind,
  type PublicWhatsAppMessage,
  type PublicWhatsAppThread,
} from "./whatsAppWebMessages";
import {
  isNearBottom,
  scrollScrollerToBottom,
} from "./whatsAppWebScroll";
import { conversationIdentity } from "./conversationIdentity";
import { useAdminWhatsAppCopy } from "./adminWhatsAppInboxCopy";
import { useRefreshOnOpen } from "./useRefreshOnOpen";

type Template = {
  id: string;
  name: string;
  metaTemplateName?: string;
  language: string;
  languageLabel?: string;
  status: string;
  statusLabel?: string;
  variables: string[];
  buttonVariables?: Array<{
    key: string;
    label?: string;
    buttonIndex?: number;
    buttonText?: string;
    kind?: string;
  }>;
  headerVariables?: string[];
  body?: string;
  prefill?: Record<string, string>;
};

type ThreadConnectionMeta = Pick<
  PublicWhatsAppThread,
  | "managedConnectionId"
  | "phoneNumberId"
  | "businessDisplayPhone"
  | "connectionLabel"
  | "connectionCountry"
  | "connectionFlag"
  | "connectionBadge"
  | "wabaId"
  | "sendFromLabel"
  | "receivedOnLabel"
>;

const CHAT_COLUMN_CLASS =
  "mx-auto flex h-full min-h-0 w-full min-w-0 max-w-[920px] flex-col";

const SEND_FROM_OPTIONS = [
  { id: "IL_MANAGED", flag: "🇮🇱", label: "Israel" },
  { id: "US_MANAGED", flag: "🇺🇸", label: "USA" },
] as const;

function inboundReceivedOnLabel(message: PublicWhatsAppMessage) {
  if (message.receivedOnLabel) return message.receivedOnLabel;
  const id = normalizeManagedConnectionId(message.managedConnectionId);
  const preset = SEND_FROM_OPTIONS.find((row) => row.id === id);
  if (preset) return `${preset.flag} ${preset.label}`;
  if (message.sendFromLabel) return message.sendFromLabel;
  return "";
}

function resolveThreadConnectionId(
  threadConnection?: ThreadConnectionMeta | null,
  initialManagedConnectionId?: string | null,
  data?: any
) {
  return (
    normalizeManagedConnectionId(threadConnection?.managedConnectionId) ||
    normalizeManagedConnectionId(initialManagedConnectionId) ||
    normalizeManagedConnectionId(data?.bizuplyManaged?.thread?.managedConnectionId) ||
    normalizeManagedConnectionId(data?.thread?.managedConnectionId) ||
    ""
  );
}

const CHAT_WALLPAPER_STYLE: React.CSSProperties = {
  backgroundColor: "#efeae2",
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72' viewBox='0 0 72 72'%3E%3Cg fill='%23c9c2b8' fill-opacity='0.22'%3E%3Ccircle cx='8' cy='10' r='1.1'/%3E%3Ccircle cx='40' cy='18' r='1.1'/%3E%3Ccircle cx='22' cy='46' r='1.1'/%3E%3Ccircle cx='58' cy='52' r='1.1'/%3E%3C/g%3E%3C/svg%3E\")",
};

export default function WhatsAppWebThread({
  customerId,
  threadId,
  phone: phoneProp,
  contactName: contactNameProp,
  companyName = "",
  contactPersonName = "",
  contactSaved = false,
  contactId = null,
  whatsappProfileName = "",
  initialManagedConnectionId = null,
  threadConnection = null,
  canSend,
  canTemplates,
  canDemo = true,
  onBanner,
  initialIntent = "message",
  showConnectionCards = false,
  onBack,
  onOpenSendDemo,
  onAddContact,
  onCustomerLinked,
}: {
  customerId?: string | null;
  threadId?: string | null;
  phone?: string | null;
  contactName?: string | null;
  companyName?: string | null;
  contactPersonName?: string | null;
  contactSaved?: boolean;
  contactId?: string | null;
  whatsappProfileName?: string | null;
  initialManagedConnectionId?: string | null;
  threadConnection?: ThreadConnectionMeta | null;
  canSend: boolean;
  canTemplates: boolean;
  canDemo?: boolean;
  onBanner: (msg: string) => void;
  initialIntent?: "message" | "follow_up" | "demo" | "payment";
  showConnectionCards?: boolean;
  onBack?: () => void;
  onAddContact?: () => void;
  onCustomerLinked?: (customerId: string) => void;
  onOpenSendDemo?: (prefill?: {
    managedConnectionId?: string | null;
    phone?: string | null;
    contactName?: string | null;
    connectionCountry?: string | null;
  }) => void;
}) {
  const [resolvedCustomerId, setResolvedCustomerId] = useState<string | null>(null);
  const activeCustomerId = customerId || resolvedCustomerId || null;
  const [data, setData] = useState<any>(null);
  const [messages, setMessages] = useState<PublicWhatsAppMessage[]>([]);
  const [error, setError] = useState("");
  const [intent, setIntent] = useState<"message" | "follow_up" | "demo" | "payment">(
    initialIntent
  );
  const [templateId, setTemplateId] = useState("");
  const [body, setBody] = useState("");
  const [vars, setVars] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState("");
  const [modules, setModules] = useState<string[]>(["dashboard", "crm"]);
  const [paymentPlan, setPaymentPlan] = useState("monthly");
  const [sending, setSending] = useState(false);
  const [resumingAutomation, setResumingAutomation] = useState(false);
  const [stagedFile, setStagedFile] = useState<StagedWhatsAppFile | null>(null);
  const [unseen, setUnseen] = useState(0);
  const [sendFromConnectionId, setSendFromConnectionId] = useState(() =>
    resolveThreadConnectionId(threadConnection, initialManagedConnectionId)
  );
  const [managedConnections, setManagedConnections] = useState<
    Array<{
      connectionId: string;
      ready: boolean;
      sendReady: boolean | null;
      phoneRegistered?: boolean;
      registrationStatus?: string;
      displayPhone?: string;
      label?: string;
      flag?: string;
    }>
  >([
    { connectionId: "IL_MANAGED", ready: true, sendReady: null, flag: "🇮🇱", label: "Israel" },
    { connectionId: "US_MANAGED", ready: true, sendReady: null, flag: "🇺🇸", label: "USA" },
  ]);
  const stickRef = useRef(true);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const lastScrollTopRef = useRef(0);
  const sendingRef = useRef(false);
  const loadGenRef = useRef(0);
  const composerFocusedRef = useRef(false);
  const customerIdRef = useRef(activeCustomerId);
  const onCustomerLinkedRef = useRef(onCustomerLinked);
  useEffect(() => {
    customerIdRef.current = activeCustomerId;
  }, [activeCustomerId]);
  useEffect(() => {
    onCustomerLinkedRef.current = onCustomerLinked;
  }, [onCustomerLinked]);
  useEffect(() => {
    setResolvedCustomerId(null);
  }, [threadId, customerId]);
  const openedScrollKeyRef = useRef("");
  const failedPayloadsRef = useRef(new Map<string, Record<string, unknown>>());
  const { copy, dir } = useAdminWhatsAppCopy();
  const sendFromLockedRef = useRef(
    Boolean(resolveThreadConnectionId(threadConnection, initialManagedConnectionId))
  );

  const sessionOpen = Boolean(data?.bizuplyManaged?.sessionWindowOpen);
  const sender = data?.bizuplyManaged?.sender || {};
  const senderConnectionId = normalizeManagedConnectionId(
    data?.bizuplyManaged?.managedConnectionId
  );
  const threadConnectionId = resolveThreadConnectionId(
    threadConnection,
    initialManagedConnectionId,
    data
  );
  const effectiveSendFromId =
    normalizeManagedConnectionId(sendFromConnectionId) || threadConnectionId;
  const templates: Template[] = templatesForManagedConnection(
    effectiveSendFromId,
    data?.bizuplyManaged?.templates || []
  );
  const selected = templates.find((t) => t.id === templateId);
  const templateNeedsInput = Boolean(
    selected?.variables?.length ||
      selected?.headerVariables?.length ||
      selected?.buttonVariables?.length
  );
  const sendFromRow = useMemo(
    () =>
      managedConnections.find((conn) => conn.connectionId === effectiveSendFromId) ||
      null,
    [managedConnections, effectiveSendFromId]
  );
  const senderScoped =
    !senderConnectionId ||
    !effectiveSendFromId ||
    senderConnectionId === effectiveSendFromId;
  const senderReady = Boolean(senderScoped && managedSenderCanSend(sender));
  const sendFromReady = sendFromRow ? sendFromRow.ready !== false : true;
  const sendFromRegistered = managedSenderCanSend(sendFromRow) || senderReady;
  const needsRegistration = crmConnectionNeedsPin({
    sender,
    senderConnectionId,
    connectionId: effectiveSendFromId,
    row: sendFromRow,
  });
  const composerSendReady =
    !needsRegistration && (sendFromRegistered || sendFromReady);
  const replyLocked = Boolean(threadConnectionId);
  const sendFromMismatch = Boolean(
    threadConnectionId &&
      effectiveSendFromId &&
      threadConnectionId !== effectiveSendFromId
  );
  const linkedCustomerId =
    activeCustomerId ||
    data?.bizuplyManaged?.thread?.adminCustomerId ||
    data?.thread?.adminCustomerId ||
    null;
  const matchPhone =
    phoneProp ||
    data?.bizuplyManaged?.prefill?.phone ||
    data?.bizuplyManaged?.thread?.phone ||
    "";
  const identity = conversationIdentity({
    contactSaved,
    companyName,
    contactPersonName,
    whatsappProfileName:
      whatsappProfileName ||
      data?.thread?.whatsappProfileName ||
      data?.bizuplyManaged?.thread?.whatsappProfileName ||
      "",
    name: contactNameProp || "",
    phone: matchPhone,
  });
  const contactName = identity.person || identity.profileName || identity.title;
  const headerConnection =
    threadConnection ||
    (data?.bizuplyManaged?.thread as ThreadConnectionMeta | undefined) ||
    (data?.thread as ThreadConnectionMeta | undefined) ||
    null;
  const conversationViaLabel =
    conversationViaDetailLabel(headerConnection) ||
    headerConnection?.connectionLabel ||
    headerConnection?.sendFromLabel ||
    connectionBadgeLabel(headerConnection) ||
    "";
  const sendFromMeta = useMemo(() => {
    const row = managedConnections.find(
      (conn) => conn.connectionId === effectiveSendFromId
    );
    const preset = SEND_FROM_OPTIONS.find((opt) => opt.id === effectiveSendFromId);
    const isThreadConn =
      threadConnectionId && threadConnectionId === effectiveSendFromId
        ? headerConnection
        : null;
    return {
      managedConnectionId: effectiveSendFromId,
      connectionFlag:
        row?.flag ||
        isThreadConn?.connectionFlag ||
        preset?.flag ||
        "",
      connectionLabel:
        row?.label ||
        isThreadConn?.connectionLabel ||
        preset?.label ||
        "",
      businessDisplayPhone:
        row?.displayPhone ||
        isThreadConn?.businessDisplayPhone ||
        (effectiveSendFromId === threadConnectionId
          ? headerConnection?.businessDisplayPhone
          : "") ||
        sender.displayPhoneMasked ||
        "",
      sendFromLabel: isThreadConn?.sendFromLabel || "",
    };
  }, [
    managedConnections,
    effectiveSendFromId,
    threadConnectionId,
    headerConnection,
    sender.displayPhoneMasked,
  ]);
  const sendFromLine = sendFromPhoneLabel(sendFromMeta);

  const scrollToBottom = useCallback((smooth = false) => {
    scrollScrollerToBottom(scrollerRef.current, smooth);
  }, []);

  const loadMessages = useCallback(
    async (since?: string) => {
      if (activeCustomerId) {
        const { data: hist } = await adminCrmApi.whatsappMessages(activeCustomerId, {
          since,
          limit: since ? 500 : 500,
        });
        return (hist.messages || []) as PublicWhatsAppMessage[];
      }
      if (threadId) {
        const { data: hist } = await adminCrmApi.whatsappThreadMessages(threadId, {
          since,
          limit: since ? 500 : 500,
        });
        const linkedId = hist.thread?.adminCustomerId
          ? String(hist.thread.adminCustomerId)
          : "";
        if (linkedId) {
          setResolvedCustomerId(linkedId);
          onCustomerLinkedRef.current?.(linkedId);
        }
        if (hist.thread || hist.sessionWindowOpen != null) {
          setData((prev: any) => ({
            ...(prev || {}),
            thread: hist.thread || prev?.thread,
            bizuplyManaged: {
              ...(prev?.bizuplyManaged || {}),
              sessionWindowOpen:
                hist.sessionWindowOpen ?? prev?.bizuplyManaged?.sessionWindowOpen,
              lastInboundAt:
                hist.lastInboundAt ?? prev?.bizuplyManaged?.lastInboundAt,
              thread: {
                ...(prev?.bizuplyManaged?.thread || {}),
                ...(hist.thread || {}),
              },
            },
          }));
        }
        return (hist.messages || []) as PublicWhatsAppMessage[];
      }
      return [];
    },
    [activeCustomerId, threadId]
  );

  const load = useCallback(async () => {
    setError("");
    const requestKey = `${activeCustomerId || ""}:${threadId || ""}`;
    const generation = ++loadGenRef.current;
    try {
      const nextMessages = await loadMessages();
      if (generation !== loadGenRef.current) return;
      setMessages(nextMessages);
      if (activeCustomerId) {
        const connectionId = threadConnectionId || undefined;
        const { data: wa } = await adminCrmApi.whatsapp(activeCustomerId, {
          managedConnectionId: connectionId,
        });
        if (generation !== loadGenRef.current) return;
        setData((prev: any) => ({
          ...wa,
          thread: {
            ...(wa?.thread || {}),
            ...(prev?.thread || {}),
            ...(wa?.bizuplyManaged?.thread || {}),
          },
        }));
        const catalogIds = new Set(
          (wa.bizuplyManaged?.templates || []).map((t: Template) => String(t.id))
        );
        setTemplateId((prev) => (prev && catalogIds.has(prev) ? prev : ""));
        if ((wa.bizuplyManaged?.thread?.unreadCount || 0) > 0) {
          await adminCrmApi.whatsappRead(activeCustomerId).catch(() => null);
        }
      }
      if (openedScrollKeyRef.current !== requestKey) {
        openedScrollKeyRef.current = requestKey;
        stickRef.current = true;
        requestAnimationFrame(() => scrollToBottom(false));
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || "WhatsApp failed to load");
    }
  }, [activeCustomerId, loadMessages, scrollToBottom, threadConnectionId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!activeCustomerId || !effectiveSendFromId) return;
    let cancelled = false;
    setTemplateId("");
    setPreview("");
    setVars({});
    setData((prev: any) =>
      prev?.bizuplyManaged
        ? {
            ...prev,
            bizuplyManaged: { ...prev.bizuplyManaged, templates: [] },
          }
        : prev
    );
    adminCrmApi
      .whatsapp(activeCustomerId, { managedConnectionId: effectiveSendFromId })
      .then(({ data: wa }) => {
        if (cancelled || !wa?.bizuplyManaged) return;
        const rows = templatesForManagedConnection(
          effectiveSendFromId,
          (wa.bizuplyManaged.templates || []) as Template[]
        );
        setData((prev: any) => ({
          ...(prev || {}),
          bizuplyManaged: {
            ...(prev?.bizuplyManaged || {}),
            templates: rows,
            sessionWindowOpen: wa.bizuplyManaged.sessionWindowOpen,
            managedConnectionId: wa.bizuplyManaged.managedConnectionId,
            sender: wa.bizuplyManaged.sender || prev?.bizuplyManaged?.sender,
          },
        }));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [activeCustomerId, effectiveSendFromId]);

  const refreshTemplatesOnOpen = useRefreshOnOpen(async () => {
    if (!activeCustomerId) return;
    const requestedFor = activeCustomerId;
    const { data: wa } = await adminCrmApi.whatsapp(activeCustomerId, {
      managedConnectionId: effectiveSendFromId || threadConnectionId || undefined,
    });
    if (requestedFor !== customerIdRef.current || !wa?.bizuplyManaged) return;
    const rows: Template[] = templatesForManagedConnection(
      effectiveSendFromId,
      wa.bizuplyManaged.templates || []
    );
    setData((prev: any) => ({
      ...(prev || {}),
      bizuplyManaged: {
        ...(prev?.bizuplyManaged || {}),
        templates: rows,
        sessionWindowOpen: wa.bizuplyManaged.sessionWindowOpen,
        lastInboundAt: wa.bizuplyManaged.lastInboundAt,
      },
    }));
    if (templateId && !rows.some((row) => String(row.id) === String(templateId))) {
      setTemplateId("");
      setPreview("");
    }
  });

  useEffect(() => {
    const fromThread = resolveThreadConnectionId(
      threadConnection,
      initialManagedConnectionId
    );
    if (fromThread) {
      sendFromLockedRef.current = true;
      setSendFromConnectionId(fromThread);
      return;
    }
    sendFromLockedRef.current = false;
  }, [
    threadId,
    customerId,
    threadConnection?.managedConnectionId,
    initialManagedConnectionId,
  ]);

  useEffect(() => {
    getAdminManagedWhatsAppStatus()
      .then((st) => {
        const rows = (st.connections || [])
          .filter((conn) => {
            const id = normalizeManagedConnectionId(conn.connectionId);
            return id === "IL_MANAGED" || id === "US_MANAGED";
          })
          .map((conn) => {
            const id = normalizeManagedConnectionId(conn.connectionId);
            const status = String(conn.connectionStatus || "").toUpperCase();
            const ready =
              status === "READY" ||
              status === "CONNECTED" ||
              Boolean(conn.credentialsConfigured);
            const registrationStatus = String(conn.registrationStatus || "");
            const phoneRegistered = Boolean(conn.phoneRegistered);
            const sendReady =
              Boolean(conn.sendReady) ||
              phoneRegistered ||
              registrationStatus.toLowerCase() === "registered" ||
              (Boolean(conn.phoneRegistered) && ready) ||
              (status === "READY" && conn.phoneRegistered !== false);
            const preset = SEND_FROM_OPTIONS.find((opt) => opt.id === id);
            return {
              connectionId: id,
              ready,
              sendReady,
              phoneRegistered,
              registrationStatus,
              displayPhone: String(
                conn.displayPhoneMasked || conn.expectedDisplayPhone || ""
              ).trim(),
              label: preset?.label || conn.label || id,
              flag: String(conn.flag || preset?.flag || "").trim(),
            };
          });
        if (rows.length) setManagedConnections(rows);
        // Never silently force IL when the open thread already pinned a connection.
        if (sendFromLockedRef.current) return;
        const defaultId = normalizeManagedConnectionId(
          st.defaultManagedConnectionId
        );
        if (defaultId === "IL_MANAGED" || defaultId === "US_MANAGED") {
          setSendFromConnectionId((prev) => prev || defaultId);
        }
      })
      .catch(() => null);
  }, []);

  const sendFromOptions = useMemo(() => {
    return SEND_FROM_OPTIONS.map((opt) => {
      const row = managedConnections.find((conn) => conn.connectionId === opt.id);
      const phone =
        row?.displayPhone ||
        (threadConnectionId === opt.id
          ? headerConnection?.businessDisplayPhone || ""
          : "");
      return {
        id: opt.id,
        flag: row?.flag || opt.flag,
        label: row?.label || opt.label,
        phone,
      };
    });
  }, [managedConnections, threadConnectionId, headerConnection?.businessDisplayPhone]);

  useEffect(() => {
    openedScrollKeyRef.current = "";
    setMessages([]);
    setData(null);
    setBody("");
    setTemplateId("");
    setVars({});
    setPreview("");
    setStagedFile(null);
    failedPayloadsRef.current.clear();
  }, [customerId, threadId]);

  useEffect(() => {
    if (!templateId) {
      setVars({});
      setPreview("");
      return;
    }
    if (!selected) return;
    setVars((prev) => ({ ...(selected.prefill || {}), ...prev }));
  }, [templateId]);

  const lastStamp = messages.length
    ? messages[messages.length - 1]?.timestamp
    : null;

  const mappedVars = useMemo(() => {
    const next: Record<string, string> = { ...vars };
    if (selected?.prefill) {
      for (const [k, v] of Object.entries(selected.prefill)) {
        if (!next[k]) next[k] = v;
      }
    }
    return next;
  }, [vars, selected]);

  const matchCtx = {
    customerId: activeCustomerId || null,
    threadId: threadId || null,
    phone: matchPhone,
    managedConnectionId: threadConnectionId || effectiveSendFromId || null,
  };

  useAdminCrmWhatsAppRealtime({
    onMessage: (payload) => {
      if (!inboundEventMatches(payload, matchCtx) || !payload.message) return;
      setMessages((prev) => mergeMessages(prev, payload.message!));
      if (composerFocusedRef.current) return;
      if (stickRef.current) {
        requestAnimationFrame(() => scrollToBottom(false));
        setUnseen(0);
      } else if (payload.message.direction === "inbound") {
        setUnseen((n) => n + 1);
      }
    },
    onStatus: (payload) => {
      if (!inboundEventMatches(payload, matchCtx)) return;
      setMessages((prev) => applyStatusPatch(prev, payload));
    },
    onReconnect: () => {
      const since =
        lastStamp instanceof Date
          ? lastStamp.toISOString()
          : lastStamp
            ? String(lastStamp)
            : undefined;
      loadMessages(since)
        .then((rows) => {
          if (!rows.length) return;
          setMessages((prev) => {
            const next = mergeMessages(prev, rows);
            const added = next.length > prev.length;
            if (added && stickRef.current) {
              requestAnimationFrame(() => scrollToBottom(false));
            }
            return next;
          });
        })
        .catch(() => null);
    },
  });

  async function buildPreview() {
    if (!activeCustomerId || !templateId) {
      setPreview(body);
      return;
    }
    try {
      const { data: res } = await adminCrmApi.whatsappPreview(activeCustomerId, {
        templateId,
        vars: mappedVars,
        intent,
        managedConnectionId: replyLocked
          ? threadConnectionId
          : effectiveSendFromId || threadConnectionId || undefined,
      });
      setPreview(res.preview?.preview || "");
      if (res.preview?.mapped) setVars(res.preview.mapped);
    } catch (err: any) {
      onBanner(err?.response?.data?.error || "תצוגה מקדימה נכשלה");
    }
  }

  async function send() {
    if (!canSend || !activeCustomerId || sendingRef.current) return;
    if (intent === "demo" && !canDemo) {
      onBanner("אין הרשאה לשליחת דמו");
      return;
    }
    const text = String(body || preview || "").trim();
    if (!stagedFile) {
      if (sessionOpen && !templateId && !text) return;
      if (!sessionOpen && !templateId) {
        onBanner("מחוץ לחלון 24 שעות יש לבחור תבנית מאושרת");
        return;
      }
    } else if (!sessionOpen) {
      onBanner("שליחת מדיה זמינה רק בתוך חלון 24 שעות");
      return;
    }

    sendingRef.current = true;
    setSending(true);
    const sendConnectionId = replyLocked
      ? threadConnectionId
      : effectiveSendFromId || threadConnectionId || undefined;
    let sendVars = mappedVars;
    let confirmedPreview = preview;
    if (!stagedFile && templateId && !confirmedPreview) {
      try {
        const { data: res } = await adminCrmApi.whatsappPreview(activeCustomerId, {
          templateId,
          vars: mappedVars,
          intent,
          managedConnectionId: sendConnectionId,
        });
        confirmedPreview = res.preview?.preview || "";
        if (res.preview?.mapped) {
          sendVars = res.preview.mapped;
          setVars(res.preview.mapped);
        }
        setPreview(confirmedPreview);
      } catch (err: any) {
        sendingRef.current = false;
        setSending(false);
        onBanner(err?.response?.data?.error || copy.sendFailed);
        return;
      }
    }
    const clientRequestId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const optimistic: PublicWhatsAppMessage = {
      id: `tmp-${clientRequestId}`,
      direction: "outbound",
      status: "queued",
      timestamp: new Date().toISOString(),
      bodyPreview: stagedFile
        ? stagedFile.filename
        : (templateId ? confirmedPreview : text) || selected?.body || "…",
      messageType: stagedFile?.messageType || "text",
      filename: stagedFile?.filename,
      caption: stagedFile && text ? text : "",
      mimeType: stagedFile?.mimeType,
      mediaSize: stagedFile?.size,
      hasMedia: Boolean(stagedFile),
      kind: templateId ? "template" : "free_form",
      pending: true,
      clientRequestId,
      localPreviewUrl: stagedFile?.previewUrl || "",
    };
    stickRef.current = true;
    const retryPayload = {
      intent,
      templateId: templateId || null,
      body: templateId ? "" : text,
      vars: sendVars,
      preview: confirmedPreview,
      managedConnectionId: sendConnectionId,
      threadId: threadId || undefined,
      stagedFile,
    };
    failedPayloadsRef.current.set(optimistic.id, retryPayload);
    setMessages((prev) => mergeMessages(prev, optimistic));
    requestAnimationFrame(() => scrollToBottom(true));
    try {
      let uploadedMedia: Record<string, unknown> | null = null;
      if (stagedFile) {
        const { data: uploadRes } = await adminCrmApi.whatsappUploadMedia(
          activeCustomerId,
          stagedFile.file
        );
        uploadedMedia = uploadRes.media || null;
        if (!uploadedMedia?.mediaId && !uploadedMedia?.mediaUrl) {
          throw Object.assign(new Error("העלאת המדיה נכשלה — לא התקבל media_id"), {
            response: { data: { error: "העלאת המדיה ל-WhatsApp נכשלה" } },
          });
        }
      }

      const payload: Record<string, unknown> = {
        intent,
        templateId: templateId || null,
        body: templateId ? "" : text,
        vars: sendVars,
        previewConfirmed: Boolean(
          confirmedPreview ||
            (!(selected?.variables || []).length &&
              !(selected?.headerVariables || []).length &&
              !(selected?.buttonVariables || []).length)
        ),
        demoModules: modules,
        paymentPlan,
        managedConnectionId: sendConnectionId,
        threadId: threadId || undefined,
        clientRequestId,
      };
      if (uploadedMedia) {
        payload.mediaType = uploadedMedia.messageType;
        payload.mediaUrl = uploadedMedia.mediaUrl;
        payload.mediaId = uploadedMedia.mediaId;
        payload.filename = uploadedMedia.filename;
        payload.mimeType = uploadedMedia.mimeType;
        payload.mediaSize = uploadedMedia.mediaSize;
        payload.mediaPublicId = uploadedMedia.mediaPublicId;
      }

      const { data: res } = await adminCrmApi.whatsappSend(activeCustomerId, payload);
      if (res.message) {
        failedPayloadsRef.current.delete(optimistic.id);
        setMessages((prev) => {
          const withoutTmp = prev.filter((m) => m.id !== optimistic.id);
          return mergeMessages(withoutTmp, {
            ...res.message,
            clientRequestId,
          });
        });
      } else {
        setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
      }
      onBanner(res.kind === "template" ? copy.templateSent : copy.messageSent);
      setTemplateId("");
      setVars({});
      setPreview("");
      setBody("");
      setStagedFile(null);
      stickRef.current = true;
      requestAnimationFrame(() => scrollToBottom(false));
    } catch (err: any) {
      // Keep template + vars + preview on failure so the user can retry.
      const failureText = err?.response?.data?.error || copy.sendFailed;
      setMessages((prev) =>
        applyStatusPatch(prev, {
          id: optimistic.id,
          status: "failed",
          error: failureText,
        })
      );
      onBanner(failureText);
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  async function retryMessage(messageId: string) {
    const stored = failedPayloadsRef.current.get(messageId);
    if (!stored || !activeCustomerId || sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);
    const clientRequestId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `req-${Date.now()}`;
    try {
      const { data: res } = await adminCrmApi.whatsappSend(activeCustomerId, {
        intent: stored.intent || "message",
        templateId: stored.templateId || null,
        body: stored.body || "",
        vars: stored.vars || {},
        previewConfirmed: true,
        managedConnectionId: stored.managedConnectionId,
        threadId: stored.threadId,
        clientRequestId,
      });
      failedPayloadsRef.current.delete(messageId);
      setMessages((prev) => {
        const without = prev.filter((row) => row.id !== messageId);
        return res.message ? mergeMessages(without, res.message) : without;
      });
      onBanner(res.kind === "template" ? copy.templateSent : copy.messageSent);
    } catch (err: any) {
      const failureText = err?.response?.data?.error || copy.sendFailed;
      setMessages((prev) =>
        applyStatusPatch(prev, {
          id: messageId,
          status: "failed",
          error: failureText,
        })
      );
      onBanner(failureText);
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  const feed = useMemo(() => buildMessageFeed(messages), [messages]);

  if (error) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#efeae2] p-6">
        <p className="font-bold text-rose-700">{error}</p>
        <SecondaryButton onClick={load}>נסה שוב</SecondaryButton>
      </div>
    );
  }

  if (!data && activeCustomerId) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#efeae2] text-sm font-bold text-slate-500">
        {copy.loading}
      </div>
    );
  }

  return (
    <div
      className="flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden"
      dir={dir}
      style={CHAT_WALLPAPER_STYLE}
    >
      <div className={CHAT_COLUMN_CLASS}>
      <header className="flex shrink-0 items-center gap-3 border-b border-black/5 bg-[#f0f2f5] px-3 py-2">
        {onBack ? (
          <button
            type="button"
            className="min-h-11 min-w-11 rounded-full text-lg font-black text-slate-600 lg:hidden"
            onClick={onBack}
            aria-label={copy.back}
          >
            →
          </button>
        ) : null}
        <div className="grid h-10 w-10 place-items-center rounded-full bg-[#dfe5e7] text-sm font-black text-[#54656f]">
          {(contactName || "WA").slice(0, 1)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-black text-[#111b21]">
            {identity.title || copy.conversations}
          </p>
          {identity.person ? (
            <p className="truncate text-[13px] font-bold text-[#111b21]">{identity.person}</p>
          ) : null}
          <p className="truncate text-[12px] font-bold text-[#667781]" dir="ltr">
            {identity.phone || matchPhone || ""}
            {sessionOpen ? ` · ${copy.sessionOpen}` : ` · ${copy.templateRequired}`}
          </p>
          {!contactSaved ? (
            <button
              type="button"
              className="mt-1 text-[12px] font-black text-[#2541F5]"
              onClick={onAddContact}
            >
              {copy.addContact}
            </button>
          ) : null}
          {conversationViaLabel ? (
            <p
              className="mt-0.5 truncate text-[11px] font-bold text-[#54656f]"
              dir="ltr"
              data-testid="whatsapp-conversation-via"
            >
              Conversation via: {conversationViaLabel}
            </p>
          ) : null}
          {data?.bizuplyManaged?.conversation?.active ? (
            <div className="mt-1 flex flex-wrap items-center gap-1">
              <Badge tone="bg-emerald-50 text-emerald-700 border-emerald-200">שיחת WhatsApp פעילה</Badge>
              {data.bizuplyManaged.conversation.status === "waiting_for_staff" ? (
                <Badge tone="bg-amber-50 text-amber-800 border-amber-200">
                  {data.bizuplyManaged.conversation.statusLabel ||
                    WHATSAPP_INBOX_STATUS_LABELS.waiting_for_staff}
                </Badge>
              ) : null}
            </div>
          ) : null}
        </div>
        {linkedCustomerId ? (
          <Link
            className="hidden text-xs font-black text-[#2541F5] sm:inline"
            to={`/admin/crm/customers/${linkedCustomerId}`}
          >
            כרטיס לקוח
          </Link>
        ) : null}
      </header>

      {showConnectionCards ? (
        <div className="shrink-0 border-b border-black/5 bg-white px-3 py-2 text-[11px] font-bold text-slate-500">
          <span className="text-[#2541F5]">Bizuply WhatsApp</span>
          {sender.displayPhoneMasked ? (
            <span dir="ltr"> · {sender.displayPhoneMasked}</span>
          ) : null}
          {" · "}
          {data?.customerConnection?.connected
            ? "יש חיבור עסקי (לא בשימוש לשליחת אדמין)"
            : "אין חיבור WhatsApp של העסק"}
        </div>
      ) : null}

      <div
        ref={scrollerRef}
        className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 py-3 [overflow-anchor:none]"
        onScroll={(e) => {
          const el = e.currentTarget;
          lastScrollTopRef.current = el.scrollTop;
          stickRef.current = isNearBottom(el);
          if (stickRef.current) setUnseen(0);
        }}
      >
        <div className="flex w-full min-w-0 flex-col">
          {!feed.length ? (
            <div className="my-10 text-center text-sm font-bold text-[#667781]">
              אין שיחה עדיין. אפשר להתחיל לשלוח הודעה מכאן.
            </div>
          ) : null}
          {feed.map((item) => {
            if (item.type === "date") {
              return (
                <div key={item.key} className="my-2 flex justify-center">
                  <span className="rounded-lg bg-[#ffffff99] px-3 py-1 text-[12px] font-bold text-[#54656f] shadow-sm">
                    {item.label}
                  </span>
                </div>
              );
            }
            const outbound = item.message.direction !== "inbound";
            const receivedOn = !outbound ? inboundReceivedOnLabel(item.message) : "";
            const sentVia = outbound
              ? outboundSentViaLabel(item.message, headerConnection)
              : "";
            return (
              <div
                key={item.key}
                className={[
                  "flex w-full",
                  outbound ? "justify-end" : "justify-start",
                  item.grouped ? "mt-[2px]" : "mt-2",
                ].join(" ")}
              >
                <div
                  className={[
                    "relative max-w-[65%] rounded-lg px-[9px] pb-[6px] pt-[6px] text-[14.2px] leading-[19px] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]",
                    outbound
                      ? "rounded-ee-none bg-[#d9fdd3] text-[#111b21]"
                      : "rounded-es-none bg-white text-[#111b21]",
                  ].join(" ")}
                >
                  <WhatsAppMessageBody
                    message={item.message}
                    customerId={activeCustomerId}
                    threadId={threadId}
                  />
                  {receivedOn ? (
                    <p className="mt-1 text-[11px] font-bold text-[#667781]">
                      Received on: {receivedOn}
                    </p>
                  ) : null}
                  {sentVia ? (
                    <p
                      className="mt-1 text-[10px] font-bold text-[#667781]"
                      dir="ltr"
                      data-testid="whatsapp-sent-via"
                    >
                      {sentVia}
                    </p>
                  ) : null}
                  {item.message.templateName ? (
                    <p className="mt-1 text-[11px] text-[#667781]">{item.message.templateName}</p>
                  ) : null}
                  {item.message.error ? (
                    <p className="mt-1 text-[11px] font-bold text-rose-700">
                      {copy.sendFailed}: {item.message.error}
                    </p>
                  ) : null}
                  {item.message.status === "failed" ? (
                    <button
                      type="button"
                      className="mt-1 text-[11px] font-black text-[#2541F5]"
                      onClick={() => void retryMessage(item.message.id)}
                    >
                      {copy.retry}
                    </button>
                  ) : null}
                  <span className="mt-1 flex items-center justify-end gap-1 text-[11px] text-[#667781]">
                    <span>{formatClock(item.message.timestamp)}</span>
                    {outbound ? (
                      <>
                        <span>
                          {tickKind(item.message.status) === "failed"
                            ? copy.failed
                            : tickKind(item.message.status) === "read"
                              ? copy.read
                              : tickKind(item.message.status) === "delivered"
                                ? copy.delivered
                                : tickKind(item.message.status) === "sent"
                                  ? copy.sent
                                  : copy.queued}
                        </span>
                        <WhatsAppWebTicks status={item.message.status} />
                      </>
                    ) : null}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        {unseen > 0 ? (
          <button
            type="button"
            className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full bg-white px-3 py-1 text-xs font-black text-[#2541F5] shadow"
            onClick={() => {
              stickRef.current = true;
              setUnseen(0);
              scrollToBottom(true);
            }}
          >
            {unseen} הודעות חדשות
          </button>
        ) : null}
      </div>

      <div className="shrink-0 border-t border-black/5 bg-[#f0f2f5] px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {!canSend ? (
          <p className="mb-2 px-2 text-xs font-bold text-rose-700">אין הרשאה לשלוח WhatsApp.</p>
        ) : null}
        {!activeCustomerId ? (
          <p className="mb-2 px-2 text-xs font-bold text-amber-800">
            השיחה עדיין לא משויכת ללקוח — ניתן לקרוא, לא לשלוח.
          </p>
        ) : null}
        {!composerSendReady && activeCustomerId ? (
          <p className="mb-2 px-2 text-xs font-bold text-rose-700">
            {needsRegistration ? (
              <>
                נדרש רישום PIN ב-
                <Link className="underline" to="/admin/managed-whatsapp">
                  WhatsApp Managed
                </Link>
                {effectiveSendFromId === "US_MANAGED" ? " (USA)" : " (Israel)"}
              </>
            ) : !sendFromReady ? (
              "חיבור USA אינו מחובר — בחר Israel או חבר USA ב-WhatsApp Managed."
            ) : (
              "ערוץ WhatsApp של Bizuply אינו זמין."
            )}
          </p>
        ) : null}

        {activeCustomerId && canSend ? (
          <div className="mb-2 px-1">
            <button
              type="button"
              className="rounded-full bg-white px-3 py-1 text-xs font-black text-[#075E54]"
              disabled={resumingAutomation}
              onClick={() => {
                setResumingAutomation(true);
                setError("");
                void adminCrmApi
                  .resumeSalesAutomation(activeCustomerId)
                  .then(() => {
                    onBanner("האוטומציה ממשיכה מהנקודה האחרונה");
                  })
                  .catch((err: any) => {
                    onBanner(
                      err?.response?.data?.error || "אין אוטומציה מושהית ללקוח הזה"
                    );
                  })
                  .finally(() => setResumingAutomation(false));
              }}
            >
              החזרה לאוטומציה
            </button>
          </div>
        ) : null}

        <div className="mb-2 flex flex-wrap items-center gap-2 px-1">
          <span className="text-xs font-bold text-[#667781]">
            {replyLocked ? copy.replyFrom : copy.sendingFrom}:
          </span>
          <span
            className="text-xs font-black text-[#111b21]"
            dir="ltr"
            data-testid="whatsapp-sending-from"
          >
            {sendFromLine || effectiveSendFromId || "—"}
          </span>
          {activeCustomerId && canSend && !replyLocked ? (
            <select
              className="min-h-9 rounded-full border-none bg-white px-3 text-sm font-bold"
              value={effectiveSendFromId || ""}
              onChange={(e) => {
                sendFromLockedRef.current = true;
                setSendFromConnectionId(e.target.value);
              }}
              dir="ltr"
            >
              {sendFromOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.flag} {opt.label}
                  {opt.phone ? ` · ${opt.phone}` : ""}
                </option>
              ))}
            </select>
          ) : null}
        </div>
        {sendFromMismatch ? (
          <p className="mb-2 px-2 text-xs font-bold text-amber-800">
            Send-from differs from this conversation&apos;s connection (
            {conversationViaLabel || threadConnectionId}
            ). Messages will leave from the selected number.
            {!sessionOpen && !templateId
              ? " Session window is closed on the selected connection — approved template required."
              : ""}
          </p>
        ) : null}
        {!sendFromMismatch && !sessionOpen && !templateId && activeCustomerId && canSend ? (
          <p className="mb-2 px-2 text-xs font-bold text-amber-800">
            Session window closed on this connection — approved template required.
          </p>
        ) : null}

        <div className="mb-2 flex flex-wrap gap-1 px-1">
          <SecondaryButton type="button" className="!min-h-9 !rounded-full !px-3 !text-xs" onClick={() => setIntent("message")}>
            שליחת הודעה
          </SecondaryButton>
          <SecondaryButton type="button" className="!min-h-9 !rounded-full !px-3 !text-xs" onClick={() => setIntent("follow_up")}>
            שליחת מעקב
          </SecondaryButton>
          {canDemo ? (
            <SecondaryButton
              type="button"
              className="!min-h-9 !rounded-full !px-3 !text-xs"
              onClick={() => {
                if (onOpenSendDemo) {
                  onOpenSendDemo({
                    managedConnectionId:
                      threadConnectionId || effectiveSendFromId || null,
                    phone: matchPhone,
                    contactName,
                    connectionCountry:
                      headerConnection?.connectionCountry ||
                      threadConnection?.connectionCountry ||
                      null,
                  });
                  return;
                }
                setIntent("demo");
              }}
            >
              שליחת דמו
            </SecondaryButton>
          ) : null}
          <SecondaryButton type="button" className="!min-h-9 !rounded-full !px-3 !text-xs" onClick={() => setIntent("payment")}>
            קישור תשלום / שדרוג
          </SecondaryButton>
        </div>

        {intent === "demo" && !onOpenSendDemo ? (
          <div className="mb-2 flex flex-wrap gap-2 px-1">
            {(data?.bizuplyManaged?.demoModules || []).map((mod: { key: string; label: string }) => (
              <label key={mod.key} className="flex min-h-9 items-center gap-2 rounded-full border border-purple-100 bg-white px-3 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={modules.includes(mod.key)}
                  onChange={(e) => {
                    setModules((prev) =>
                      e.target.checked ? [...prev, mod.key] : prev.filter((k) => k !== mod.key)
                    );
                  }}
                />
                {mod.label}
              </label>
            ))}
          </div>
        ) : null}
        {intent === "payment" ? (
          <select
            className="mb-2 min-h-10 w-full rounded-full border-none bg-white px-3 text-sm"
            value={paymentPlan}
            onChange={(e) => setPaymentPlan(e.target.value)}
          >
            <option value="monthly">חודשי</option>
            <option value="yearly">שנתי</option>
            <option value="website_only">אתר בלבד</option>
          </select>
        ) : null}

        {canTemplates || templates.length ? (
          <select
            className="mb-2 min-h-10 w-full rounded-full border-none bg-white px-3 text-sm"
            value={templateId}
            onFocus={refreshTemplatesOnOpen}
            onMouseDown={refreshTemplatesOnOpen}
            onChange={(e) => {
              setTemplateId(e.target.value);
              setPreview("");
            }}
          >
            <option value="">{sessionOpen ? copy.freeForm : copy.chooseTemplate}</option>
            {templates.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name} · {tpl.languageLabel || tpl.language}
              </option>
            ))}
          </select>
        ) : null}

        {(selected?.variables?.length ||
          selected?.headerVariables?.length ||
          selected?.buttonVariables?.length) ? (
          <div className="mb-2 space-y-2 px-1">
            {(selected.headerVariables || []).map((key) => (
              <input
                key={`hdr-${key}`}
                className="min-h-10 w-full rounded-2xl border-none bg-white px-3 text-sm"
                placeholder={`HEADER {{${String(key).replace(/^header_/, "")}}}`}
                value={mappedVars[key] || ""}
                onChange={(e) => setVars((prev) => ({ ...prev, [key]: e.target.value }))}
              />
            ))}
            {(selected.variables || []).map((key) => (
              <input
                key={`body-${key}`}
                className="min-h-10 w-full rounded-2xl border-none bg-white px-3 text-sm"
                placeholder={`BODY {{${key}}}`}
                value={mappedVars[key] || ""}
                onChange={(e) => setVars((prev) => ({ ...prev, [key]: e.target.value }))}
              />
            ))}
            {(selected.buttonVariables || []).map((row) => (
              <input
                key={`btn-${row.key}`}
                className="min-h-10 w-full rounded-2xl border-none bg-white px-3 text-sm"
                placeholder={row.label || `כפתור URL · ${row.key}`}
                value={mappedVars[row.key] || ""}
                onChange={(e) =>
                  setVars((prev) => ({ ...prev, [row.key]: e.target.value }))
                }
              />
            ))}
            <SecondaryButton type="button" className="!min-h-9 !text-xs" onClick={buildPreview}>
              תצוגה מקדימה
            </SecondaryButton>
          </div>
        ) : null}

        {preview || (selected?.body && !templateNeedsInput) ? (
          <div className="mb-2 rounded-2xl bg-white px-3 py-2 text-sm whitespace-pre-wrap">
            {preview || selected?.body}
          </div>
        ) : null}

        <WhatsAppMessageComposer
          body={body}
          onBodyChange={setBody}
          disabled={!canSend || !activeCustomerId || !composerSendReady}
          sending={sending}
          sessionOpen={sessionOpen}
          hasTemplate={Boolean(templateId)}
          stagedFile={stagedFile}
          onStageFile={setStagedFile}
          onSend={() => void send()}
          messagePlaceholder={copy.messagePlaceholder}
          templatePlaceholder={copy.templatePlaceholder}
          sendLabel={copy.send}
          onFocusChange={(focused) => {
            composerFocusedRef.current = focused;
          }}
        />
        <p className="mt-1 px-2 text-[11px] font-semibold text-[#8696a0]">
          {sessionOpen ? (
            <>
              <Badge tone="bg-emerald-50 text-emerald-700 border-emerald-200">{copy.freeForm}</Badge>
            </>
          ) : templateId ? (
            copy.templateSendableOutsideWindow
          ) : (
            copy.outsideWindow
          )}
        </p>
      </div>
      </div>
    </div>
  );
}
