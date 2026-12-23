import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getIntlLocale, getTextDirection } from "../../../../i18n/localeUtils";
import { toast } from "react-toastify";
import { demoToastSuccess } from "../../../../guidedDemo/demoToast";
import { Loader2, Phone, Search, Send, Trash2 } from "lucide-react";
import { useAuth } from "../../../../context/AuthContext";
import { getWhatsAppNumberSummary } from "../../../../api/whatsappApiPortal";
import { useWhatsAppInboxLive } from "../crmpages/useWhatsAppInboxLive";
import {
  matchInboxConversation,
  whatsappHubComposePath,
  whatsappHubTemplatesPath,
} from "../crmpages/crmWhatsApp";
import "./whatsappInbox.css";
import {
  conversationInitials,
  conversationSessionOpen,
  conversationUnreadCount,
  filterInboxConversations,
  inboxSalesActions,
  type InboxListFilter,
} from "./whatsappInboxView";
import {
  clearWhatsAppConversation,
  createWhatsAppQuickReply,
  deleteWhatsAppQuickReply,
  getWhatsAppStatus,
  listWhatsAppConversationMessages,
  listWhatsAppConversations,
  listWhatsAppQuickReplies,
  replyWhatsAppConversation,
  saveWhatsAppConversationDesk,
  type WhatsAppConnection,
  type WhatsAppConversation,
  type WhatsAppMessageLog,
  type WhatsAppQuickReply,
} from "../../../../api/whatsappApi";
import { fetchAgents } from "../crmpages/workspace/crmWorkspaceApi";
import { pauseSalesAutomation, resumeSalesAutomation } from "../../../../api/automationWorkflowApi";
import { btnSecondary, cardBase } from "../../../../styles/bizuplyUi";
import { WhatsAppActionButtons, WhatsAppFormattedBody } from "../../../../utils/whatsappMessageFormat";
import GuidedDemoSandboxButton from "../../../../guidedDemo/GuidedDemoSandboxButton";
import WhatsAppCoexistenceStatusCard from "./WhatsAppCoexistenceStatusCard";
import { isGuidedDemoActive } from "../../../../guidedDemo/sessionStore";

type OutletCtx = { businessId?: string | null };

type SenderNumber = { phoneNumberId: string; displayPhoneNumber: string };

function statusClass(status: string) {
  if (status === "sent" || status === "delivered" || status === "read" || status === "received") {
    return "bg-emerald-50 text-emerald-700";
  }
  if (status === "failed") return "bg-rose-50 text-rose-700";
  if (status === "sending") return "animate-pulse bg-amber-50 text-amber-700";
  return "bg-slate-100 text-slate-600";
}

