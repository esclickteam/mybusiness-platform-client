import { useEffect } from "react";
import type { AdminWhatsAppCopy } from "./adminWhatsAppInboxCopy";
import { conversationIdentity } from "./conversationIdentity";
import type { PublicWhatsAppThread } from "./whatsAppWebMessages";

export function WhatsAppContactPanel({
  row,
  copy,
  open,
  onClose,
  onAdd,
  onEdit,
}: {
  row: PublicWhatsAppThread;
  copy: AdminWhatsAppCopy;
  open: boolean;
  onClose: () => void;
  onAdd: () => void;
  onEdit: () => void;
}) {
  const identity = conversationIdentity(row);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30" data-testid="whatsapp-contact-drawer">
      <button
        type="button"
        className="pointer-events-auto absolute inset-0 bg-black/25"
        aria-label={copy.close}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={copy.contactDetails}
        className="pointer-events-auto absolute inset-y-0 end-0 flex h-full w-[min(100%,320px)] flex-col overflow-y-auto border-s border-[#e9edef] bg-white p-4 shadow-xl"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <p className="text-xs font-black uppercase tracking-wide text-[#2541F5]">
            {copy.contactDetails}
          </p>
          <button
            type="button"
            className="min-h-10 rounded-full px-3 text-sm font-black text-slate-600 hover:bg-slate-100"
            data-testid="whatsapp-contact-drawer-close"
            onClick={onClose}
          >
            {copy.close}
          </button>
        </div>
        <h2 className="text-lg font-black text-[#111b21]">{identity.title || copy.unsavedHint}</h2>
        {identity.person ? <p className="text-sm font-bold text-slate-600">{identity.person}</p> : null}
        {identity.phone ? (
          <p className="mt-1 text-sm font-bold text-slate-500" dir="ltr">
            {identity.phone}
          </p>
        ) : null}
        {row.contactSaved ? (
          <dl className="mt-4 space-y-2 text-sm">
            {row.email ? (
              <div>
                <dt className="text-xs font-bold text-slate-400">{copy.email}</dt>
                <dd className="font-bold" dir="ltr">
                  {row.email}
                </dd>
              </div>
            ) : null}
            {row.country ? (
              <div>
                <dt className="text-xs font-bold text-slate-400">{copy.country}</dt>
                <dd className="font-bold">{row.country}</dd>
              </div>
            ) : null}
            {row.notes ? (
              <div>
                <dt className="text-xs font-bold text-slate-400">{copy.notes}</dt>
                <dd className="whitespace-pre-wrap font-semibold text-slate-700">{row.notes}</dd>
              </div>
            ) : null}
          </dl>
        ) : (
          <p className="mt-3 text-sm font-semibold text-slate-500">{copy.unsavedHint}</p>
        )}
        <button
          type="button"
          className="mt-4 min-h-11 rounded-full bg-[#2541F5] px-4 text-sm font-black text-white"
          onClick={row.contactSaved ? onEdit : onAdd}
        >
          {row.contactSaved ? copy.editContact : copy.addContact}
        </button>
      </aside>
    </div>
  );
}
