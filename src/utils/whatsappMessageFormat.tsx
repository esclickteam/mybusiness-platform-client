import type { ReactNode } from "react";

export type WhatsAppInteractiveButton = {
  type?: string;
  text?: string;
  url?: string;
  phoneNumber?: string;
  id?: string;
};

function splitWhatsAppMarkup(text: string): ReactNode[] {
  const parts = String(text || "").split(/(\*[^*\n]{1,400}\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <strong key={`b-${index}`} className="font-black">
          {part.slice(1, -1)}
        </strong>
      );
    }
    return part.replace(/\*/g, "");
  });
}

export function WhatsAppFormattedBody({ text }: { text: string }) {
  if (!text) return null;
  return (
    <p className="whitespace-pre-wrap break-words text-[15px] leading-[21px] [overflow-wrap:break-word]">
      {splitWhatsAppMarkup(text)}
    </p>
  );
}

export function WhatsAppActionButtons({
  buttons,
}: {
  buttons?: WhatsAppInteractiveButton[] | string[] | null;
}) {
  const rows: WhatsAppInteractiveButton[] = (buttons || [])
    .map((item) => (typeof item === "string" ? { type: "quick_reply", text: item } : item))
    .filter((item) => String(item?.text || "").trim());
  if (!rows.length) return null;
  return (
    <div className="mt-2 divide-y divide-[#128C7E]/20 overflow-hidden rounded-xl border border-[#128C7E]/25 bg-white">
      {rows.map((button, index) => {
        const text = String(button.text || "").trim();
        const url = String(button.url || "").trim();
        const phone = String(button.phoneNumber || "").trim();
        const type = String(button.type || (url ? "url" : "quick_reply")).toLowerCase();
        const key = `${type}-${text}-${index}`;
        const className =
          "flex w-full flex-col items-center justify-center gap-0.5 px-3 py-2 text-center text-sm font-semibold text-[#027a69]";
        if (type === "url" && url) {
          return (
            <a
              key={key}
              href={url}
              target="_blank"
              rel="noreferrer"
              className={`${className} hover:bg-[#f0faf8]`}
            >
              <span dir="auto">{text}</span>
              <span className="w-full break-all text-[11px] font-medium text-[#667781]" dir="ltr">
                {url}
              </span>
            </a>
          );
        }
        if ((type === "phone" || type === "phone_number") && phone) {
          return (
            <a key={key} href={`tel:${phone}`} className={className} dir="auto">
              {text} · {phone}
            </a>
          );
        }
        return (
          <div key={key} className={className} dir="auto">
            {text}
          </div>
        );
      })}
    </div>
  );
}
