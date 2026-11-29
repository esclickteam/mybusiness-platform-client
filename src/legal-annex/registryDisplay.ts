import registry from "./subprocessors.registry.json" with { type: "json" };

type Display = { service: string; status: string; region: string };

const status: Record<string, Record<string, string>> = {
  he: { ACTION_REQUIRED: "נדרשת פעולה", UNKNOWN: "לא נקבע" },
  es: { ACTION_REQUIRED: "Acción necesaria", UNKNOWN: "No determinado" },
  "pt-BR": { ACTION_REQUIRED: "Ação necessária", UNKNOWN: "Não determinado" },
  ar: { ACTION_REQUIRED: "يلزم إجراء", UNKNOWN: "غير محدد" },
};

const service: Record<string, Record<string, string>> = {
  he: {
    "Application database": "מסד הנתונים של האפליקציה",
    "Application hosting": "אירוח האפליקציה",
    "Cache and queues": "מטמון ותורים",
    "Site hosting": "אירוח האתר",
    "Platform subscription checkout": "סליקת מנוי הפלטפורמה",
    Email: "דוא״ל",
    "Media storage": "אחסון מדיה",
    "WhatsApp Business, connected lead forms and ads, measurement pixel": "WhatsApp Business, טפסי לידים ומודעות מחוברים, ופיקסל מדידה",
    "Fonts on platform pages": "גופנים בעמודי הפלטפורמה",
    "AI features when a key is configured": "יכולות AI כשמפתח מוגדר",
    "Phone calls when enabled": "שיחות טלפון כשהערוץ פעיל",
    "Bot check when a site key is set": "בדיקת בוט כשמפתח אתר מוגדר",
  },
  es: {
    "Application database": "Base de datos de la aplicación",
    "Application hosting": "Alojamiento de la aplicación",
    "Cache and queues": "Caché y colas",
    "Site hosting": "Alojamiento del sitio",
    "Platform subscription checkout": "Cobro de la suscripción de la plataforma",
    Email: "Correo electrónico",
    "Media storage": "Almacenamiento de medios",
    "WhatsApp Business, connected lead forms and ads, measurement pixel": "WhatsApp Business, formularios de clientes potenciales y anuncios conectados, y píxel de medición",
    "Fonts on platform pages": "Fuentes en las páginas de la plataforma",
    "AI features when a key is configured": "Funciones de IA cuando hay una clave configurada",
    "Phone calls when enabled": "Llamadas telefónicas cuando están activadas",
    "Bot check when a site key is set": "Comprobación de bots cuando hay una clave de sitio",
  },
  "pt-BR": {
    "Application database": "Banco de dados do aplicativo",
    "Application hosting": "Hospedagem do aplicativo",
    "Cache and queues": "Cache e filas",
    "Site hosting": "Hospedagem do site",
    "Platform subscription checkout": "Checkout da assinatura da plataforma",
    Email: "E-mail",
    "Media storage": "Armazenamento de mídia",
    "WhatsApp Business, connected lead forms and ads, measurement pixel": "WhatsApp Business, formulários de lead e anúncios conectados, e pixel de medição",
    "Fonts on platform pages": "Fontes nas páginas da plataforma",
    "AI features when a key is configured": "Recursos de IA quando uma chave está configurada",
    "Phone calls when enabled": "Chamadas telefônicas quando ativadas",
    "Bot check when a site key is set": "Verificação de bot quando uma chave de site está definida",
  },
  ar: {
    "Application database": "قاعدة بيانات التطبيق",
    "Application hosting": "استضافة التطبيق",
    "Cache and queues": "التخزين المؤقت وقوائم الانتظار",
    "Site hosting": "استضافة الموقع",
    "Platform subscription checkout": "دفع اشتراك المنصة",
    Email: "البريد الإلكتروني",
    "Media storage": "تخزين الوسائط",
    "WhatsApp Business, connected lead forms and ads, measurement pixel": "WhatsApp Business ونماذج العملاء المحتملين والإعلانات المتصلة وبكسل القياس",
    "Fonts on platform pages": "الخطوط في صفحات المنصة",
    "AI features when a key is configured": "ميزات الذكاء الاصطناعي عند ضبط مفتاح",
    "Phone calls when enabled": "المكالمات الهاتفية عند تفعيلها",
    "Bot check when a site key is set": "فحص الروبوت عند ضبط مفتاح الموقع",
  },
};

const region: Record<string, Record<string, string>> = {
  he: {
    "Not in the repository": "לא במאגר",
    "Not in railway.toml": "לא ב־railway.toml",
    "Not read from the account": "לא נקרא מהחשבון",
    "Not read from the store": "לא נקרא מהחנות",
    "Not read from the business account": "לא נקרא מחשבון העסק",
    "Not stated in the repository": "לא נכתב במאגר",
  },
  es: {
    "Not in the repository": "No está en el repositorio",
    "Not in railway.toml": "No está en railway.toml",
    "Not read from the account": "No se leyó de la cuenta",
    "Not read from the store": "No se leyó de la tienda",
    "Not read from the business account": "No se leyó de la cuenta del negocio",
    "Not stated in the repository": "No se indica en el repositorio",
  },
  "pt-BR": {
    "Not in the repository": "Não está no repositório",
    "Not in railway.toml": "Não está em railway.toml",
    "Not read from the account": "Não foi lido da conta",
    "Not read from the store": "Não foi lido da loja",
    "Not read from the business account": "Não foi lido da conta do negócio",
    "Not stated in the repository": "Não está indicado no repositório",
  },
  ar: {
    "Not in the repository": "غير موجود في المستودع",
    "Not in railway.toml": "غير موجود في railway.toml",
    "Not read from the account": "لم يُقرأ من الحساب",
    "Not read from the store": "لم يُقرأ من المتجر",
    "Not read from the business account": "لم يُقرأ من حساب النشاط التجاري",
    "Not stated in the repository": "غير مذكور في المستودع",
  },
};

function localeKey(language: string) {
  const value = String(language || "en").toLowerCase();
  if (value.startsWith("pt")) return "pt-BR";
  if (value.startsWith("he") || value.startsWith("iw")) return "he";
  if (value.startsWith("es")) return "es";
  if (value.startsWith("ar")) return "ar";
  return "en";
}

export function registryDisplay(language: string, row: (typeof registry.rows)[number]): Display {
  const code = localeKey(language);
  if (code === "en") return { service: row.service, status: row.status, region: row.region };
  return {
    service: service[code][row.service] || row.service,
    status: status[code][row.status] || row.status,
    region: region[code][row.region] || row.region,
  };
}
