import React, { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import adminCrmApi from "../../../api/adminCrmApi";
import AdminSendGuidedDemoModal from "../AdminSendGuidedDemoModal";
import { preferredLocaleFromConnectionCountry } from "../../../guidedDemo/adminSendForm";
import { ErrorState, LoadingState } from "./AdminCrmUi";
import WhatsAppFailedMessagesPanel from "./WhatsAppFailedMessagesPanel";
import WhatsAppWebThread from "./whatsappWeb/WhatsAppWebThread";
import { WhatsAppContactDialog, type WhatsAppContactDraft } from "./whatsappWeb/WhatsAppContactDialog";
import { WhatsAppNewMessageDialog } from "./whatsappWeb/WhatsAppNewMessageDialog";
import { WhatsAppContactPanel } from "./whatsappWeb/WhatsAppContactPanel";
import { conversationIdentity } from "./whatsappWeb/conversationIdentity";
import { useAdminWhatsAppCopy } from "./whatsappWeb/adminWhatsAppInboxCopy";
import { useVisualViewportFrame } from "./whatsappWeb/useVisualViewportFrame";
import { useAdminCrmWhatsAppRealtime } from "./whatsappWeb/useAdminCrmWhatsAppRealtime";
import {
  bumpThreadList,
  FALLBACK_INBOX_CONNECTIONS,
  listTimeLabel,
  normalizeManagedConnectionId,
  threadRowKey,
  type PublicWhatsAppThread,
  type WhatsAppInboxConnection,
} from "./whatsappWeb/whatsAppWebMessages";
import {
  filterInternalInboxConnections,
  INTERNAL_INBOX_CONNECTION_ID,
  isInternalInboxConnection,
  threadMatchesQuickFilter,
  type InboxQuickFilter,
} from "./whatsappWeb/internalManagedInbox";

type InboxItem = PublicWhatsAppThread & {
  assignedAdminName?: string;
};

type WhatsAppSyncSummary = {
  scanned?: number;
  conversations?: number;
  messagesAdded?: number;
  skipped?: number;
  failed?: number;
};

/** Internal inbox is pinned to the US managed number. */
type ConnectionFilter = string;

export default function AdminCrmWhatsAppInbox() {
  const [searchParams] = useSearchParams();
  const [perms, setPerms] = useState<any>({});
  const [items, setItems] = useState<InboxItem[]>([]);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const [unresolvedTotal, setUnresolvedTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unresolvedOnly, setUnresolvedOnly] = useState(false);
  const [query, setQuery] = useState("");
  const connectionFilter: ConnectionFilter = INTERNAL_INBOX_CONNECTION_ID;
  const [quickFilter, setQuickFilter] = useState<InboxQuickFilter>("all");
  const phoneNumberFilter = "";
  const [menuOpen, setMenuOpen] = useState(false);
  const [connections, setConnections] = useState<WhatsAppInboxConnection[]>(
    FALLBACK_INBOX_CONNECTIONS
  );
  const [selected, setSelected] = useState<InboxItem | null>(null);
  const [banner, setBanner] = useState("");
  const [mobileChat, setMobileChat] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoPrefill, setDemoPrefill] = useState<{
    managedConnectionId?: string | null;
    phone?: string | null;
    contactName?: string | null;
  } | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncSummary, setSyncSummary] = useState<WhatsAppSyncSummary | null>(null);
  const [newMessageOpen, setNewMessageOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactCardOpen, setContactCardOpen] = useState(false);
  const [contactSaving, setContactSaving] = useState(false);
  const [contactError, setContactError] = useState("");
  const { copy, dir } = useAdminWhatsAppCopy();
  const [narrow, setNarrow] = useState(false);
  const viewport = useVisualViewportFrame(mobileChat && narrow);

  const load = useCallback(
    async (
      nextUnresolved = unresolvedOnly,
      q = query,
      nextConnection: ConnectionFilter = connectionFilter,
      nextPhoneNumberId = phoneNumberFilter
    ) => {
      setLoading(true);
      setError("");
      try {
        const managedConnectionId = nextConnection
          ? normalizeManagedConnectionId(nextConnection)
          : undefined;
        const { data } = await adminCrmApi.whatsappInbox({
          unresolved: nextUnresolved ? "true" : undefined,
          q: q || undefined,
          limit: 500,
          managedConnectionId: managedConnectionId || INTERNAL_INBOX_CONNECTION_ID,
          phoneNumberId: nextPhoneNumberId || undefined,
        });
        const nextItems = (data.items || []).filter((row: InboxItem) =>
          isInternalInboxConnection(row.managedConnectionId || INTERNAL_INBOX_CONNECTION_ID)
        );
        setItems(nextItems);
        setUnreadTotal(data.unreadTotal || 0);
        setUnresolvedTotal(data.unresolvedTotal || 0);
        const wantedCustomer = searchParams.get("customer");
        const wantedThread = searchParams.get("thread");
        if ((wantedCustomer || wantedThread) && nextItems.length) {
          const match = nextItems.find((row) =>
            wantedThread
              ? threadRowKey(row) === wantedThread || row.id === wantedThread
              : row.adminCustomerId === wantedCustomer
          );
          if (match) {
            setSelected(match);
            setMobileChat(true);
          }
        }
      } catch (err: any) {
        setError(err?.response?.data?.error || "טעינת תיבת WhatsApp נכשלה");
      } finally {
        setLoading(false);
      }
    },
    [query, unresolvedOnly, connectionFilter, phoneNumberFilter, searchParams]
  );

  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  React.useEffect(() => {
    if (!mobileChat || !narrow) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileChat, narrow]);

  React.useEffect(() => {
    load();
    adminCrmApi
      .meta()
      .then(({ data }) => setPerms(data.permissions || {}))
      .catch(() => null);
    adminCrmApi
      .whatsappInboxConnections()
      .then(({ data }) => {
        const rows = filterInternalInboxConnections(
          (data.connections || []) as WhatsAppInboxConnection[]
        );
        if (rows.length) setConnections(rows);
      })
      .catch(() => null);
  }, []);

  useAdminCrmWhatsAppRealtime({
    onMessage: (payload) => {
      if (!payload.thread?.id) {
        void load(unresolvedOnly, query, connectionFilter, phoneNumberFilter);
        return;
      }
      const eventConn = normalizeManagedConnectionId(
        payload.thread.managedConnectionId
      );
      if (eventConn && !isInternalInboxConnection(eventConn)) {
        return;
      }
      const filterConn = normalizeManagedConnectionId(connectionFilter);
      if (filterConn && eventConn && filterConn !== eventConn) {
        return;
      }
      if (
        phoneNumberFilter &&
        payload.thread.phoneNumberId &&
        String(payload.thread.phoneNumberId) !== phoneNumberFilter
      ) {
        return;
      }
      setSelected((prev) =>
        prev && threadRowKey(prev) === threadRowKey(payload.thread!)
          ? {
              ...prev,
              ...payload.thread,
              inboxStatus: payload.thread.inboxStatus || prev.inboxStatus,
            }
          : prev
      );
      setItems((prev) => {
        const existing = prev.find(
          (row) => threadRowKey(row) === threadRowKey(payload.thread!)
        );
        return bumpThreadList(prev, {
          ...(existing || {}),
          ...payload.thread,
          name: existing?.companyName || existing?.name || payload.thread.name,
          companyName: existing?.companyName || payload.thread.companyName,
          contactPersonName: existing?.contactPersonName || payload.thread.contactPersonName,
          contactSaved: existing?.contactSaved || payload.thread.contactSaved,
          contactId: existing?.contactId || payload.thread.contactId,
          email: existing?.email || payload.thread.email,
          country: existing?.country || payload.thread.country,
          notes: existing?.notes || payload.thread.notes,
          whatsappProfileName:
            payload.thread.whatsappProfileName || existing?.whatsappProfileName,
          phone: existing?.phone || payload.thread.phone,
          adminCustomerId:
            existing?.adminCustomerId ||
            payload.adminCustomerId ||
            payload.thread.adminCustomerId,
          managedConnectionId:
            existing?.managedConnectionId ||
            payload.thread.managedConnectionId ||
            "",
          hasConversation: true,
          lastMessage: payload.message?.bodyPreview || payload.thread.lastMessage,
          lastMessageAt: payload.message?.timestamp || payload.thread.lastMessageAt,
          unreadCount:
            selected && threadRowKey(selected) === threadRowKey(payload.thread)
              ? 0
              : payload.thread.unreadCount ?? existing?.unreadCount ?? 0,
        });
      });
      if (
        payload.message?.direction === "inbound" &&
        (!selected || threadRowKey(selected) !== threadRowKey(payload.thread))
      ) {
        setUnreadTotal((n) => n + 1);
      }
    },
    onThread: (payload) => {
      if (!payload.thread?.id) return;
      const eventConn = normalizeManagedConnectionId(
        payload.thread.managedConnectionId
      );
      if (eventConn && !isInternalInboxConnection(eventConn)) {
        return;
      }
      const filterConn = normalizeManagedConnectionId(connectionFilter);
      if (filterConn && eventConn && filterConn !== eventConn) {
        return;
      }
      if (
        phoneNumberFilter &&
        payload.thread.phoneNumberId &&
        String(payload.thread.phoneNumberId) !== phoneNumberFilter
      ) {
        return;
      }
      setSelected((prev) =>
        prev && threadRowKey(prev) === threadRowKey(payload.thread!)
          ? {
              ...prev,
              ...payload.thread,
              inboxStatus: payload.thread.inboxStatus || prev.inboxStatus,
            }
          : prev
      );
      setItems((prev) => {
        const existing = prev.find(
          (row) => threadRowKey(row) === threadRowKey(payload.thread!)
        );
        return bumpThreadList(prev, {
          ...(existing || {}),
          ...payload.thread,
          name: existing?.companyName || existing?.name || payload.thread.name,
          companyName: existing?.companyName || payload.thread.companyName,
          contactPersonName: existing?.contactPersonName || payload.thread.contactPersonName,
          contactSaved: existing?.contactSaved || payload.thread.contactSaved,
          contactId: existing?.contactId || payload.thread.contactId,
          email: existing?.email || payload.thread.email,
          country: existing?.country || payload.thread.country,
          notes: existing?.notes || payload.thread.notes,
          whatsappProfileName:
            payload.thread.whatsappProfileName || existing?.whatsappProfileName,
          phone: existing?.phone || payload.thread.phone,
          adminCustomerId:
            existing?.adminCustomerId ||
            payload.adminCustomerId ||
            payload.thread.adminCustomerId,
          managedConnectionId:
            existing?.managedConnectionId ||
            payload.thread.managedConnectionId ||
            "",
          hasConversation: Boolean(
            payload.thread.lastMessageAt ||
              payload.thread.lastMessage ||
              existing?.hasConversation
          ),
        });
      });
    },
    onReconnect: () => {
      void load(unresolvedOnly, query, connectionFilter, phoneNumberFilter);
    },
  });

  async function saveContact(draft: WhatsAppContactDraft) {
    setContactSaving(true);
    setContactError("");
    try {
      const payload = {
        companyName: draft.companyName,
        contactPersonName: draft.contactPersonName,
        phone: draft.phone,
        email: draft.email,
        country: draft.country,
        notes: draft.notes,
        whatsappProfileName: draft.whatsappProfileName || selected?.whatsappProfileName || "",
      };
      const { data } = draft.id
        ? await adminCrmApi.updateWhatsAppContact(draft.id, payload)
        : await adminCrmApi.createWhatsAppContact(payload);
      const contact = data.contact;
      setItems((prev) =>
        prev.map((row) =>
          row.phone && contact.phone && threadRowKey(row) === threadRowKey(selected || row) &&
          (row.contactId === contact.id || row.phone === selected?.phone || row.id === selected?.id)
            ? {
                ...row,
                contactSaved: true,
                contactId: contact.id,
                companyName: contact.companyName,
                contactPersonName: contact.contactPersonName,
                phone: contact.phone || row.phone,
                email: contact.email,
                country: contact.country,
                notes: contact.notes,
                adminCustomerId: contact.adminCustomerId || row.adminCustomerId,
                name: contact.companyName,
              }
            : row
        )
      );
      setSelected((prev) =>
        prev
          ? {
              ...prev,
              contactSaved: true,
              contactId: contact.id,
              companyName: contact.companyName,
              contactPersonName: contact.contactPersonName,
              phone: contact.phone || prev.phone,
              email: contact.email,
              country: contact.country,
              notes: contact.notes,
              adminCustomerId: contact.adminCustomerId || prev.adminCustomerId,
              name: contact.companyName,
            }
          : prev
      );
      setContactOpen(false);
      setBanner(copy.contactSavedBanner);
      void load(unresolvedOnly, query, connectionFilter, phoneNumberFilter);
    } catch (err: any) {
      const code = err?.response?.data?.code;
      setContactError(code === "DUPLICATE_PHONE" ? copy.duplicatePhone : err?.response?.data?.error || copy.sendFailed);
    } finally {
      setContactSaving(false);
    }
  }

  async function syncConversations() {
    setSyncing(true);
    setError("");
    try {
      const { data } = await adminCrmApi.whatsappSync();
      const summary: WhatsAppSyncSummary = data.sync || data;
      setSyncSummary(summary);
      const created = Number(summary.messagesAdded || 0);
      const skipped = Number(summary.skipped || 0);
      const conversations = Number(summary.conversations || 0);
      const failed = Number(summary.failed || 0);
      setBanner(
        failed > 0
          ? `הסנכרון הושלם — ${conversations} שיחות, ${created} הודעות נוספו, ${skipped} כבר היו קיימות. נכשלו ${failed}.`
          : `הסנכרון הושלם — ${conversations} שיחות, ${created} הודעות נוספו, ${skipped} כבר היו קיימות.`
      );
      await load(unresolvedOnly, query, connectionFilter);
    } catch (err: any) {
      setError(err?.response?.data?.error || "סנכרון שיחות WhatsApp נכשל");
    } finally {
      setSyncing(false);
    }
  }

  function selectQuickFilter(next: InboxQuickFilter) {
    setQuickFilter(next);
  }

  const filtered = useMemo(
    () => items.filter((row) => threadMatchesQuickFilter(row, quickFilter)),
    [items, quickFilter]
  );
  const selectedKey = selected ? threadRowKey(selected) : "";

  if (loading && !items.length) return <LoadingState />;
  if (error && !items.length) return <ErrorState message={error} onRetry={() => load()} />;

  const quickFilters: Array<{ id: InboxQuickFilter; label: string }> = [
    { id: "all", label: copy.filterAll },
    { id: "unread", label: copy.filterUnread },
    { id: "manual", label: copy.filterManual },
    { id: "automation", label: copy.filterAutomation },
    { id: "failed", label: copy.filterFailed },
  ];

  return (
    <div
      className="flex h-full min-h-0 flex-col overflow-hidden bg-white"
      dir={dir}
    >
      {banner ? (
        <div className="shrink-0 border-b border-[#e9edef] bg-[#f0f2f5] px-3 py-1.5 text-xs font-bold text-[#2541F5]">
          {banner}
        </div>
      ) : null}
      <div className="relative flex min-h-0 min-w-0 flex-1">
        <aside
          className={[
            "flex w-full shrink-0 flex-col border-[#e9edef] bg-white lg:w-[300px] xl:w-[320px] lg:border-e",
            mobileChat ? "hidden lg:flex" : "flex",
          ].join(" ")}
        >
          <div className="shrink-0 border-b border-[#e9edef] bg-[#f0f2f5] px-2.5 py-2">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-black text-[#111b21]">{copy.conversations}</h2>
                <p
                  className="truncate text-[11px] font-bold text-[#667781]"
                  dir="ltr"
                  data-testid="whatsapp-sending-from"
                >
                  {copy.usNumberOnly}
                </p>
              </div>
              <div className="flex items-center gap-1">
                {unreadTotal ? (
                  <span className="rounded-full bg-[#25d366] px-2 py-0.5 text-[11px] font-black text-white">
                    {unreadTotal}
                  </span>
                ) : null}
                <button
                  type="button"
                  className="min-h-9 rounded-full bg-[#2541F5] px-3 text-xs font-black text-white"
                  onClick={() => setNewMessageOpen(true)}
                >
                  {copy.newMessage}
                </button>
                <div className="relative">
                  <button
                    type="button"
                    className="grid min-h-9 min-w-9 place-items-center rounded-full text-lg text-[#54656f] hover:bg-black/5"
                    aria-label={copy.more}
                    onClick={() => setMenuOpen((v) => !v)}
                  >
                    ⋮
                  </button>
                  {menuOpen ? (
                    <div className="absolute end-0 top-10 z-20 min-w-[180px] rounded-xl border border-black/5 bg-white p-1 shadow-lg">
                      <button
                        type="button"
                        className="block w-full rounded-lg px-3 py-2 text-start text-xs font-bold hover:bg-[#f0f2f5]"
                        onClick={() => {
                          setMenuOpen(false);
                          void load(unresolvedOnly, query, connectionFilter, phoneNumberFilter);
                        }}
                      >
                        {copy.search}
                      </button>
                      <button
                        type="button"
                        className="block w-full rounded-lg px-3 py-2 text-start text-xs font-bold hover:bg-[#f0f2f5]"
                        disabled={syncing}
                        onClick={() => {
                          setMenuOpen(false);
                          void syncConversations();
                        }}
                      >
                        {syncing ? "…" : copy.syncConversations}
                      </button>
                      <button
                        type="button"
                        className="block w-full rounded-lg px-3 py-2 text-start text-xs font-bold hover:bg-[#f0f2f5]"
                        onClick={() => {
                          const next = !unresolvedOnly;
                          setUnresolvedOnly(next);
                          setMenuOpen(false);
                          void load(next, query, connectionFilter, phoneNumberFilter);
                        }}
                      >
                        {unresolvedOnly ? copy.filterAll : `${unresolvedTotal} ${copy.filterFailed}`}
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
            <input
              className="min-h-9 w-full rounded-lg border-none bg-white px-3 text-sm outline-none"
              placeholder={copy.searchConversations}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter")
                  void load(unresolvedOnly, query, connectionFilter, phoneNumberFilter);
              }}
            />
            <div className="mt-2 flex gap-1 overflow-x-auto pb-0.5">
              {quickFilters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectQuickFilter(item.id)}
                  className={[
                    "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-black",
                    quickFilter === item.id
                      ? "bg-[#111b21] text-white"
                      : "bg-white text-[#54656f] ring-1 ring-[#d1d7db]",
                  ].join(" ")}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {syncing || syncSummary ? (
              <p className="mt-1 text-[10px] font-bold text-[#667781]">
                {syncing
                  ? copy.syncConversations
                  : `${syncSummary?.conversations || 0} · +${syncSummary?.messagesAdded || 0}`}
              </p>
            ) : null}
            {quickFilter === "failed" ? (
              <WhatsAppFailedMessagesPanel managedConnectionId={INTERNAL_INBOX_CONNECTION_ID} />
            ) : null}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {!filtered.length ? (
              <p className="px-4 py-16 text-center text-sm font-bold text-slate-400">{copy.noConversations}</p>
            ) : (
              filtered.map((row) => {
                const rowKey = threadRowKey(row);
                const active = Boolean(selectedKey && rowKey && selectedKey === rowKey);
                const identity = conversationIdentity(row);
                const failed =
                  row.lastStatus === "failed" || row.handoffAckStatus === "failed";
                return (
                  <button
                    key={rowKey || row.id}
                    type="button"
                    className={[
                      "flex w-full items-center gap-2.5 border-b border-[#e9edef] px-3 py-1.5 text-start",
                      active ? "bg-[#f0f2f5]" : "bg-white hover:bg-[#f5f6f6]",
                    ].join(" ")}
                    onClick={() => {
                      setSelected(row);
                      setContactCardOpen(false);
                      setMobileChat(true);
                      setItems((prev) =>
                        prev.map((item) =>
                          threadRowKey(item) === rowKey
                            ? { ...item, unreadCount: 0 }
                            : item
                        )
                      );
                    }}
                  >
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#dfe5e7] text-[13px] font-black text-[#54656f]">
                      {(identity.title || "?").slice(0, 1)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-[14.5px] font-semibold text-[#111b21]">
                          {identity.title || copy.phone}
                        </p>
                        <span className="shrink-0 text-[11px] text-[#667781]">
                          {listTimeLabel(row.lastMessageAt)}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p
                          className="truncate text-[13px] leading-4 text-[#667781]"
                          dir="auto"
                        >
                          {row.hasConversation
                            ? row.lastMessage || "…"
                            : copy.noConversations}
                          {failed ? ` · ${copy.failed}` : ""}
                        </p>
                        <span className="flex shrink-0 items-center gap-1">
                          <span
                            className={[
                              "rounded-full px-1.5 py-0.5 text-[9px] font-black",
                              row.inboxStatus === "waiting_for_staff"
                                ? "bg-amber-50 text-amber-800"
                                : "bg-emerald-50 text-emerald-800",
                            ].join(" ")}
                          >
                            {row.inboxStatus === "waiting_for_staff"
                              ? copy.filterManual
                              : copy.filterAutomation}
                          </span>
                          {row.unreadCount ? (
                            <span className="inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#25d366] px-1.5 text-[11px] font-black text-white">
                              {row.unreadCount}
                            </span>
                          ) : null}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <section
          className={[
            "min-h-0 min-w-0 w-full flex-1 flex-col bg-[#efeae2]",
            mobileChat ? "flex" : "hidden lg:flex",
            mobileChat && narrow ? "fixed z-40" : "",
          ].join(" ")}
          style={
            mobileChat && narrow && viewport
              ? { top: viewport.top, height: viewport.height, left: 0, right: 0 }
              : undefined
          }
        >
          {selected ? (
            <WhatsAppWebThread
              customerId={selected.adminCustomerId}
              threadId={
                selected.threadId ||
                (selected.id && !String(selected.id).startsWith("customer:")
                  ? selected.id
                  : null)
              }
              phone={selected.phone}
              contactName={selected.whatsappProfileName || selected.name}
              companyName={selected.companyName}
              contactPersonName={selected.contactPersonName}
              contactSaved={Boolean(selected.contactSaved)}
              contactId={selected.contactId}
              whatsappProfileName={selected.whatsappProfileName}
              initialManagedConnectionId={selected.managedConnectionId || null}
              threadConnection={{
                managedConnectionId: selected.managedConnectionId,
                phoneNumberId: selected.phoneNumberId,
                businessDisplayPhone: selected.businessDisplayPhone,
                connectionLabel: selected.connectionLabel,
                connectionCountry: selected.connectionCountry,
                connectionFlag: selected.connectionFlag,
                connectionBadge: selected.connectionBadge,
                wabaId: selected.wabaId,
                sendFromLabel: selected.sendFromLabel,
                receivedOnLabel: selected.receivedOnLabel,
              }}
              canSend={Boolean(perms.whatsappSend || perms.conversationsReply)}
              canTemplates={Boolean(perms.whatsappTemplates)}
              canDemo={perms.demoSend !== false}
              inboxStatus={selected.inboxStatus || null}
              onBanner={setBanner}
              onHandlingModeChange={(status) => {
                setSelected((prev) =>
                  prev ? { ...prev, inboxStatus: status } : prev
                );
                setItems((prev) =>
                  prev.map((row) =>
                    selected && threadRowKey(row) === threadRowKey(selected)
                      ? { ...row, inboxStatus: status }
                      : row
                  )
                );
              }}
              onBack={() => setMobileChat(false)}
              onOpenContact={() => setContactCardOpen(true)}
              onAddContact={() => {
                setContactError("");
                setContactOpen(true);
              }}
              onCustomerLinked={(customerId) => {
                const id = String(customerId || "");
                if (!id) return;
                setSelected((prev) =>
                  prev && prev.adminCustomerId !== id
                    ? { ...prev, adminCustomerId: id, matchStatus: "linked", unresolved: false }
                    : prev
                );
                setItems((prev) =>
                  prev.map((row) =>
                    selected && threadRowKey(row) === threadRowKey(selected) && row.adminCustomerId !== id
                      ? { ...row, adminCustomerId: id, matchStatus: "linked", unresolved: false }
                      : row
                  )
                );
              }}
              onOpenSendDemo={(prefill) => {
                setDemoPrefill(prefill || null);
                setDemoOpen(true);
              }}
            />
          ) : (
            <div className="flex h-full min-h-0 w-full flex-1 flex-col items-center justify-center bg-[#f0f2f5] text-center">
              <div className="max-w-sm px-6">
                <p className="text-xl font-black text-[#41525d]">WhatsApp של Bizuply</p>
                <p className="mt-2 text-sm font-bold leading-6 text-[#667781]">
                  {copy.emptyChat}
                </p>
                <p className="mt-1 text-[12px] font-bold text-[#8696a0]" dir="ltr">
                  {copy.usNumberOnly}
                </p>
              </div>
            </div>
          )}
        </section>
        {selected && contactCardOpen ? (
          <div className="absolute inset-y-0 end-0 z-30 w-full max-w-[320px] bg-white shadow-xl">
            <WhatsAppContactPanel
              row={selected}
              copy={copy}
              onAdd={() => {
                setContactError("");
                setContactOpen(true);
              }}
              onEdit={() => {
                setContactError("");
                setContactOpen(true);
              }}
            />
            <button
              type="button"
              className="absolute top-3 end-3 min-h-9 min-w-9 rounded-full text-sm font-black text-[#54656f]"
              onClick={() => setContactCardOpen(false)}
              aria-label={copy.close}
            >
              ✕
            </button>
          </div>
        ) : null}
      </div>

      <AdminSendGuidedDemoModal
        open={demoOpen}
        onClose={() => {
          setDemoOpen(false);
          setDemoPrefill(null);
        }}
        context={{
          customerName:
            demoPrefill?.contactName || selected?.name || "",
          phone: demoPrefill?.phone || selected?.phone || "",
          sourceType: "manual",
          sourceCustomerId: selected?.adminCustomerId || "",
          managedConnectionId:
            normalizeManagedConnectionId(
              demoPrefill?.managedConnectionId || selected?.managedConnectionId
            ) || undefined,
          preferredLocale:
            preferredLocaleFromConnectionCountry(selected?.connectionCountry) ||
            undefined,
        }}
      />
      <WhatsAppNewMessageDialog
        open={newMessageOpen}
        copy={copy}
        dir={dir}
        connections={connections}
        onClose={() => setNewMessageOpen(false)}
        onSent={() => {
          setNewMessageOpen(false);
          setBanner(copy.messageSent);
          void load(unresolvedOnly, query, connectionFilter, phoneNumberFilter);
        }}
      />
      <WhatsAppContactDialog
        open={contactOpen}
        copy={copy}
        dir={dir}
        saving={contactSaving}
        error={contactError}
        initial={
          selected
            ? {
                id: selected.contactId || undefined,
                companyName: selected.companyName || "",
                contactPersonName: selected.contactPersonName || "",
                phone: selected.phone || "",
                email: selected.email || "",
                country: selected.country || "",
                notes: selected.notes || "",
                whatsappProfileName: selected.whatsappProfileName || "",
              }
            : null
        }
        onClose={() => setContactOpen(false)}
        onSave={(draft) => void saveContact(draft)}
      />
    </div>
  );
}
