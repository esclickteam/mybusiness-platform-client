import React, { useEffect, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getTextDirection } from "../../../../i18n/localeUtils";
import { toast } from "react-toastify";
import { demoToastSuccess } from "../../../../guidedDemo/demoToast";
import { Loader2, Phone, Search, Send, Trash2 } from "lucide-react";
import "./whatsappInbox.css";
import {
  conversationInitials,
  conversationUnreadCount,
  filterInboxConversations,
  type InboxListFilter,
} from "./whatsappInboxView";
import {
  clearWhatsAppConversation,
  listWhatsAppConversationMessages,
  listWhatsAppConversations,
  replyWhatsAppConversation,
  type WhatsAppConversation,
  type WhatsAppMessageLog,
} from "../../../../api/whatsappApi";
import { btnSecondary, cardBase } from "../../../../styles/bizuplyUi";
import GuidedDemoSandboxButton from "../../../../guidedDemo/GuidedDemoSandboxButton";
import { isGuidedDemoActive } from "../../../../guidedDemo/sessionStore";

type OutletCtx = { businessId: string | null };

function statusClass(status: string) {
  if (status === "sent" || status === "delivered" || status === "read" || status === "received") {
    return "bg-emerald-50 text-emerald-700";
  }
  if (status === "failed") return "bg-rose-50 text-rose-700";
  if (status === "sending") return "animate-pulse bg-amber-50 text-amber-700";
  return "bg-slate-100 text-slate-600";
}

export default function WhatsAppInboxTab() {
  const { t, i18n } = useTranslation();
  const { businessId } = useOutletContext<OutletCtx>();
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
  const [clearing, setClearing] = useState(false);
  const [query, setQuery] = useState("");
  const [listFilter, setListFilter] = useState<InboxListFilter>("all");

  const loadConversations = async () => {
    if (!businessId) return;
    setLoading(true);
    try {
      const rows = await listWhatsAppConversations(businessId);
      setConversations(rows);
      setSelectedPhone((current) => current || rows[0]?.phone || "");
    } catch (error: any) {
      const code = error?.response?.data?.code;
      toast.error(
        code === "DEMO_SIDE_EFFECT_BLOCKED"
          ? t("leftover.guided.actionBlocked", "This action is not available in the demo.")
          : t("whatsapp.errors.loadInbox")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const phone = searchParams.get("phone");
    if (phone) setSelectedPhone(phone);
  }, [searchParams]);

  useEffect(() => {
    loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        setMessages((prev) => [...prev, optimistic]);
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
        error?.response?.data?.code === "DEMO_SIDE_EFFECT_BLOCKED"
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

  if (loading) {
    return (
      <div className={`${cardBase} flex items-center justify-center gap-2 p-10`}>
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
  const visibleConversations = filterInboxConversations(conversations, listFilter, query);
  const filters: InboxListFilter[] = ["all", "unread", "leads", "customers"];

  return (
    <div
      className="wa-inbox"
      dir={getTextDirection(i18n.language)}
      data-demo-target="whatsapp-inbox"
      data-testid="whatsapp-module-inbox"
    >
      <section className="wa-inbox__list">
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
                  <span className="wa-inbox__preview">{conv.lastBody || "—"}</span>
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
            messages.map((msg) => {
              const outbound = msg.direction !== "inbound";
              const mediaUrl = msg.mediaUrl || "";
              const isImage =
                msg.messageType === "image" ||
                String(msg.mimeType || "").startsWith("image/");
              return (
                <div
                  key={msg._id}
                  data-wa-message={msg.direction || "outbound"}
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
                  <p className="whitespace-pre-wrap font-semibold text-[#111932]">
                    {msg.body || msg.caption || (mediaUrl ? "" : "—")}
                  </p>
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
          <p className="mb-2 text-xs font-medium text-slate-500">
            {t("whatsapp.inbox.sessionHint")}
          </p>
          <div className="wa-inbox__composer">
            <input
              value={reply}
              disabled={!selectedPhone || sending}
              onChange={(e) => setReply(e.target.value)}
              placeholder={t("whatsapp.inbox.replyPlaceholder")}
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
              data-demo-target="whatsapp-demo-send"
              disabled={!selectedPhone || !reply.trim() || sending}
              onClick={handleReply}
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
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
                  {t("whatsapp.inbox.unreadCount", { count: conversationUnreadCount(selected) })}
                </span>
              ) : null}
              {selected.lastStatus ? (
                <span className="wa-inbox__chip">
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
            </div>
            {selected.lastStatus ? (
              <p className={`inline-flex rounded px-1.5 py-0.5 text-[11px] font-semibold ${statusClass(selected.lastStatus)}`}>
                {t(`whatsapp.history.status.${selected.lastStatus}`, {
                  defaultValue: selected.lastStatus,
                })}
              </p>
            ) : null}
            <p className="wa-inbox__hint">{t("whatsapp.inbox.sessionHint")}</p>
            {leadHref ? (
              <Link to={leadHref} className="wa-inbox__link">
                {t("whatsapp.inbox.openLead")}
              </Link>
            ) : null}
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
