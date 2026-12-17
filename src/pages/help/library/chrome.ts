import type { HelpLocale } from "./types";

export type HelpChrome = {
  purpose: string;
  before: string;
  steps: string;
  settings: string;
  example: string;
  tips: string;
  mistakes: string;
  faq: string;
  related: string;
  previous: string;
  next: string;
  helpful: string;
  yes: string;
  no: string;
  thanks: string;
  updated: string;
  toc: string;
  figure: string;
  demoNote: string;
  guides: string;
};

export const HELP_CHROME: Record<HelpLocale, HelpChrome> = {
  he: {
    purpose: "מה הפעולה הזו עושה",
    before: "לפני שמתחילים",
    steps: "שלב אחר שלב",
    settings: "הגדרות ואפשרויות",
    example: "דוגמה מעשית",
    tips: "טיפ לעבודה נכונה",
    mistakes: "טעויות נפוצות",
    faq: "שאלות נפוצות",
    related: "מדריכים קשורים",
    previous: "המדריך הקודם",
    next: "המדריך הבא",
    helpful: "האם המדריך עזר לך?",
    yes: "כן",
    no: "לא",
    thanks: "תודה. המשוב נשמר בדפדפן הזה.",
    updated: "עודכן",
    toc: "בעמוד זה",
    figure: "צילום מסך מסביבת הדגמה",
    demoNote: "הנתונים בצילום פיקטיביים. המסגרת מסמנת את האזור שמדריך זה עוסק בו.",
    guides: "מדריכים",
  },
  en: {
    purpose: "What this does",
    before: "Before you start",
    steps: "Step by step",
    settings: "Settings and options",
    example: "A practical example",
    tips: "Tip",
    mistakes: "Common mistakes",
    faq: "Common questions",
    related: "Related guides",
    previous: "Previous guide",
    next: "Next guide",
    helpful: "Did this guide help?",
    yes: "Yes",
    no: "No",
    thanks: "Thanks. This feedback stays in this browser.",
    updated: "Updated",
    toc: "On this page",
    figure: "Screenshot from the demo workspace",
    demoNote: "The data in the screenshot is fictional. The outline marks the area this guide covers.",
    guides: "Guides",
  },
  es: {
    purpose: "Qué hace esta acción",
    before: "Antes de empezar",
    steps: "Paso a paso",
    settings: "Ajustes y opciones",
    example: "Ejemplo práctico",
    tips: "Consejo",
    mistakes: "Errores frecuentes",
    faq: "Preguntas frecuentes",
    related: "Guías relacionadas",
    previous: "Guía anterior",
    next: "Guía siguiente",
    helpful: "¿Te ayudó esta guía?",
    yes: "Sí",
    no: "No",
    thanks: "Gracias. La respuesta queda guardada en este navegador.",
    updated: "Actualizado",
    toc: "En esta página",
    figure: "Captura del espacio de demostración",
    demoNote: "Los datos de la captura son ficticios. El recuadro marca la zona de la que habla esta guía.",
    guides: "Guías",
  },
  "pt-BR": {
    purpose: "O que esta ação faz",
    before: "Antes de começar",
    steps: "Passo a passo",
    settings: "Configurações e opções",
    example: "Exemplo prático",
    tips: "Dica",
    mistakes: "Erros comuns",
    faq: "Perguntas frequentes",
    related: "Guias relacionados",
    previous: "Guia anterior",
    next: "Próximo guia",
    helpful: "Este guia ajudou?",
    yes: "Sim",
    no: "Não",
    thanks: "Obrigado. O retorno fica salvo neste navegador.",
    updated: "Atualizado",
    toc: "Nesta página",
    figure: "Captura do espaço de demonstração",
    demoNote: "Os dados da captura são fictícios. O contorno marca a área deste guia.",
    guides: "Guias",
  },
  ar: {
    purpose: "ماذا تفعل هذه الخطوة",
    before: "قبل أن تبدأ",
    steps: "خطوة بخطوة",
    settings: "الإعدادات والخيارات",
    example: "مثال عملي",
    tips: "نصيحة",
    mistakes: "أخطاء شائعة",
    faq: "أسئلة شائعة",
    related: "أدلة ذات صلة",
    previous: "الدليل السابق",
    next: "الدليل التالي",
    helpful: "هل أفادك هذا الدليل؟",
    yes: "نعم",
    no: "لا",
    thanks: "شكرًا. يُحفظ هذا التقييم في هذا المتصفح.",
    updated: "آخر تحديث",
    toc: "في هذه الصفحة",
    figure: "لقطة من مساحة العرض التجريبية",
    demoNote: "البيانات في اللقطة وهمية. الإطار يحدد المنطقة التي يشرحها هذا الدليل.",
    guides: "الأدلة",
  },
};
