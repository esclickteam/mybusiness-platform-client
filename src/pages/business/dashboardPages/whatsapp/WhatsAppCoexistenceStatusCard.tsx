import React from "react";

export type CoexistenceStatus = {
  enabled?: boolean;
  isOnBizApp?: boolean;
  contactsSyncStatus?: string;
  historySyncStatus?: string;
  contactsSyncError?: string;
  historySyncError?: string;
  importedConversations?: number;
  importedContacts?: number;
  importedMessages?: number;
  echoMessages?: number;
  lastWebhookEventType?: string;
};

export type CoexistenceStatusCopy = {
  title: string;
  body: string;
  syncContacts: string;
  syncHistory: string;
  conversations: string;
  contacts: string;
  messages: string;
  echoes: string;
  unmatched: string;
  webhook: string;
  permissionHint: string;
};

type Props = {
  status?: CoexistenceStatus | null;
  copy: CoexistenceStatusCopy;
};

function labelStatus(value?: string) {
  const raw = String(value || "").trim();
  return raw || "—";
}

export function shouldShowCoexistenceStatus(status?: CoexistenceStatus | null) {
  if (!status) return false;
  return Boolean(
    status.enabled ||
      status.contactsSyncStatus ||
      status.historySyncStatus ||
      status.contactsSyncError ||
      status.historySyncError
  );
}

export default function WhatsAppCoexistenceStatusCard({ status, copy }: Props) {
  if (!shouldShowCoexistenceStatus(status)) return null;
  const failed =
    status?.contactsSyncStatus === "failed" ||
    status?.historySyncStatus === "failed";
  const permissionError = [status?.contactsSyncError, status?.historySyncError]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950"
      data-testid="whatsapp-coexistence-status"
    >
      <p className="font-black">{copy.title}</p>
      <p className="mt-1 text-xs font-medium">{copy.body}</p>
      <p className="mt-2 text-xs font-semibold" dir="ltr">
        {copy.syncContacts}: {labelStatus(status?.contactsSyncStatus)}
        {" · "}
        {copy.syncHistory}: {labelStatus(status?.historySyncStatus)}
      </p>
      <p className="mt-1 text-xs font-semibold" dir="ltr">
        {copy.conversations}: {Number(status?.importedConversations || 0)}
        {" · "}
        {copy.contacts}: {Number(status?.importedContacts || 0)}
        {" · "}
        {copy.messages}: {Number(status?.importedMessages || 0)}
        {" · "}
        {copy.echoes}: {Number(status?.echoMessages || 0)}
      </p>
      <p className="mt-1 text-xs font-medium">{copy.unmatched}</p>
      {status?.lastWebhookEventType ? (
        <p className="mt-1 text-xs font-medium" dir="ltr">
          {copy.webhook}: {status.lastWebhookEventType}
        </p>
      ) : null}
      {failed && permissionError ? (
        <p className="mt-2 text-xs font-semibold text-rose-800" dir="ltr">
          {permissionError}
        </p>
      ) : null}
      {failed ? (
        <p className="mt-1 text-xs font-medium text-rose-900">{copy.permissionHint}</p>
      ) : null}
    </div>
  );
}
