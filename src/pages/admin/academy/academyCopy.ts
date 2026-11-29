export const ACADEMY_LOCALES = ["he", "en", "es", "pt-BR", "ar"] as const;
export type AcademyLocale = (typeof ACADEMY_LOCALES)[number];

type Copy = {
  dir: "rtl" | "ltr";
  title: string;
  closed: string;
  overview: string;
  library: string;
  studio: string;
  readiness: string;
  study: string;
  prices: string;
  pricesUnset: string;
  publicOff: string;
  missingLanguage: string;
  partial: string;
  planned: string;
  reset: string;
  check: string;
  next: string;
  saved: string;
  draft: string;
  noMentor: string;
  noVideo: string;
};

const he: Copy = {
  dir: "rtl",
  title: "Bizuply Academy",
  closed: "סגור לבעלי מערכת. אין חשיפה ציבורית ואין מחיר.",
  overview: "סקירה",
  library: "ספריית לימוד",
  studio: "סטודיו תוכן",
  readiness: "מוכנות",
  study: "תצוגה כתלמיד",
  prices: "מחירים",
  pricesUnset: "לא נקבעו",
  publicOff: "האתר, ההרשמה, הרכישה והאינדוקס כבויים בשרת.",
  missingLanguage: "אין עדיין שיעורים מפורסמים בשפה הזו.",
  partial: "חלקי. סילבוס קיים, לא כל השיעורים נכתבו.",
  planned: "מתוכנן",
  reset: "איפוס התקדמות",
  check: "בדיקת תרגיל",
  next: "סימון השלמה",
  saved: "ההתקדמות נשמרה.",
  draft: "הטיוטה נשמרה ולא פורסמה.",
  noMentor: "המורה עדיין לא פעיל. אין כאן שיחה מדומה.",
  noVideo: "לשיעור הזה אין עדיין קובץ וידאו.",
};

export const academyCopy: Record<AcademyLocale, Copy> = {
  he,
  en: {
    ...he,
    dir: "ltr",
    closed: "Closed to system owners. No public exposure and no price.",
    overview: "Overview",
    library: "Library",
    studio: "Content studio",
    readiness: "Readiness",
    study: "Study as a student",
    prices: "Prices",
    pricesUnset: "Not set",
    publicOff: "The site, signup, checkout, and indexing are off on the server.",
    missingLanguage: "There are no published lessons in this language yet.",
    partial: "Partial. The syllabus exists, and not every lesson is written.",
    planned: "Planned",
    reset: "Reset progress",
    check: "Check exercise",
    next: "Mark complete",
    saved: "Progress saved.",
    draft: "The draft was saved and was not published.",
    noMentor: "The mentor is not active. There is no simulated chat.",
    noVideo: "This lesson does not have a video file yet.",
  },
  es: {
    ...he,
    dir: "ltr",
    closed: "Cerrada para responsables del sistema. Sin exposición pública ni precio.",
    overview: "Resumen",
    library: "Biblioteca",
    studio: "Estudio de contenido",
    readiness: "Preparación",
    study: "Ver como estudiante",
    prices: "Precios",
    pricesUnset: "Sin definir",
    publicOff: "El sitio, el registro, la compra y la indexación están apagados en el servidor.",
    missingLanguage: "Todavía no hay lecciones publicadas en este idioma.",
    partial: "Parcial. El temario existe y no todas las lecciones están escritas.",
    planned: "Planificado",
    reset: "Reiniciar avance",
    check: "Revisar ejercicio",
    next: "Marcar como completo",
    saved: "El avance se guardó.",
    draft: "El borrador se guardó y no se publicó.",
    noMentor: "El mentor todavía no está activo. No hay un chat simulado.",
    noVideo: "Esta lección todavía no tiene un archivo de video.",
  },
  "pt-BR": {
    ...he,
    dir: "ltr",
    closed: "Fechada para responsáveis do sistema. Sem exposição pública e sem preço.",
    overview: "Visão geral",
    library: "Biblioteca",
    studio: "Estúdio de conteúdo",
    readiness: "Prontidão",
    study: "Ver como aluno",
    prices: "Preços",
    pricesUnset: "Não definidos",
    publicOff: "O site, o cadastro, a compra e a indexação estão desligados no servidor.",
    missingLanguage: "Ainda não há aulas publicadas neste idioma.",
    partial: "Parcial. A ementa existe e nem toda aula foi escrita.",
    planned: "Planejado",
    reset: "Zerar progresso",
    check: "Conferir exercício",
    next: "Marcar como concluído",
    saved: "O progresso foi salvo.",
    draft: "O rascunho foi salvo e não foi publicado.",
    noMentor: "O mentor ainda não está ativo. Não há um chat simulado.",
    noVideo: "Esta aula ainda não tem um arquivo de vídeo.",
  },
  ar: {
    ...he,
    dir: "rtl",
    closed: "مغلقة على مسؤولي النظام. لا عرض عام ولا سعر.",
    overview: "نظرة عامة",
    library: "المكتبة",
    studio: "استوديو المحتوى",
    readiness: "الجاهزية",
    study: "عرض كطالب",
    prices: "الأسعار",
    pricesUnset: "غير محددة",
    publicOff: "الموقع والتسجيل والشراء والفهرسة متوقفة على الخادم.",
    missingLanguage: "لا توجد دروس منشورة بهذه اللغة بعد.",
    partial: "جزئي. المنهج موجود وليس كل الدروس مكتوبة.",
    planned: "مخطط",
    reset: "تصفير التقدم",
    check: "فحص التمرين",
    next: "تعليم الإكمال",
    saved: "تم حفظ التقدم.",
    draft: "حُفظت المسودة ولم تُنشر.",
    noMentor: "المعلم غير مفعّل بعد. لا توجد محادثة وهمية.",
    noVideo: "لا يوجد ملف فيديو لهذا الدرس بعد.",
  },
};
