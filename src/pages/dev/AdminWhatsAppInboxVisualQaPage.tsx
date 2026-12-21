import React from "react";

const THREADS = [
  {
    name: "Studio Dana",
    preview: "נשמח לקבוע שיחת היכרות מחר בבוקר",
    time: "14:21",
    unread: 2,
    initial: "S",
  },
  {
    name: "Columbia Partners",
    preview: "Thanks — I'll review the proposal today.",
    time: "13:04",
    unread: 0,
    initial: "C",
  },
  {
    name: "נועה לוי",
    preview: "הקישור לתשלום נשלח",
    time: "אתמול",
    unread: 0,
    initial: "נ",
  },
];

const FILTERS = ["הכול", "לא נקראו", "טיפול ידני", "אוטומציה", "נכשלו"];

export default function AdminWhatsAppInboxVisualQaPage() {
  return (
    <div className="flex h-[100dvh] flex-col bg-[#d1d7db] p-3" dir="rtl">
      <div className="mx-auto flex h-full w-full max-w-[1280px] overflow-hidden rounded-2xl border border-[#d1d7db] bg-white shadow-lg">
        <aside className="flex w-full shrink-0 flex-col border-e border-[#e9edef] bg-white lg:w-[340px]">
          <div className="border-b border-[#e9edef] bg-[#f0f2f5] px-2.5 py-2">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <h1 className="text-sm font-black text-[#111b21]">שיחות</h1>
                <p className="text-[11px] font-bold text-[#667781]" dir="ltr">
                  Bizuply US · +1 210-944-4809
                </p>
              </div>
              <button
                type="button"
                className="min-h-9 rounded-full bg-[#2541F5] px-3 text-xs font-black text-white"
              >
                הודעה חדשה
              </button>
            </div>
            <input
              className="min-h-9 w-full rounded-lg bg-white px-3 text-sm"
              defaultValue=""
              placeholder="חיפוש לפי חברה, איש קשר או טלפון"
              readOnly
            />
            <div className="mt-2 flex gap-1 overflow-x-auto">
              {FILTERS.map((label, index) => (
                <span
                  key={label}
                  className={[
                    "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-black",
                    index === 0
                      ? "bg-[#111b21] text-white"
                      : "bg-white text-[#54656f] ring-1 ring-[#d1d7db]",
                  ].join(" ")}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {THREADS.map((row, index) => (
              <div
                key={row.name}
                className={[
                  "flex items-center gap-3 border-b border-[#e9edef] px-3 py-2",
                  index === 0 ? "bg-[#f0f2f5]" : "bg-white",
                ].join(" ")}
              >
                <div className="grid h-11 w-11 place-items-center rounded-full bg-[#dfe5e7] text-sm font-black text-[#54656f]">
                  {row.initial}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-[15px] font-black">{row.name}</p>
                    <span className="text-[11px] text-[#667781]">{row.time}</span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p className="truncate text-[13px] text-[#667781]">{row.preview}</p>
                    {row.unread ? (
                      <span className="inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#25d366] px-1.5 text-[11px] font-black text-white">
                        {row.unread}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>
        <section
          className="hidden min-w-0 flex-1 flex-col lg:flex"
          style={{
            backgroundColor: "#efeae2",
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72' viewBox='0 0 72 72'%3E%3Cg fill='%23c9c2b8' fill-opacity='0.22'%3E%3Ccircle cx='8' cy='10' r='1.1'/%3E%3Ccircle cx='40' cy='18' r='1.1'/%3E%3Ccircle cx='22' cy='46' r='1.1'/%3E%3Ccircle cx='58' cy='52' r='1.1'/%3E%3C/g%3E%3C/svg%3E\")",
          }}
        >
          <header className="flex items-center gap-2 border-b border-black/5 bg-[#f0f2f5] px-3 py-1.5">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#dfe5e7] text-sm font-black">
              S
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-black">Studio Dana</p>
              <p className="truncate text-[11px] font-bold text-[#667781]" dir="ltr">
                +1 415 555 0134 · חלון 24 שעות פתוח
              </p>
            </div>
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-black text-amber-800">
              טיפול ידני
            </span>
          </header>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-6 py-4">
            <div className="flex justify-center">
              <span className="rounded-lg bg-[#ffffff99] px-3 py-1 text-[12px] font-bold text-[#54656f] shadow-sm">
                היום
              </span>
            </div>
            <div className="flex justify-start">
              <div className="max-w-[min(72%,34rem)] rounded-lg rounded-es-none bg-white px-3 py-2 text-[14px] shadow-sm">
                היי, ראיתי את Bizuply ואשמח להבין איך זה עובד אצלנו בסטודיו.
                <div className="mt-1 text-end text-[11px] text-[#667781]">13:58</div>
              </div>
            </div>
            <div className="flex justify-end">
              <div className="max-w-[min(72%,34rem)] rounded-lg rounded-ee-none bg-[#d9fdd3] px-3 py-2 text-[14px] shadow-sm">
                נשמח לקבוע שיחת היכרות מחר בבוקר. אפשר גם לשלוח קישור תשלום או הדגמה מתפריט הפעולות.
                <div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-[#667781]">
                  14:21 ✓✓
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-black/5 bg-[#f0f2f5] px-3 py-2">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#667781]" dir="ltr">
                Bizuply US · +1 210-944-4809
              </span>
              <button
                type="button"
                className="min-h-8 rounded-full bg-white px-3 text-[11px] font-black text-[#2541F5]"
              >
                פעולות
              </button>
            </div>
            <div className="flex items-end gap-2">
              <div className="min-h-11 flex-1 rounded-[24px] bg-white px-4 py-2 text-sm text-[#8696a0]">
                הודעה
              </div>
              <button
                type="button"
                className="grid h-11 w-11 place-items-center rounded-full bg-[#2541F5] text-white"
              >
                ➤
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
