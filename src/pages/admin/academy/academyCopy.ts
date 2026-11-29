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
  quiz: string;
  achievements: string;
  prerequisites: string;
  ask: string;
  localVoice: string;
  passed: string;
  failed: string;
  follow: string;
  plan: string;
  level: string;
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
  noMentor: "המורה המקומי מצטט את השיעור המאושר. הוא אינו מודל בתשלום.",
  follow: "מעבר לזמן בפרק",
  plan: "התוכנית נלקחת מהסילבוס. היא אינה תשובת מודל.",
  level: "רמה שמורה",
  noVideo: "לשיעור הזה אין עדיין קובץ וידאו.",
  quiz: "בדיקת מבחן",
  achievements: "הישגים",
  prerequisites: "דרישות ידע",
  ask: "שאלה למורה",
  localVoice: "הקריינות מקומית. זה אינו קול מסחרי.",
  passed: "עבר.",
  failed: "לא עבר.",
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
    noMentor: "The local tutor quotes the approved lesson. It is not a paid model.",
    follow: "Jump to this chapter",
    plan: "The plan comes from the syllabus. It is not a model answer.",
    level: "Saved level",
    noVideo: "This lesson does not have a video file yet.",
    quiz: "Check quiz",
    achievements: "Achievements",
    prerequisites: "Prerequisites",
    ask: "Ask the mentor",
    localVoice: "Narration is local. This is not a commercial voice.",
    passed: "Passed.",
    failed: "Not passed.",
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
    noMentor: "El tutor local cita la lección aprobada. No es un modelo de pago.",
    follow: "Saltar a este capítulo",
    plan: "El plan sale del temario. No es una respuesta de un modelo.",
    level: "Nivel guardado",
    noVideo: "Esta lección todavía no tiene un archivo de video.",
    quiz: "Revisar examen",
    achievements: "Logros",
    prerequisites: "Requisitos",
    ask: "Preguntar al mentor",
    localVoice: "La narración es local. No es una voz comercial.",
    passed: "Aprobado.",
    failed: "No aprobado.",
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
    noMentor: "O tutor local cita a aula aprovada. Não é um modelo pago.",
    follow: "Ir para este capítulo",
    plan: "O plano vem da ementa. Não é uma resposta de modelo.",
    level: "Nível salvo",
    noVideo: "Esta aula ainda não tem um arquivo de vídeo.",
    quiz: "Conferir prova",
    achievements: "Resultados",
    prerequisites: "Pré-requisitos",
    ask: "Perguntar ao mentor",
    localVoice: "A narração é local. Não é uma voz comercial.",
    passed: "Passou.",
    failed: "Não passou.",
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
    noMentor: "المعلم المحلي يقتبس الدرس المعتمد. ليس نموذجًا مدفوعًا.",
    follow: "الانتقال إلى هذا الفصل",
    plan: "الخطة من المنهج. ليست إجابة نموذج.",
    level: "مستوى محفوظ",
    noVideo: "لا يوجد ملف فيديو لهذا الدرس بعد.",
    quiz: "فحص الاختبار",
    achievements: "النتائج",
    prerequisites: "متطلبات سابقة",
    ask: "سؤال للمعلم",
    localVoice: "السرد محلي. هذا ليس صوتًا تجاريًا.",
    passed: "ناجح.",
    failed: "غير ناجح.",
  },
};
