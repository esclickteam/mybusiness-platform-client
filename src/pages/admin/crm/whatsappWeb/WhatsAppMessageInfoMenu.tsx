import React, { useEffect, useRef } from "react";
import type { AdminWhatsAppCopy } from "./adminWhatsAppInboxCopy";
import {
  outboundSentViaLabel,
  type PublicWhatsAppMessage,
} from "./whatsAppWebMessages";

function formatStamp(value?: string | Date | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("he-IL", {
    timeZone: "Asia/Jerusalem",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function WhatsAppMessageInfoMenu({
  message,
  copy,
  onClose,
  onRetry,
}: {
  message: PublicWhatsAppMessage;
  copy: AdminWhatsAppCopy;
  onClose: () => void;
  onRetry?: () => void;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    function onDoc(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) onClose();
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [onClose]);

  const sentVia = outboundSentViaLabel(message, null);
  const rows = [
    message.status ? [copy.deliveryStatus, copyStatus(copy, message.status)] : null,
    message.sentAt ? [copy.sent, formatStamp(message.sentAt)] : null,
    message.deliveredAt ? [copy.delivered, formatStamp(message.deliveredAt)] : null,
    message.readAt ? [copy.read, formatStamp(message.readAt)] : null,
    message.templateName ? [copy.templateNameLabel, message.templateName] : null,
    message.providerMessageId ? [copy.messageId, message.providerMessageId] : null,
    sentVia ? [copy.sentVia, sentVia] : null,
    message.error ? [copy.errorDetails, message.error] : null,
  ].filter(Boolean) as Array<[string, string]>;

  return (
    <div
      ref={rootRef}
      className="absolute end-0 top-6 z-20 w-[240px] rounded-xl border border-black/5 bg-white p-3 text-start shadow-lg"
      role="dialog"
      aria-label={copy.messageInfo}
    >
      <p className="mb-2 text-[11px] font-black uppercase tracking-wide text-[#2541F5]">
        {copy.messageInfo}
      </p>
      <dl className="space-y-1.5">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[10px] font-bold text-[#8696a0]">{label}</dt>
            <dd className="break-all text-[12px] font-semibold text-[#111b21]" dir="ltr">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {message.status === "failed" && onRetry ? (
        <button
          type="button"
          className="mt-2 text-[12px] font-black text-[#2541F5]"
          onClick={onRetry}
        >
          {copy.retry}
        </button>
      ) : null}
    </div>
  );
}

function copyStatus(copy: AdminWhatsAppCopy, status: string) {
  if (status === "read") return copy.read;
  if (status === "delivered") return copy.delivered;
  if (status === "failed") return copy.failed;
  if (status === "queued" || status === "pending") return copy.queued;
  return copy.sent;
}
