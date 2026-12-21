import React from "react";

const THREADS = [
  {
    name: "Studio Dana",
    preview: "נשמח לקבוע שיחת היכרות מחר בבוקר",
    time: "14:21",
    unread: 2,
    initial: "S",
    mode: "manual" as const,
  },
  {
    name: "Columbia Partners",
    preview: "Thanks — I'll review the proposal today.",
    time: "13:04",
    unread: 0,
    initial: "C",
    mode: "auto" as const,
  },
  {
    name: "נועה לוי",
    preview: "הקישור לתשלום נשלח",
    time: "אתמול",
    unread: 0,
    initial: "נ",
    mode: "auto" as const,
  },
  {
    name: "Failed send",
    preview: "שליחה נכשלה · הצעת מחיר",
    time: "11:02",
    unread: 0,
    initial: "F",
    mode: "manual" as const,
  },
];

const FILTERS = ["הכול", "לא נקראו", "טיפול ידני", "אוטומציה", "נכשלו"];

export default function AdminWhatsAppInboxVisualQaPage() {
  return (
    <div className="flex h-[100dvh] flex-col bg-white" dir="rtl">
      <div className="flex h-full w-full overflow-hidden bg-white">
        <aside className="flex w-full shrink-0 flex-col border-e border-[#e9edef] bg-white lg:w-[300px] xl:w-[320px]">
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
                  "flex items-center gap-2.5 border-b border-[#e9edef] px-3 py-1.5",
                  index === 0 ? "bg-[#f0f2f5]" : "bg-white",
                ].join(" ")}
              >
                <div className="grid h-10 w-10 place-items-center rounded-full bg-[#dfe5e7] text-[13px] font-black text-[#54656f]">
                  {row.initial}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-[14.5px] font-semibold">{row.name}</p>
                    <span className="text-[11px] text-[#667781]">{row.time}</span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p className="truncate text-[13px] leading-4 text-[#667781]" dir="auto">
                      {row.preview}
                    </p>
                    <span className="flex shrink-0 items-center gap-1">
                      <span
                        className={[
                          "rounded-full px-1.5 py-0.5 text-[9px] font-black",
                          row.mode === "manual"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-emerald-50 text-emerald-800",
                        ].join(" ")}
                      >
                        {row.mode === "manual" ? "טיפול ידני" : "אוטומציה"}
                      </span>
                      {row.unread ? (
                        <span className="inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#25d366] px-1.5 text-[11px] font-black text-white">
                          {row.unread}
                        </span>
                      ) : null}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>
        <section
          className="flex min-w-0 flex-1 flex-col max-lg:hidden lg:flex"
          style={{
            backgroundColor: "#efeae2",
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72' viewBox='0 0 72 72'%3E%3Cg fill='%23c9c2b8' fill-opacity='0.22'%3E%3Ccircle cx='8' cy='10' r='1.1'/%3E%3Ccircle cx='40' cy='18' r='1.1'/%3E%3Ccircle cx='22' cy='46' r='1.1'/%3E%3Ccircle cx='58' cy='52' r='1.1'/%3E%3C/g%3E%3C/svg%3E\")",
          }}
        >
          <header className="flex items-center gap-3 border-b border-black/5 bg-[#f0f2f5] px-3 py-2">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-[#dfe5e7] text-sm font-semibold">
              S
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16px] font-semibold leading-5 text-[#111b21]">
                Studio Dana
              </p>
              <p className="mt-0.5 truncate text-[12px] font-medium text-[#667781]">
                <span dir="ltr">+1 415 555 0134</span>
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-black text-amber-800 ring-1 ring-amber-200">
                טיפול ידני
              </span>
              <span className="text-[10px] font-bold text-[#8696a0]">חלון 24 שעות פתוח</span>
            </div>
          </header>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-3 sm:px-5">
            <div className="flex justify-center">
              <span className="rounded-lg bg-[#ffffff99] px-3 py-1 text-[12px] font-bold text-[#54656f] shadow-sm">
                היום
              </span>
            </div>
            <div className="flex justify-start">
              <div className="max-w-[min(86%,46rem)] rounded-[7.5px] rounded-es-none bg-white px-2.5 py-1.5 text-[15px] leading-[21px] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]">
                היי, ראיתי את Bizuply ואשמח להבין איך זה עובד אצלנו בסטודיו.
                <div className="mt-1 text-end text-[11px] text-[#667781]">13:58</div>
              </div>
            </div>
            <div className="flex justify-end">
              <div className="max-w-[min(86%,46rem)] rounded-[7.5px] rounded-ee-none bg-[#d9fdd3] px-2.5 py-1.5 text-[15px] leading-[21px] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]">
                נשמח לקבוע שיחת היכרות מחר בבוקר. אפשר גם לשלוח קישור תשלום או הדגמה מתפריט הפעולות.
                הנה פירוט ארוך יותר כדי לבדוק גלישת טקסט בבועה רחבה: אנחנו עוזרים לנהל לידים,
                מעקבים, תבניות WhatsApp, והרשמה לתשלום בלי לעזוב את תיבת הדואר הפנימית של Bizuply.
                <div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-[#667781]">
                  14:21 ✓✓
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <div className="max-w-[min(86%,46rem)] rounded-[7.5px] rounded-ee-none bg-[#d9fdd3] px-2.5 py-1.5 text-[15px] leading-[21px] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]">
                <p>בחרו איך להמשיך</p>
                <div className="mt-2 divide-y divide-[#128C7E]/20 overflow-hidden rounded-xl border border-[#128C7E]/25 bg-white">
                  <div className="px-3 py-2 text-center text-sm font-semibold text-[#027a69]">
                    קביעת הדגמה
                  </div>
                  <div className="px-3 py-2 text-center text-sm font-semibold text-[#027a69]">
                    קישור הרשמה
                    <div className="text-[11px] font-medium text-[#667781]" dir="ltr">
                      https://bizuply.com/signup
                    </div>
                  </div>
                </div>
                <div className="mt-1 text-end text-[11px] text-[#667781]">14:22 ✓✓</div>
              </div>
            </div>
            <div className="flex justify-end">
              <div className="max-w-[min(86%,46rem)] rounded-[7.5px] rounded-ee-none bg-[#d9fdd3] px-2.5 py-1.5 text-[15px] leading-[21px] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]">
                <div className="flex items-center gap-2 rounded-lg bg-white/70 px-2 py-1.5">
                  <span>📄</span>
                  <div>
                    <p className="text-sm font-bold">proposal.pdf</p>
                    <p className="text-[11px] text-[#667781]">PDF · 240 KB</p>
                  </div>
                </div>
                <div className="mt-1 text-end text-[11px] text-[#667781]">14:23 ✓✓</div>
              </div>
            </div>
            <div className="flex justify-end">
              <div className="max-w-[min(86%,46rem)] rounded-[7.5px] rounded-ee-none bg-[#d9fdd3] px-2.5 py-1.5 text-[15px] leading-[21px] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]">
                הצעת מחיר לא נשלחה
                <button type="button" className="mt-1 block text-[11px] font-black text-[#2541F5]">
                  נסה שוב
                </button>
                <div className="mt-1 text-end text-[11px] text-[#d32f2f]">14:24 ✕</div>
              </div>
            </div>
          </div>
          <div className="border-t border-black/5 bg-[#f0f2f5] px-3 py-2">
            <div className="mb-1 flex items-center justify-end">
              <button
                type="button"
                className="min-h-8 rounded-full bg-white px-3 text-[11px] font-black text-[#2541F5]"
              >
                פעולות
              </button>
            </div>
            <div className="flex items-end gap-1">
              <button
                type="button"
                className="grid min-h-11 min-w-11 place-items-center rounded-full text-xl text-[#54656f]"
                aria-label="צירוף קובץ"
              >
                📎
              </button>
              <button
                type="button"
                className="grid min-h-11 min-w-11 place-items-center rounded-full text-xl text-[#54656f]"
                aria-label="בחירת אימוג'י"
              >
                😊
              </button>
              <div className="min-h-11 flex-1 rounded-[24px] bg-white px-4 py-2.5 text-[15px] text-[#8696a0]">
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
