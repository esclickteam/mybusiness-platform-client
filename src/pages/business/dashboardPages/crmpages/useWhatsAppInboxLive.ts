import { useEffect } from "react";
import { useSocket } from "../../../../context/socketContext";

type InboxLivePayload = {
  phone?: string;
  reason?: string;
  businessId?: string;
};

export function useWhatsAppInboxLive(
  businessId: string | null | undefined,
  onUpdate: (payload: InboxLivePayload) => void
) {
  const socket = useSocket() as {
    on?: (event: string, handler: (payload: InboxLivePayload) => void) => void;
    off?: (event: string, handler: (payload: InboxLivePayload) => void) => void;
  } | null;

  useEffect(() => {
    if (!businessId) return undefined;

    const handle = (payload: InboxLivePayload = {}) => {
      const from = String(payload.businessId || "").trim();
      if (from && from !== String(businessId)) return;
      onUpdate(payload);
    };

    const onNamed = (payload: InboxLivePayload) => handle(payload);
    const onEnvelope = (event: Event) => {
      const detail = (event as CustomEvent).detail as {
        type?: string;
        data?: InboxLivePayload;
      };
      if (detail?.type === "whatsapp:inbox_updated") {
        handle(detail.data || {});
      }
    };

    socket?.on?.("whatsapp:inbox_updated", onNamed);
    window.addEventListener("biz:businessUpdates", onEnvelope);
    return () => {
      socket?.off?.("whatsapp:inbox_updated", onNamed);
      window.removeEventListener("biz:businessUpdates", onEnvelope);
    };
  }, [businessId, onUpdate, socket]);
}
