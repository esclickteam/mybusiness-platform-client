type HomePack = Record<string, string>;

const packs: Record<string, HomePack> = {};

function packKey(language: string) {
  const value = String(language || "en").toLowerCase();
  if (value.startsWith("es")) return "es";
  if (value.startsWith("pt")) return "pt";
  if (value.startsWith("ar")) return "ar";
  return "";
}

export async function preloadHomeCopy(language: string) {
  const key = packKey(language);
  if (!key || packs[key]) return;
  if (key === "es") packs.es = (await import("./home-packs/es.json")).default;
  else if (key === "pt") packs.pt = (await import("./home-packs/pt.json")).default;
  else packs.ar = (await import("./home-packs/ar.json")).default;
}

export function homeText(language: string, hebrew: string, english: string) {
  const value = String(language || "en").toLowerCase();
  if (value.startsWith("he") || value.startsWith("iw")) return hebrew;
  const pack = packs[packKey(language)];
  if (!pack) return english;
  return pack[english] || english;
}

export function homeButtonLabel(language: string, english: string) {
  return homeText(language, english, english);
}
