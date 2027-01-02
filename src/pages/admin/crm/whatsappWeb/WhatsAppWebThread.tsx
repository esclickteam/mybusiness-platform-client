import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import adminCrmApi from "../../../../api/adminCrmApi";
import { getAdminManagedWhatsAppStatus } from "../../../../api/adminManagedWhatsAppApi";
import { Badge } from "../adminCrmLabels";
import { SecondaryButton } from "../AdminCrmUi";
import { WhatsAppMessageBody } from "./WhatsAppMediaBubble";
import { WhatsAppMessageComposer } from "./WhatsAppMessageComposer";
import type { StagedWhatsAppFile } from "./whatsappMedia";
import { WhatsAppWebTicks } from "./WhatsAppWebTicks";
import { useAdminCrmWhatsAppRealtime } from "./useAdminCrmWhatsAppRealtime";
import {
  applyStatusPatch,
  buildMessageFeed,
  crmConnectionNeedsPin,
  managedSenderCanSend,
  formatClock,
  inboundEventMatches,
  mergeMessages,
  normalizeManagedConnectionId,
  templatesForManagedConnection,
  type PublicWhatsAppMessage,
  type PublicWhatsAppThread,
} from "./whatsAppWebMessages";
import { WhatsAppMessageInfoMenu } from "./WhatsAppMessageInfoMenu";
import { WhatsAppComposerActions } from "./WhatsAppComposerActions";
import {
  INTERNAL_INBOX_CONNECTION_ID,
  INTERNAL_INBOX_DISPLAY_PHONE,
} from "./internalManagedInbox";
import {
  isNearBottom,
  isNearTop,
  preserveScrollerOnResize,
  restoreScrollerAfterPrepend,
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

const CHAT_COLUMN_CLASS = "flex h-full min-h-0 w-full min-w-0 flex-col";
const MESSAGE_PAGE_SIZE = 80;

const SEND_FROM_OPTIONS = [
  { id: INTERNAL_INBOX_CONNECTION_ID, flag: "🇺🇸", label: "USA" },
] as const;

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
  inboxStatus = null,
  onBanner,
  initialIntent = "message",
  showConnectionCards = false,
  onBack,
  onOpenSendDemo,
  onAddContact,
  onOpenContact,
  onCustomerLinked,
  onHandlingModeChange,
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
  inboxStatus?: string | null;
  onBanner: (msg: string) => void;
  initialIntent?: "message" | "follow_up" | "demo" | "payment";
  showConnectionCards?: boolean;
  onBack?: () => void;
  onAddContact?: () => void;
  onOpenContact?: () => void;
  onCustomerLinked?: (customerId: string) => void;
  onHandlingModeChange?: (status: string) => void;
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
  const [sendFromConnectionId, setSendFromConnectionId] = useState(
    INTERNAL_INBOX_CONNECTION_ID
  );
  const [infoMessageId, setInfoMessageId] = useState<string | null>(null);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [retryableIds, setRetryableIds] = useState<Set<string>>(() => new Set());
  const [hasOlder, setHasOlder] = useState(true);
  const loadingOlderRef = useRef(false);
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
    {
      connectionId: INTERNAL_INBOX_CONNECTION_ID,
      ready: true,
      sendReady: null,
      flag: "🇺🇸",
      label: "USA",
      displayPhone: INTERNAL_INBOX_DISPLAY_PHONE,
    },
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
  const conversationStatus =
    data?.bizuplyManaged?.conversation?.status || inboxStatus || "";
  const isManualMode = conversationStatus === "waiting_for_staff";
  const sender = data?.bizuplyManaged?.sender || {};
  const senderConnectionId = normalizeManagedConnectionId(
    data?.bizuplyManaged?.managedConnectionId
  );
  const threadConnectionId = resolveThreadConnectionId(
    threadConnection,
    initialManagedConnectionId,
    data
  );
  const effectiveSendFromId = INTERNAL_INBOX_CONNECTION_ID;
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
  const scrollToBottom = useCallback((smooth = false) => {
    scrollScrollerToBottom(scrollerRef.current, smooth);
  }, []);

  const loadMessages = useCallback(
    async (opts?: { since?: string; before?: string }) => {
      const params = {
        since: opts?.since,
        before: opts?.before,
        limit: MESSAGE_PAGE_SIZE,
      };
      if (activeCustomerId) {
        const { data: hist } = await adminCrmApi.whatsappMessages(activeCustomerId, params);
        return (hist.messages || []) as PublicWhatsAppMessage[];
      }
      if (threadId) {
        const { data: hist } = await adminCrmApi.whatsappThreadMessages(threadId, params);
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
      setHasOlder(nextMessages.length >= MESSAGE_PAGE_SIZE);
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
    sendFromLockedRef.current = true;
    setSendFromConnectionId(INTERNAL_INBOX_CONNECTION_ID);
    if (!fromThread) sendFromLockedRef.current = true;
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
            return id === INTERNAL_INBOX_CONNECTION_ID;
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
        setSendFromConnectionId(INTERNAL_INBOX_CONNECTION_ID);
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    openedScrollKeyRef.current = "";
    setMessages([]);
    setData(null);
    setBody("");
    setTemplateId("");
    setVars({});
    setPreview("");
    setStagedFile(null);
    setHasOlder(true);
    setRetryableIds(new Set());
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
    onThread: (payload) => {
      if (!inboundEventMatches(payload, matchCtx)) return;
      const status = String(payload.thread?.inboxStatus || "").trim();
      if (!status) return;
      setData((prev: any) => ({
        ...(prev || {}),
        bizuplyManaged: {
          ...(prev?.bizuplyManaged || {}),
          conversation: {
            ...(prev?.bizuplyManaged?.conversation || {}),
            status,
            statusLabel: payload.thread?.inboxStatusLabel || "",
          },
        },
      }));
    },
    onReconnect: () => {
      const since =
        lastStamp instanceof Date
          ? lastStamp.toISOString()
          : lastStamp
            ? String(lastStamp)
            : undefined;
      loadMessages({ since })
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

  const loadOlder = useCallback(async () => {
    if (loadingOlderRef.current || !hasOlder) return;
    const oldest = messages[0];
    const before =
      oldest?.timestamp instanceof Date
        ? oldest.timestamp.toISOString()
        : oldest?.timestamp
          ? String(oldest.timestamp)
          : "";
    if (!before) return;
    loadingOlderRef.current = true;
    const el = scrollerRef.current;
    const previousScrollHeight = el?.scrollHeight || 0;
    const previousScrollTop = el?.scrollTop || 0;
    try {
      const rows = await loadMessages({ before });
      if (!rows.length) {
        setHasOlder(false);
        return;
      }
      if (rows.length < MESSAGE_PAGE_SIZE) setHasOlder(false);
      setMessages((prev) => mergeMessages(prev, rows));
      requestAnimationFrame(() => {
        restoreScrollerAfterPrepend(el, previousScrollHeight, previousScrollTop);
      });
    } catch {
      /* keep current window */
    } finally {
      loadingOlderRef.current = false;
    }
  }, [hasOlder, loadMessages, messages]);

  useEffect(() => {
    const onResize = () => {
      const el = scrollerRef.current;
      if (!el) return;
      preserveScrollerOnResize(el, {
        wasNearBottom: stickRef.current,
        previousScrollTop: lastScrollTopRef.current,
      });
    };
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
    };
  }, []);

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
        managedConnectionId: INTERNAL_INBOX_CONNECTION_ID,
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
    const sendConnectionId = INTERNAL_INBOX_CONNECTION_ID;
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
    setRetryableIds((prev) => new Set(prev).add(optimistic.id));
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
        setRetryableIds((prev) => {
          const next = new Set(prev);
          next.delete(optimistic.id);
          return next;
        });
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
      setRetryableIds((prev) => {
        const next = new Set(prev);
        next.delete(messageId);
        return next;
      });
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
      <header className="flex shrink-0 items-center gap-2 border-b border-black/5 bg-[#f0f2f5] px-3 py-2">
        {onBack ? (
          <button
            type="button"
            className="min-h-10 min-w-10 rounded-full text-lg font-black text-slate-600 lg:hidden"
            onClick={onBack}
            aria-label={copy.back}
          >
            →
          </button>
        ) : null}
        {onOpenContact ? (
          <button
            type="button"
            className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-1 py-0.5 text-start hover:bg-black/5"
            data-testid="whatsapp-thread-identity"
            onClick={onOpenContact}
          >
            <div
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#dfe5e7] text-sm font-semibold text-[#54656f]"
              data-testid="whatsapp-thread-avatar"
            >
              {(contactName || "WA").slice(0, 1)}
            </div>
            <div className="min-w-0 flex-1">
              <p
                className="truncate text-[16px] font-semibold leading-5 text-[#111b21]"
                data-testid="whatsapp-thread-title"
              >
                {identity.title || copy.conversations}
              </p>
              <p className="mt-0.5 truncate text-[12px] font-medium text-[#667781]">
                <span dir="ltr">{identity.phone || matchPhone || ""}</span>
              </p>
            </div>
          </button>
        ) : (
          <>
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#dfe5e7] text-sm font-semibold text-[#54656f]">
              {(contactName || "WA").slice(0, 1)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16px] font-semibold leading-5 text-[#111b21]">
                {identity.title || copy.conversations}
              </p>
              <p className="mt-0.5 truncate text-[12px] font-medium text-[#667781]">
                <span dir="ltr">{identity.phone || matchPhone || ""}</span>
              </p>
            </div>
          </>
        )}
        {!contactSaved && onAddContact ? (
          <button
            type="button"
            className="shrink-0 text-[12px] font-black text-[#2541F5]"
            onClick={onAddContact}
          >
            {copy.addContact}
          </button>
        ) : null}
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span
            className={[
              "rounded-full px-2 py-0.5 text-[10px] font-black",
              isManualMode
                ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                : "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
            ].join(" ")}
            data-testid="whatsapp-handling-mode"
          >
            {isManualMode ? copy.filterManual : copy.filterAutomation}
          </span>
          <span className="hidden max-w-[11rem] truncate text-[10px] font-bold text-[#8696a0] sm:inline">
            {sessionOpen ? copy.sessionOpen : copy.templateRequired}
          </span>
        </div>
        {linkedCustomerId ? (
          <Link
            className="hidden text-xs font-black text-[#2541F5] sm:inline"
            to={`/admin/crm/customers/${linkedCustomerId}`}
          >
            {copy.customerCard}
          </Link>
        ) : null}
      </header>

      {showConnectionCards ? (
        <div className="shrink-0 border-b border-black/5 bg-white px-3 py-2 text-[11px] font-bold text-slate-500">
          <span className="text-[#2541F5]">Bizuply WhatsApp</span>
          {" · "}
          {data?.customerConnection?.connected
            ? "יש חיבור עסקי (לא בשימוש לשליחת אדמין)"
            : "אין חיבור WhatsApp של העסק"}
        </div>
      ) : null}

      <div
        ref={scrollerRef}
        className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-3 [overflow-anchor:none]"
        onScroll={(e) => {
          const el = e.currentTarget;
          lastScrollTopRef.current = el.scrollTop;
          stickRef.current = isNearBottom(el);
          if (stickRef.current) setUnseen(0);
          if (isNearTop(el)) void loadOlder();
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
                    "relative max-w-[min(86%,46rem)] rounded-[7.5px] px-2.5 pb-1.5 pt-1.5 text-[15px] leading-[21px] text-[#111b21] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]",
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
                  {item.message.status === "failed" &&
                  retryableIds.has(item.message.id) ? (
                    <button
                      type="button"
                      className="mt-1 text-[11px] font-black text-[#2541F5]"
                      onClick={() => void retryMessage(item.message.id)}
                    >
                      {copy.retry}
                    </button>
                  ) : null}
                  <span className="relative mt-1 flex items-center justify-end gap-1 text-[11px] text-[#667781]">
                    <button
                      type="button"
                      className="rounded px-0.5 hover:bg-black/5"
                      aria-label={copy.messageInfo}
                      onClick={() =>
                        setInfoMessageId((id) =>
                          id === item.message.id ? null : item.message.id
                        )
                      }
                    >
                      {formatClock(item.message.timestamp)}
                    </button>
                    {outbound ? <WhatsAppWebTicks status={item.message.status} /> : null}
                    {infoMessageId === item.message.id ? (
                      <WhatsAppMessageInfoMenu
                        message={item.message}
                        copy={copy}
                        onClose={() => setInfoMessageId(null)}
                        onRetry={
                          item.message.status === "failed" &&
                          retryableIds.has(item.message.id)
                            ? () => void retryMessage(item.message.id)
                            : undefined
                        }
                      />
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
                {" (USA)"}
              </>
            ) : !sendFromReady ? (
              "חיבור USA אינו מחובר — חברו את המספר האמריקאי ב-WhatsApp Managed."
            ) : (
              "ערוץ WhatsApp של Bizuply אינו זמין."
            )}
          </p>
        ) : null}

        <div className="mb-1 flex items-center justify-end gap-2 px-1">
          <div className="relative">
            <button
              type="button"
              className="min-h-8 rounded-full bg-white px-3 text-[11px] font-black text-[#2541F5]"
              onClick={() => setActionsOpen((v) => !v)}
            >
              {copy.actions}
            </button>
            {actionsOpen ? (
              <WhatsAppComposerActions
                copy={copy}
                canDemo={canDemo}
                canResume={Boolean(activeCustomerId && canSend && isManualMode)}
                resuming={resumingAutomation}
                onSelect={setIntent}
                onDemo={() => {
                  if (onOpenSendDemo) {
                    onOpenSendDemo({
                      managedConnectionId: INTERNAL_INBOX_CONNECTION_ID,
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
                onResume={() => {
                  if (!activeCustomerId) return;
                  setResumingAutomation(true);
                  void adminCrmApi
                    .resumeSalesAutomation(activeCustomerId)
                    .then(() => {
                      onBanner("האוטומציה ממשיכה מהנקודה האחרונה");
                      onHandlingModeChange?.("active");
                      setData((prev: any) => ({
                        ...(prev || {}),
                        bizuplyManaged: {
                          ...(prev?.bizuplyManaged || {}),
                          conversation: {
                            ...(prev?.bizuplyManaged?.conversation || {}),
                            status: "active",
                          },
                        },
                      }));
                    })
                    .catch((err: any) =>
                      onBanner(
                        err?.response?.data?.error || "אין אוטומציה מושהית ללקוח הזה"
                      )
                    )
                    .finally(() => setResumingAutomation(false));
                }}
                onClose={() => setActionsOpen(false)}
              />
            ) : null}
          </div>
        </div>
        {!sessionOpen && !templateId && activeCustomerId && canSend ? (
          <p className="mb-2 px-2 text-[11px] font-bold text-amber-800">
            {copy.outsideWindow}
          </p>
        ) : null}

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