export default function WhatsAppInboxTab({
  businessId: businessIdProp,
  embed = "hub",
}: {
  businessId?: string | null;
  embed?: "hub" | "crm";
} = {}) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const outlet = useOutletContext<OutletCtx | undefined>();
  const businessId = businessIdProp || outlet?.businessId || null;
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState<WhatsAppConversation[]>(
    []
  );
  const [selectedPhone, setSelectedPhone] = useState("");
  const [messages, setMessages] = useState<WhatsAppMessageLog[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messagesReadyFor, setMessagesReadyFor] = useState("");
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [resuming, setResuming] = useState(false);
  const [pausing, setPausing] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [query, setQuery] = useState("");
  const [listFilter, setListFilter] = useState<InboxListFilter>("all");
  const [agents, setAgents] = useState<Array<{ _id: string; name?: string }>>([]);
  const [quickReplies, setQuickReplies] = useState<WhatsAppQuickReply[]>([]);
  const [quickTitle, setQuickTitle] = useState("");
  const [tagDraft, setTagDraft] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [savingDesk, setSavingDesk] = useState(false);
  const [senderNumbers, setSenderNumbers] = useState<SenderNumber[]>([]);
  const [senderPhoneNumberId, setSenderPhoneNumberId] = useState("");
  const [connection, setConnection] = useState<WhatsAppConnection | null>(null);
  const notePhone = useRef("");
  const selectedPhoneRef = useRef("");
  const currentUserId = String((user as { _id?: string; id?: string } | null)?._id || (user as { id?: string } | null)?.id || "");

  const applyDesk = (
    phone: string,
    desk: Pick<WhatsAppConversation, "assignedToUserId" | "assignedToName" | "tags" | "note">
  ) => {
    setConversations((rows) =>
      rows.map((row) => (row.phone === phone ? { ...row, ...desk } : row))
    );
  };

  const saveDesk = async (
    phone: string,
    payload: { assignedToUserId?: string | null; tags?: string[]; note?: string }
  ) => {
    if (!businessId) return;
    setSavingDesk(true);
    try {
      const desk = await saveWhatsAppConversationDesk(businessId, phone, payload);
      applyDesk(phone, desk);
    } catch (error: any) {
      toast.error(error?.response?.data?.error || t("whatsapp.errors.replyFailed"));
    } finally {
      setSavingDesk(false);
    }
  };

  const loadConversations = useCallback(async (silent = false) => {
    if (!businessId) return;
    if (!silent) setLoading(true);
    try {
      const rows = await listWhatsAppConversations(businessId);
      setConversations(rows);
      setSelectedPhone((current) => {
        const matched = matchInboxConversation(rows, {
          phone: searchParams.get("phone") || "",
          leadId: searchParams.get("leadId") || "",
          clientId: searchParams.get("clientId") || "",
        });
        if (matched?.phone) return matched.phone;
        if (current) return current;
        const sarah = rows.find((row) => String(row.phone || "").replace(/\D/g, "").endsWith("525550199"));
        return (isGuidedDemoActive() && sarah?.phone) || rows[0]?.phone || "";
      });
    } catch (error: any) {
      const code = error?.response?.data?.code;
      toast.error(
        code === "DEMO_SIDE_EFFECT_BLOCKED"
          ? t("leftover.guided.actionBlocked", "This action is not available in the demo.")
          : t("whatsapp.errors.loadInbox")
      );
    } finally {
      if (!silent) setLoading(false);
    }
  }, [businessId, searchParams, t]);

  useEffect(() => {
    selectedPhoneRef.current = selectedPhone;
  }, [selectedPhone]);

  const onInboxLive = useCallback(() => {
    void loadConversations(true);
    const phone = selectedPhoneRef.current;
    if (phone && businessId) {
      void listWhatsAppConversationMessages(businessId, phone).then(setMessages);
    }
  }, [businessId, loadConversations]);

  useWhatsAppInboxLive(businessId, onInboxLive);

  useEffect(() => {
    const matched = matchInboxConversation(conversations, {
      phone: searchParams.get("phone") || "",
      leadId: searchParams.get("leadId") || "",
      clientId: searchParams.get("clientId") || "",
    });
    if (matched?.phone) setSelectedPhone(matched.phone);
  }, [searchParams, conversations]);

  useEffect(() => {
    loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessId]);

  useEffect(() => {
    if (!businessId) return;
    let cancelled = false;
    (async () => {
      try {
        const [agentRows, replies, status, numbers] = await Promise.all([
          fetchAgents().catch(() => []),
          listWhatsAppQuickReplies(businessId).catch(() => []),
          getWhatsAppStatus(businessId, { cached: true }).catch(() => null),
          getWhatsAppNumberSummary(businessId).catch(() => null),
        ]);
        if (cancelled) return;
        setAgents(agentRows);
        setQuickReplies(replies);
        if (status) setConnection(status);
        const extras = (numbers?.numbers || []).map((row) => ({
          phoneNumberId: row.phoneNumberId,
          displayPhoneNumber: row.displayPhoneNumber || row.phoneNumberId,
        }));
        const primary =
          status?.phoneNumberId
            ? [
                {
                  phoneNumberId: status.phoneNumberId,
                  displayPhoneNumber:
                    status.displayPhoneNumber || status.phoneNumberId,
                },
              ]
            : [];
        const merged = [...primary, ...extras].filter(
          (row, index, list) =>
            list.findIndex((item) => item.phoneNumberId === row.phoneNumberId) === index
        );
        setSenderNumbers(merged);
        setSenderPhoneNumberId((current) => current || merged[0]?.phoneNumberId || "");
      } catch {
        if (!cancelled) {
          setAgents([]);
          setQuickReplies([]);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [businessId]);

  useEffect(() => {
    if (!businessId || !selectedPhone) {
      setMessages([]);
      setMessagesReadyFor("");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        setLoadingMessages(true);
        const rows = await listWhatsAppConversationMessages(
          businessId,
          selectedPhone
        );
        if (!cancelled) {
          setMessages(rows);
          setMessagesReadyFor(selectedPhone);
          setConversations((current) =>
            current.map((row) =>
              row.phone === selectedPhone
                ? { ...row, agentUnreadCount: 0, unreadCount: row.metaUnreadCount }
                : row
            )
          );
          window.dispatchEvent(new CustomEvent("biz:whatsapp-agent-unread-refresh"));
        }
      } catch (error: any) {
        if (!cancelled) {
          setMessages([]);
          setMessagesReadyFor(selectedPhone);
        }
        toast.error(
          error?.response?.data?.error || t("whatsapp.errors.loadInbox")
        );
      } finally {
        if (!cancelled) setLoadingMessages(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [businessId, selectedPhone, t]);

  const handleReply = async () => {
    if (!businessId || !selectedPhone || !reply.trim()) return;
    try {
      setSending(true);
      const result = await replyWhatsAppConversation(
        businessId,
        selectedPhone,
        { body: reply.trim() }
      );
      if (!result?.providerMessageId && !result?.demoSafe) {
        toast.error(t("whatsapp.errors.replyFailed"));
        return;
      }
      setReply("");
      if ((result?.demoSafe || result?.dryRun) && result.log) {
        const optimistic = { ...result.log, status: "sending" };
        const followUp = result.followUp;
        setMessages((prev) => [...prev, optimistic]);
        if (followUp) {
          window.setTimeout(() => {
            setMessages((prev) => (prev.some((row) => row._id === followUp._id) ? prev : [...prev, followUp]));
          }, 900);
        }
        const id = optimistic._id;
        window.setTimeout(() => {
          setMessages((prev) =>
            prev.map((row) => (row._id === id ? { ...row, status: "sent" } : row))
          );
        }, 450);
        window.setTimeout(() => {
          setMessages((prev) =>
            prev.map((row) =>
              row._id === id ? { ...row, status: "delivered" } : row
            )
          );
        }, 1000);
        window.setTimeout(() => {
          setMessages((prev) =>
            prev.map((row) => (row._id === id ? { ...row, status: "read" } : row))
          );
        }, 1600);
      }
      const rows = await listWhatsAppConversationMessages(
        businessId,
        selectedPhone
      );
      if (!result?.demoSafe && !result?.dryRun) setMessages(rows);
      await loadConversations();
      const replyMessage = result?.demoSafe || result?.dryRun
        ? t(
            "whatsapp.inbox.demoReplySent",
            "Demo message saved. It was not sent to a real customer."
          )
        : t("whatsapp.inbox.replySent");
      if (result?.demoSafe) demoToastSuccess(replyMessage);
      else toast.success(replyMessage);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.code === "SESSION_CLOSED"
          ? t("whatsapp.inbox.windowClosed")
          : error?.response?.data?.code === "DEMO_SIDE_EFFECT_BLOCKED"
          ? t("leftover.guided.actionBlocked", "This action is not available in the demo.")
          : t("whatsapp.errors.replyFailed")
      );
    } finally {
      setSending(false);
    }
  };

  const handleClearConversation = async () => {
    if (!businessId || !selectedPhone) return;
    if (!window.confirm(t("whatsapp.inbox.confirmClear"))) return;
    try {
      setClearing(true);
      await clearWhatsAppConversation(businessId, selectedPhone);
      setMessages([]);
      setReply("");
      const rows = await listWhatsAppConversations(businessId);
      setConversations(rows);
      setSelectedPhone(rows[0]?.phone || "");
      toast.success(t("whatsapp.inbox.cleared"));
    } catch (error: any) {
      toast.error(
        error?.response?.data?.error || t("whatsapp.errors.clearConversation")
      );
    } finally {
      setClearing(false);
    }
  };

  useEffect(() => {
    if (notePhone.current === selectedPhone) return;
    const row = conversations.find((conversation) => conversation.phone === selectedPhone);
    if (!row && loading) return;
    notePhone.current = selectedPhone;
    setNoteDraft(row?.note || "");
    setTagDraft("");
  }, [selectedPhone, conversations, loading]);

  if (loading) {
    return (
      <div className={`${cardBase} flex items-center justify-center gap-2 p-10`} data-demo-loading="true">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
        <span className="text-sm font-semibold text-slate-600">
          {t("whatsapp.loading")}
        </span>
      </div>
    );
  }

  const selected =
    conversations.find((conversation) => conversation.phone === selectedPhone) || null;
  const leadHref =
    businessId && selected?.leadId
      ? `/business/${businessId}/dashboard/crm/leads?leadId=${encodeURIComponent(selected.leadId)}`
      : "";
  const clientHref =
    businessId && selected?.crmClientId
      ? `/business/${businessId}/dashboard/crm/clients?clientId=${encodeURIComponent(selected.crmClientId)}`
      : "";
  const templatesHref = businessId ? whatsappHubTemplatesPath(businessId) : "../templates";
  const composeHref = businessId ? whatsappHubComposePath(businessId) : "../messages/compose";
  const visibleConversations = filterInboxConversations(
    conversations,
    listFilter,
    query,
    currentUserId
  );
  const filters: InboxListFilter[] = ["all", "unread", "leads", "customers", "assigned"];
  const sessionOpen = selected ? conversationSessionOpen(selected) : false;
  const locale = getIntlLocale(i18n.language);
  const sessionClosesLabel = selected?.sessionClosesAt
    ? new Date(selected.sessionClosesAt).toLocaleString(locale, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div
      className="wa-inbox"
      dir={getTextDirection(i18n.language)}
      data-demo-target="whatsapp-inbox"
      data-testid="whatsapp-module-inbox"
      data-embed={embed}
    >
      <section className="wa-inbox__list">
        <div className="px-3 pt-3">
          <WhatsAppCoexistenceStatusCard
            status={connection?.coexistence}
            copy={{
              title: t("whatsapp.settings.coexistence.connectedTitle"),
              body: t("whatsapp.settings.coexistence.connectedBody"),
              syncContacts: t("whatsapp.settings.coexistence.syncContacts"),
              syncHistory: t("whatsapp.settings.coexistence.syncHistory"),
              conversations: t("whatsapp.settings.coexistence.importedConversations"),
              contacts: t("whatsapp.settings.coexistence.importedContacts"),
              messages: t("whatsapp.settings.coexistence.importedMessages"),
              echoes: t("whatsapp.settings.coexistence.echoMessages"),
              unmatched: t("whatsapp.settings.coexistence.unmatchedNote"),
              webhook: t("whatsapp.settings.coexistence.lastWebhook"),
              permissionHint: t("whatsapp.settings.coexistence.permissionHint"),
            }}
          />
        </div>
        <label className="wa-inbox__search">
          <Search size={15} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("whatsapp.inbox.search", "Search conversations")}
            aria-label={t("whatsapp.inbox.search", "Search conversations")}
          />
        </label>
        <div className="wa-inbox__filters">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`wa-inbox__filter${listFilter === filter ? " is-on" : ""}`}
              onClick={() => setListFilter(filter)}
            >
              {t(`whatsapp.inbox.filters.${filter}`)}
            </button>
          ))}
        </div>
        <div className="wa-inbox__rows">
          {visibleConversations.length === 0 ? (
            <p className="wa-inbox__empty px-4 py-12 text-center">
              {t("whatsapp.inbox.empty")}
            </p>
          ) : (
            visibleConversations.map((conv) => {
              const unread = conversationUnreadCount(conv);
              return (
              <button
                key={conv.phone}
                type="button"
                data-demo-target={String(conv.phone || "").replace(/\D/g, "").endsWith("525550199") ? "whatsapp-thread-sarah" : undefined}
                onClick={() => setSelectedPhone(conv.phone)}
                className={`wa-inbox__row${selectedPhone === conv.phone ? " is-on" : ""}${unread ? " is-unread" : ""}`}
              >
                <span className="wa-inbox__avatar">
                  {conversationInitials(conv)}
                  {unread ? <span className="wa-inbox__unread">{unread}</span> : null}
                </span>
                <span className="min-w-0">
                  <span className="wa-inbox__name" dir={conv.recipientName ? undefined : "ltr"}>
                    {conv.recipientName || conv.phone}
                  </span>
                  <span className="wa-inbox__preview">{conv.lastBody || "הודעה ללא תוכן זמין"}</span>
                </span>
                <span className="wa-inbox__time">
                  {conv.lastMessageAt
                    ? new Date(conv.lastMessageAt).toLocaleTimeString(i18n.language, {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : ""}
                </span>
              </button>
              );
            })
          )}
        </div>
      </section>

      <section className="wa-inbox__thread">
        <div className="wa-inbox__head">
          <div className="min-w-0">
            <h3 className="text-base font-black text-slate-900">
              {selectedPhone
                ? conversations.find((c) => c.phone === selectedPhone)
                    ?.recipientName || selectedPhone
                : t("whatsapp.inbox.selectConversation")}
            </h3>
            {selectedPhone && (
              <p className="wa-inbox__phone" dir="ltr">
                {selectedPhone}
              </p>
            )}
            {leadHref ? (
              <Link
                to={leadHref}
                className="wa-inbox__link"
              >
                {t("whatsapp.inbox.openLead")}
              </Link>
            ) : null}
            {clientHref ? (
              <Link to={clientHref} className="wa-inbox__link">
                {t("whatsapp.inbox.openClient", "Open client")}
              </Link>
            ) : null}
          </div>
          {selectedPhone && !isGuidedDemoActive() && (
            <button
              type="button"
              className={btnSecondary}
              disabled={clearing}
              onClick={() => {
                void handleClearConversation();
              }}
            >
              {clearing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              {clearing
                ? t("whatsapp.inbox.clearing")
                : t("whatsapp.inbox.clearConversation")}
            </button>
          )}
        </div>

        <div className="wa-inbox__messages">
          {loadingMessages || (selectedPhone && messagesReadyFor !== selectedPhone) ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("whatsapp.loading")}
            </div>
          ) : messages.length === 0 ? (
            <p className="py-10 text-center text-sm font-medium text-slate-500">
              {t("whatsapp.inbox.noMessages")}
            </p>
          ) : (
            messages.map((msg, index) => {
              const outbound = msg.direction !== "inbound";
              const firstOutbound = outbound && messages.findIndex((item) => item.direction !== "inbound") === index;
              const mediaUrl = msg.mediaUrl || "";
              const isImage =
                msg.messageType === "image" ||
                String(msg.mimeType || "").startsWith("image/");
              return (
                <div
                  key={msg._id}
                  data-wa-message={msg.direction || "outbound"}
                  data-demo-target={firstOutbound ? "whatsapp-auto-message" : undefined}
                  className={`wa-inbox__bubble${outbound ? " is-out" : " is-in"}`}
                >
                  {isImage && mediaUrl ? (
                    <img
                      src={mediaUrl}
                      alt={msg.caption || msg.filename || "WhatsApp image"}
                      className="mb-2 max-h-48 rounded-lg"
                    />
                  ) : null}
                  {msg.messageType === "document" ? (
                    <p className="mb-1 text-xs font-black text-slate-600" dir="ltr">
                      {msg.filename || "document"}
                    </p>
                  ) : null}
                  <WhatsAppFormattedBody
                    text={
                      msg.body ||
                      (msg.messageType === "interactive" ? "" : msg.caption) ||
                      (mediaUrl ? "" : "הודעה ללא תוכן זמין")
                    }
                  />
                  <WhatsAppActionButtons
                    buttons={
                      msg.interactiveButtons?.length
                        ? msg.interactiveButtons
                        : msg.messageType === "interactive" && msg.caption
                          ? String(msg.caption).split("|").filter(Boolean)
                          : []
                    }
                  />
                  {msg.templateName ? (
                    <p className="mt-1 text-[11px] font-bold text-slate-500">{msg.templateName}</p>
                  ) : null}
                  <div className="wa-inbox__meta">
                    <span>
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleString()
                        : ""}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 ${statusClass(msg.status)}`}
                    >
                      {t(`whatsapp.history.status.${msg.status}`, {
                        defaultValue: msg.status,
                      })}
                    </span>
                    {msg.providerMessageId && !String(msg.providerMessageId).startsWith("wamid.demo") && (
                      <span className="font-mono" dir="ltr">
                        {msg.providerMessageId}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="wa-inbox__composer-wrap">
          <GuidedDemoSandboxButton
            target="whatsapp-demo-send"
            className="mb-3 w-full rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-black text-amber-900"
          >
            {t(
              "leftover.waInbox.demoSend",
              "Send a demo message — it is not sent to a real customer"
            )}
          </GuidedDemoSandboxButton>
          {selected?.leadId && businessId && inboxSalesActions(selected).showResume ? (
            <button
              type="button"
              className="mb-2 text-xs font-bold text-[#075E54]"
              disabled={resuming}
              onClick={() => {
                setResuming(true);
                void resumeSalesAutomation(businessId, selected.leadId || "")
                  .then(() => {
                    toast.success(t("whatsapp.inbox.automationResumed", "השיחה חזרה לטיפול האוטומציה"));
                    setConversations((rows) =>
                      rows.map((row) =>
                        row.phone === selected.phone
                          ? {
                              ...row,
                              salesAutomation: {
                                state: "waiting",
                                paused: false,
                                active: true,
                                executionId: row.salesAutomation?.executionId || "",
                              },
                            }
                          : row
                      )
                    );
                  })
                  .catch(() => {
                    toast.error(t("whatsapp.inbox.automationResumeFailed", "אין אוטומציה מושהית בשיחה הזו"));
                  })
                  .finally(() => setResuming(false));
              }}
            >
              {t("whatsapp.inbox.resumeAutomation", "החזרה לאוטומציה")}
            </button>
          ) : null}
          {selected?.leadId && businessId && inboxSalesActions(selected).showActive ? (
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-black text-emerald-700">
                {t("whatsapp.inbox.automationActive", "אוטומציה פעילה")}
              </span>
              <button
                type="button"
                className="text-xs font-bold text-[#075E54] underline"
                disabled={pausing}
                onClick={() => {
                  setPausing(true);
                  void pauseSalesAutomation(businessId, selected.leadId || "")
                    .then(() => {
                      toast.success(t("whatsapp.inbox.automationPaused", "השיחה הועברה לטיפול ידני"));
                      setConversations((rows) =>
                        rows.map((row) =>
                          row.phone === selected.phone
                            ? {
                                ...row,
                                salesAutomation: {
                                  state: "paused",
                                  paused: true,
                                  active: false,
                                  executionId: row.salesAutomation?.executionId || "",
                                },
                              }
                            : row
                        )
                      );
                    })
                    .catch(() => {
                      toast.error(t("whatsapp.inbox.automationPauseFailed", "אין אוטומציה פעילה להשהיה בשיחה הזו"));
                    })
                    .finally(() => setPausing(false));
                }}
              >
                {t("whatsapp.inbox.pauseAutomation", "העברה לטיפול ידני")}
              </button>
            </div>
          ) : null}
          <p className={`wa-inbox__window ${sessionOpen ? "is-open" : "is-closed"}`}>
            {sessionOpen
              ? t("whatsapp.inbox.windowOpen", { time: sessionClosesLabel })
              : t("whatsapp.inbox.windowClosed")}
          </p>
          {senderNumbers.length ? (
            <label className="wa-inbox__field mb-2 block">
              <span>{t("whatsapp.inbox.senderNumber", "Sending number")}</span>
              <select
                value={senderPhoneNumberId}
                onChange={(event) => setSenderPhoneNumberId(event.target.value)}
              >
                {senderNumbers.map((number) => (
                  <option key={number.phoneNumberId} value={number.phoneNumberId}>
                    {number.displayPhoneNumber}
                  </option>
                ))}
              </select>
              <Link to={templatesHref} className="wa-inbox__link mt-1 inline-block">
                {t("whatsapp.inbox.templatesForNumber", "Templates for this number")}
              </Link>
            </label>
          ) : null}
          {!sessionOpen && selected ? (
            <Link to={composeHref} className="wa-inbox__window-link">
              {t("whatsapp.inbox.windowClosedAction")}
            </Link>
          ) : null}
          {quickReplies.length ? (
            <div className="wa-inbox__quick">
              {quickReplies.map((item) => (
                <div key={item._id} className="wa-inbox__quick-chip">
                  <button
                    type="button"
                    disabled={!sessionOpen}
                    onClick={() => setReply(item.body)}
                  >
                    {item.title}
                  </button>
                  <button
                    type="button"
                    aria-label={t("whatsapp.templates.delete", "Delete")}
                    onClick={() => {
                      if (!businessId) return;
                      void deleteWhatsAppQuickReply(businessId, item._id).then(() => {
                        setQuickReplies((rows) => rows.filter((row) => row._id !== item._id));
                      });
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          ) : null}
          <div className="wa-inbox__composer">
            <input
              value={reply}
              disabled={!selectedPhone || sending || !sessionOpen}
              onChange={(e) => setReply(e.target.value)}
              placeholder={
                sessionOpen
                  ? t("whatsapp.inbox.replyPlaceholder")
                  : t("whatsapp.inbox.windowClosed")
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleReply();
                }
              }}
            />
            <button
              type="button"
              className="wa-inbox__send"
              aria-label={t("whatsapp.inbox.reply")}
              disabled={!selectedPhone || !reply.trim() || sending || !sessionOpen}
              onClick={handleReply}
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              </button>
          </div>
          <div className="wa-inbox__quick-save">
            <input
              value={quickTitle}
              onChange={(event) => setQuickTitle(event.target.value)}
              placeholder={t("whatsapp.inbox.quickReplyTitle")}
              aria-label={t("whatsapp.inbox.quickReplyTitle")}
            />
            <button
              type="button"
              disabled={!businessId || savingDesk}
              onClick={() => {
                const title = quickTitle.trim();
                const body = reply.trim();
                if (!businessId || !title || !body) {
                  toast.error(t("whatsapp.inbox.quickReplyNeedText"));
                  return;
                }
                void createWhatsAppQuickReply(businessId, { title, body }).then((created) => {
                  setQuickReplies((rows) => [created, ...rows]);
                  setQuickTitle("");
                }).catch((error: any) => {
                  toast.error(error?.response?.data?.error || t("whatsapp.errors.replyFailed"));
                });
              }}
            >
              {t("whatsapp.inbox.quickReplyAdd")}
            </button>
          </div>
        </div>
      </section>

      <aside className="wa-inbox__contact">
        <h3>{t("whatsapp.inbox.contact")}</h3>
        {selected ? (
          <div className="wa-inbox__identity">
            <span className="wa-inbox__avatar wa-inbox__avatar--lg">{conversationInitials(selected)}</span>
            <p className="wa-inbox__name">{selected.recipientName || selected.phone}</p>
            <p className="wa-inbox__phone" dir="ltr">{selected.phone}</p>
            <div className="wa-inbox__tags">
              <span className="wa-inbox__chip">
                {selected.crmClientId
                  ? t("whatsapp.inbox.filters.customers")
                  : selected.leadId
                    ? t("whatsapp.inbox.filters.leads")
                    : t("whatsapp.inbox.contact")}
              </span>
              {conversationUnreadCount(selected) ? (
                <span className="wa-inbox__chip is-unread">
                  {t("whatsapp.inbox.agentUnread", {
                    count: conversationUnreadCount(selected),
                    defaultValue: "{{count}} unread by agent",
                  })}
                </span>
              ) : null}
              {selected.lastStatus ? (
                <span className="wa-inbox__chip">
                  {t("whatsapp.inbox.metaStatus", "Meta")}:{" "}
                  {t(`whatsapp.history.status.${selected.lastStatus}`, { defaultValue: selected.lastStatus })}
                </span>
              ) : null}
            </div>
            <div className="wa-inbox__actions">
              <a className="wa-inbox__action" href={`tel:${selected.phone}`}>
                <Phone size={14} />
                {t("whatsapp.inbox.call", "Call")}
              </a>
              {leadHref ? (
                <Link to={leadHref} className="wa-inbox__action">
                  {t("whatsapp.inbox.openLead")}
                </Link>
              ) : null}
              {clientHref ? (
                <Link to={clientHref} className="wa-inbox__action">
                  {t("whatsapp.inbox.openClient", "Open client")}
                </Link>
              ) : null}
            </div>
            <label className="wa-inbox__field">
              <span>{t("whatsapp.inbox.assign")}</span>
              <select
                value={selected.assignedToUserId || ""}
                disabled={savingDesk}
                onChange={(event) => {
                  void saveDesk(selected.phone, {
                    assignedToUserId: event.target.value || null,
                  });
                }}
              >
                <option value="">{t("whatsapp.inbox.unassigned")}</option>
                {agents.map((agent) => (
                  <option key={agent._id} value={agent._id}>
                    {agent.name || agent._id}
                  </option>
                ))}
              </select>
            </label>
            <div className="wa-inbox__field">
              <span>{t("whatsapp.inbox.tags")}</span>
              <div className="wa-inbox__tags">
                {(selected.tags || []).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="wa-inbox__chip"
                    onClick={() => {
                      void saveDesk(selected.phone, {
                        tags: (selected.tags || []).filter((item) => item !== tag),
                      });
                    }}
                  >
                    {tag} ×
                  </button>
                ))}
              </div>
              <input
                value={tagDraft}
                onChange={(event) => setTagDraft(event.target.value)}
                placeholder={t("whatsapp.inbox.tagPlaceholder")}
                aria-label={t("whatsapp.inbox.tagPlaceholder")}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  const next = tagDraft.trim();
                  if (!next) return;
                  void saveDesk(selected.phone, {
                    tags: [...(selected.tags || []), next],
                  });
                  setTagDraft("");
                }}
              />
            </div>
            <label className="wa-inbox__field">
              <span>{t("whatsapp.inbox.note")}</span>
              <textarea
                value={noteDraft}
                onChange={(event) => setNoteDraft(event.target.value)}
                placeholder={t("whatsapp.inbox.notePlaceholder")}
                rows={3}
              />
              <button
                type="button"
                className="wa-inbox__action"
                disabled={savingDesk || noteDraft === (selected.note || "")}
                onClick={() => {
                  void saveDesk(selected.phone, { note: noteDraft });
                }}
              >
                {t("whatsapp.inbox.noteSave")}
              </button>
            </label>
          </div>
        ) : (
          <p className="wa-inbox__hint">
            {t("whatsapp.inbox.selectConversation")}
          </p>
        )}
      </aside>
    </div>
  );
}
