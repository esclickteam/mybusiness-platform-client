import i18n from "../i18n/i18n";

const COPY: Record<string, { title: string; body: string }> = {
  he: {
    title: "המודול הזה אינו זמין",
    body: "שיתופי פעולה, עריכת עמוד עסקי וצפייה בפרופיל הציבורי הוסרו מהממשק העסקי.",
  },
  en: {
    title: "This module is not available",
    body: "Collaborations, business page editing, and the public profile were removed from the business interface.",
  },
  es: {
    title: "Este módulo no está disponible",
    body: "Las colaboraciones, la edición de la página de negocio y el perfil público se quitaron de la interfaz.",
  },
  pt: {
    title: "Este módulo não está disponível",
    body: "Colaborações, edição da página do negócio e o perfil público foram removidos da interface.",
  },
  ar: {
    title: "هذه الوحدة غير متاحة",
    body: "أُزيلت التعاونات وتحرير صفحة العمل والملف العام من واجهة العمل.",
  },
};

function languageKey(language: string) {
  const code = String(language || "he").toLowerCase();
  if (code.startsWith("pt")) return "pt";
  if (code.startsWith("es")) return "es";
  if (code.startsWith("ar")) return "ar";
  if (code.startsWith("en")) return "en";
  return "he";
}

export default function RetiredBusinessModule() {
  const copy = COPY[languageKey(i18n.language)] || COPY.he;
  return (
    <main className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <h1 className="text-xl font-semibold text-[#111932]">{copy.title}</h1>
      <p className="mt-2 text-sm text-[#475569]">{copy.body}</p>
    </main>
  );
}
