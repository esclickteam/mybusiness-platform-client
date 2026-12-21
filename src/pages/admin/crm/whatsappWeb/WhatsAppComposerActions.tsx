import React, { useEffect, useRef } from "react";
import type { AdminWhatsAppCopy } from "./adminWhatsAppInboxCopy";

export type ComposerIntent = "message" | "follow_up" | "demo" | "payment";

export function WhatsAppComposerActions({
  copy,
  canDemo,
  canResume,
  resuming,
  onSelect,
  onDemo,
  onResume,
  onClose,
}: {
  copy: AdminWhatsAppCopy;
  canDemo: boolean;
  canResume: boolean;
  resuming?: boolean;
  onSelect: (intent: ComposerIntent) => void;
  onDemo: () => void;
  onResume: () => void;
  onClose: () => void;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    function onDoc(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) onClose();
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [onClose]);

  const items: Array<{ key: string; label: string; onClick: () => void; hidden?: boolean }> = [
    { key: "template", label: copy.sendTemplate, onClick: () => onSelect("message") },
    { key: "follow_up", label: copy.sendFollowUp, onClick: () => onSelect("follow_up") },
    {
      key: "demo",
      label: copy.sendDemo,
      hidden: !canDemo,
      onClick: onDemo,
    },
    { key: "payment", label: copy.sendPayment, onClick: () => onSelect("payment") },
    {
      key: "resume",
      label: copy.resumeAutomation,
      hidden: !canResume,
      onClick: onResume,
    },
  ];

  return (
    <div
      ref={rootRef}
      className="absolute bottom-12 start-0 z-20 min-w-[220px] rounded-xl border border-black/5 bg-white p-1 shadow-lg"
      role="menu"
      aria-label={copy.actions}
    >
      {items
        .filter((item) => !item.hidden)
        .map((item) => (
          <button
            key={item.key}
            type="button"
            className="block w-full rounded-lg px-3 py-2 text-start text-sm font-bold text-[#111b21] hover:bg-[#f0f2f5] disabled:opacity-50"
            disabled={item.key === "resume" && resuming}
            onClick={() => {
              item.onClick();
              onClose();
            }}
          >
            {item.label}
          </button>
        ))}
    </div>
  );
}
