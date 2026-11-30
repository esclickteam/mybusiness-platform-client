/** Directory landing for /search. Result URLs with a query stay out of the index. */

export const BUSINESS_SEARCH_COPY = {
  en: {
    title: "Find a business | BizUply",
    description: "Search businesses that published a profile. A result is not a recommendation or a partnership.",
    crumb: "Business search",
    h1: "Find a business",
    found: "businesses found",
    clear: "Clear filters",
    city: "City",
    profession: "Profession",
    namePlaceholder: "Business name",
    loading: "Loading businesses",
    empty: "No businesses found.",
    previous: "Previous",
    next: "Next",
  },
  he: {
    title: "מציאת עסק | BizUply",
    description: "חיפוש עסקים שפרסמו פרופיל. תוצאה אינה המלצה ואינה שותפות.",
    crumb: "מציאת עסק",
    h1: "מציאת עסק",
    found: "עסקים נמצאו",
    clear: "ניקוי סינון",
    city: "עיר",
    profession: "מקצוע",
    namePlaceholder: "שם העסק",
    loading: "טוען עסקים",
    empty: "לא נמצאו עסקים.",
    previous: "הקודם",
    next: "הבא",
  },
  es: {
    title: "Encontrar un negocio | BizUply",
    description: "Busque negocios que publicaron un perfil. Un resultado no es una recomendación ni una alianza.",
    crumb: "Búsqueda de negocios",
    h1: "Encontrar un negocio",
    found: "negocios encontrados",
    clear: "Quitar filtros",
    city: "Ciudad",
    profession: "Profesión",
    namePlaceholder: "Nombre del negocio",
    loading: "Cargando negocios",
    empty: "No se encontraron negocios.",
    previous: "Anterior",
    next: "Siguiente",
  },
  "pt-BR": {
    title: "Encontrar um negócio | BizUply",
    description: "Pesquise negócios que publicaram um perfil. Um resultado não é uma recomendação nem uma parceria.",
    crumb: "Busca de negócios",
    h1: "Encontrar um negócio",
    found: "negócios encontrados",
    clear: "Limpar filtros",
    city: "Cidade",
    profession: "Profissão",
    namePlaceholder: "Nome do negócio",
    loading: "Carregando negócios",
    empty: "Nenhum negócio encontrado.",
    previous: "Anterior",
    next: "Seguinte",
  },
  ar: {
    title: "العثور على عمل | BizUply",
    description: "ابحثوا عن أعمال نشرت ملفاً. النتيجة ليست توصية وليست شراكة.",
    crumb: "البحث عن عمل",
    h1: "العثور على عمل",
    found: "أعمال وُجدت",
    clear: "مسح التصفية",
    city: "المدينة",
    profession: "المهنة",
    namePlaceholder: "اسم العمل",
    loading: "جارٍ تحميل الأعمال",
    empty: "لم يُعثر على أعمال.",
    previous: "السابق",
    next: "التالي",
  },
};

export function businessSearchCopy(locale) {
  return BUSINESS_SEARCH_COPY[locale] || BUSINESS_SEARCH_COPY.en;
}

export function businessSearchPrerender(locale) {
  const copy = businessSearchCopy(locale);
  return `<main><h1>${copy.h1}</h1><p>${copy.description}</p><form><label>${copy.profession}</label><label>${copy.city}</label><label>${copy.namePlaceholder}</label></form><p>${copy.empty}</p></main>`;
}
