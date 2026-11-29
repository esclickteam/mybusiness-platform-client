import clubEn from "./locales/club/en.json";
import clubHe from "./locales/club/he.json";
import clubEs from "./locales/club/es.json";
import clubPtBR from "./locales/club/pt-BR.json";
import clubAr from "./locales/club/ar.json";
import { saasMarketCopy } from "./saasMarketplace";
import { withWhatsappPerformance } from "./whatsappPerformanceCopy";
import { withMetaCostCopy } from "./metaCostCopy";

const CLUB = { en: clubEn, he: clubHe, es: clubEs, "pt-BR": clubPtBR, ar: clubAr };

/** Dashboard-only dictionaries. The public homepage does not download this chunk. */
export function packDashboardLocale(code, messages) {
  return withMetaCostCopy(
    withWhatsappPerformance(
      {
        ...messages,
        club: CLUB[code] || clubEn,
        saasMarket: saasMarketCopy[code] || saasMarketCopy.en,
      },
      code
    ),
    code
  );
}
