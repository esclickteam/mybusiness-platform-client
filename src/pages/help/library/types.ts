export const HELP_LOCALES = ["he", "en", "es", "pt-BR", "ar"] as const;

export type HelpLocale = (typeof HELP_LOCALES)[number];

export const HELP_UPDATED_ISO = "2026-12-17";

export type HelpArticleCopy = {
  title: string;
  summary: string;
  keywords: string[];
  purpose: string;
  before: string[];
  steps: string[];
  settings: string[];
  example: string;
  tip: string;
  warning: string;
  faq: Array<{ q: string; a: string }>;
  related: string[];
};

export function helpLocale(language: string | undefined): HelpLocale {
  const value = String(language || "en").toLowerCase();
  if (value.startsWith("he")) return "he";
  if (value.startsWith("ar")) return "ar";
  if (value.startsWith("es")) return "es";
  if (value.startsWith("pt")) return "pt-BR";
  return "en";
}
