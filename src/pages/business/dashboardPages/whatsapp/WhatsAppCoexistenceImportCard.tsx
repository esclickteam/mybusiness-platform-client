import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { btnPrimary, btnSecondary } from "../../../../styles/bizuplyUi";

export type CoexistenceImportCopy = {
  title: string;
  body: string;
  contacts: string;
  history: string;
  approve: string;
  decline: string;
  note: string;
  busy: string;
};

type Props = {
  contactsStatus?: string;
  historyStatus?: string;
  disabled?: boolean;
  copy: CoexistenceImportCopy;
  onSubmit: (choice: { contacts: boolean; history: boolean }) => Promise<void> | void;
};

function isOpen(status?: string) {
  const raw = String(status || "").trim().toLowerCase();
  return !raw || raw === "pending" || raw === "failed";
}

export default function WhatsAppCoexistenceImportCard({
  contactsStatus,
  historyStatus,
  disabled,
  copy,
  onSubmit,
}: Props) {
  const contactsOpen = isOpen(contactsStatus);
  const historyOpen = isOpen(historyStatus);
  const [contacts, setContacts] = useState(contactsOpen);
  const [history, setHistory] = useState(historyOpen);
  const [busy, setBusy] = useState(false);

  if (!contactsOpen && !historyOpen) return null;

  const submit = async (approve: boolean) => {
    if (busy || disabled) return;
    setBusy(true);
    try {
      await onSubmit(
        approve
          ? { contacts: contacts && contactsOpen, history: history && historyOpen }
          : { contacts: false, history: false }
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950">
      <p className="font-black">{copy.title}</p>
      <p className="mt-1 text-xs font-medium">{copy.body}</p>
      <label className="mt-3 flex items-center gap-2 text-xs font-semibold">
        <input
          type="checkbox"
          checked={contacts && contactsOpen}
          disabled={!contactsOpen || busy || disabled}
          onChange={(event) => setContacts(event.target.checked)}
        />
        {copy.contacts}
      </label>
      <label className="mt-2 flex items-center gap-2 text-xs font-semibold">
        <input
          type="checkbox"
          checked={history && historyOpen}
          disabled={!historyOpen || busy || disabled}
          onChange={(event) => setHistory(event.target.checked)}
        />
        {copy.history}
      </label>
      <p className="mt-2 text-xs font-medium text-sky-900">{copy.note}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className={btnPrimary}
          disabled={busy || disabled}
          onClick={() => void submit(true)}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {busy ? copy.busy : copy.approve}
        </button>
        <button
          type="button"
          className={btnSecondary}
          disabled={busy || disabled}
          onClick={() => void submit(false)}
        >
          {copy.decline}
        </button>
      </div>
    </div>
  );
}
