function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function aiVisibilityPrerender(locale) {
  const copy = AI_VISIBILITY_COPY[locale];
  if (!copy) return "";
  const areas = copy.areas.map(([title, body]) => `<h2>${escapeHtml(title)}</h2><p>${escapeHtml(body)}</p>`).join("");
  const steps = copy.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("");
  const plans = copy.planItems.map(([name, body, state]) => `<h3>${escapeHtml(name)}</h3><p>${escapeHtml(body)}</p><p>${escapeHtml(state)}</p>`).join("");
  const faq = copy.faq.map(([question, answer]) => `<h3>${escapeHtml(question)}</h3><p>${escapeHtml(answer)}</p>`).join("");
  return `<h1>${escapeHtml(copy.hero)}</h1><p>${escapeHtml(copy.lead)}</p><h2>${escapeHtml(copy.scan)}</h2><p>${escapeHtml(copy.url)}</p><p>${escapeHtml(copy.limits)}</p>${areas}<h2>${escapeHtml(copy.stepsTitle)}</h2><ol>${steps}</ol><h2>${escapeHtml(copy.plansTitle)}</h2><p>${escapeHtml(copy.plansNote)}</p>${plans}<h2>${escapeHtml(copy.faqTitle)}</h2>${faq}`;
}

export const AI_VISIBILITY_COPY = {
  he: {
    dir: "rtl",
    title: "סורק נראות AI | Bizuply",
    description: "סורק SEO, GEO ו־AEO לכל אתר ציבורי. הסריקה הראשונית מוגבלת ולא דורשת חשבון. מדידות AI חיות ורכישה בתשלום אינן פעילות.",
    crumb: "סורק נראות AI",
    hero: "גלו איך האתר שלכם נראה בגוגל ובמנועי AI",
    lead: "סורקים את האתר, מזהים בעיות SEO, GEO ו־AEO, ובודקים את הנראות של המותג במנועי AI באמצעות מדידות זמינות.",
    scan: "סריקה בחינם",
    plans: "צפייה בחבילות",
    example: "המחשה. לא נתוני לקוח.",
    url: "כתובת האתר",
    scanning: "הסריקה רצה",
    upgrade: "סריקה מלאה בחשבון",
    upgradeNote: "הסריקה החינמית מוגבלת לשלושה עמודים. חבילות רחבות יותר אינן נמכרות עד לאישור מחירון.",
    limits: "עד שלושה עמודים גלויים. בלי רינדור JavaScript ובלי מדידת אזכורים חיה.",
    areas: [
      ["SEO", "בדיקות טכניות ונראות בחיפוש."],
      ["GEO", "מוכנות האתר למנועי AI. לא ציטוט בפועל."],
      ["AEO", "התאמת התוכן לשאלות ולמנועי תשובות."],
      ["נראות AI", "אזכור, קישור, המלצה ומתחרים. פעיל רק אחרי חיבור ספק מאושר."],
    ],
    stepsTitle: "איך זה עובד",
    steps: ["מזינים כתובת אתר.", "המערכת סורקת ומנתחת.", "מקבלים דוח וליקויים.", "משפרים את האתר.", "עוקבים אחר התוצאות בחבילה מתאימה."],
    plansTitle: "חבילות",
    plansNote: "אין מחירון מאושר ואין גבייה. הסריקה החינמית פעילה. שאר החבילות יוצגו לרכישה רק אחרי אישור מחיר וחיבור תשלום.",
    planItems: [
      ["סריקה חינמית", "בדיקה ראשונית של עד שלושה עמודים.", "פעיל"],
      ["סריקה מקצועית", "סריקה מורחבת ודוח מלא.", "בקרוב"],
      ["ניטור מתקדם", "ניטור חוזר, היסטוריה והשוואות.", "בקרוב"],
      ["נראות AI", "מדידות חיות והשוואת מתחרים, אחרי הפעלת ספקים.", "בקרוב"],
    ],
    faqTitle: "שאלות נפוצות",
    faq: [
      ["צריך הרשאות לאתר?", "לא. הסריקה הציבורית קוראת תוכן גלוי בלבד."],
      ["אילו אתרים נתמכים?", "כל אתר ציבורי שהגישה אליו מותרת, בלי תלות בפלטפורמה."],
      ["מה ההבדל בין SEO, GEO ו־AEO?", "SEO בודק חיפוש. GEO בודק מוכנות להבנה. AEO בודק אם העמוד עונה על השאלה שהוא עצמו עוסק בה."],
      ["האם הציון אומר שהמותג מופיע ב־ChatGPT?", "לא. ציון המוכנות אינו מדידת הופעה. מדידה חיה דורשת ספק מחובר ואישור נפרד."],
    ],
  },
  en: {
    dir: "ltr",
    title: "AI Visibility Scanner | Bizuply",
    description: "An SEO, GEO and AEO scanner for any public website. The first scan is limited and does not need an account. Live AI measurement and paid checkout are off.",
    crumb: "AI Visibility Scanner",
    hero: "See how your site reads in Google and in AI engines",
    lead: "Scan the site, find SEO, GEO and AEO issues, and check brand visibility in AI engines when a measurement provider is available.",
    scan: "Free scan",
    plans: "View plans",
    example: "Illustration. Not a customer result.",
    url: "Website URL",
    scanning: "Scan in progress",
    upgrade: "Full scan in an account",
    upgradeNote: "The free scan checks up to three pages. Wider plans are not for sale until a price list is approved.",
    limits: "Up to three visible pages. No JavaScript rendering and no live AI mention check.",
    areas: [
      ["SEO", "Technical checks and search readiness."],
      ["GEO", "Readiness for AI engines. Not a live citation."],
      ["AEO", "Whether the page answers the subject it covers."],
      ["AI visibility", "Mentions, links, recommendations and competitors. Active only after an approved provider is connected."],
    ],
    stepsTitle: "How it works",
    steps: ["Enter a website address.", "The system scans and analyzes.", "You receive a report and the issues.", "You improve the site.", "You follow the results on a matching plan."],
    plansTitle: "Plans",
    plansNote: "There is no approved price list and no charge. The free scan is available. The other plans stay marked as coming soon until a price and a payment connection are approved.",
    planItems: [
      ["Free scan", "A first check of up to three pages.", "Available"],
      ["Professional scan", "A wider scan and a full report.", "Coming soon"],
      ["Monitoring", "Repeat scans, history and comparisons.", "Coming soon"],
      ["AI visibility", "Live measurements and competitor comparison after providers are enabled.", "Coming soon"],
    ],
    faqTitle: "Questions",
    faq: [
      ["Does the scan need access to the site?", "No. The public scan reads visible content only."],
      ["Which sites are supported?", "Any public site that allows access, on any platform."],
      ["What is the difference between SEO, GEO and AEO?", "SEO checks search readiness. GEO checks whether the site can be understood. AEO checks whether a page answers the subject it covers."],
      ["Does the score mean the brand appears in ChatGPT?", "No. A readiness score is not a live appearance measurement. A live measurement needs a connected provider and a separate approval."],
    ],
  },
};
