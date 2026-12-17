import type { ProductHelpCategoryId } from "../productHelpAccess";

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

export type HelpFigure = {
  src: string;
  crop: "start" | "end" | "none";
  mark: string;
};

export const HELP_FIGURES: Record<
  ProductHelpCategoryId,
  { he: HelpFigure; en: HelpFigure }
> = {
  crm: {
    he: {
      src: "/demo-media/home/screens/he-desktop-crm-list.webp",
      crop: "end",
      mark: "42% 8% 4% 4%",
    },
    en: {
      src: "/demo-media/home/screens/en-desktop-crm-list.webp",
      crop: "start",
      mark: "42% 8% 4% 4%",
    },
  },
  automations: {
    he: {
      src: "/demo-media/home/screens/he-desktop-automation.webp",
      crop: "end",
      mark: "28% 18% 22% 18%",
    },
    en: {
      src: "/demo-media/home/screens/en-desktop-automation.webp",
      crop: "start",
      mark: "28% 18% 22% 18%",
    },
  },
  whatsapp: {
    he: {
      src: "/demo-media/home/screens/he-desktop-whatsapp.webp",
      crop: "none",
      mark: "58% 6% 8% 6%",
    },
    en: {
      src: "/demo-media/home/screens/en-desktop-whatsapp.webp",
      crop: "none",
      mark: "58% 6% 8% 6%",
    },
  },
  meta: {
    he: {
      src: "/demo-media/home/screens/he-desktop-campaigns.webp",
      crop: "end",
      mark: "46% 6% 8% 6%",
    },
    en: {
      src: "/demo-media/home/screens/en-desktop-campaigns.webp",
      crop: "start",
      mark: "46% 6% 8% 6%",
    },
  },
  websites: {
    he: {
      src: "/demo-media/films/he/desktop/websites.jpg",
      crop: "end",
      mark: "18% 8% 28% 8%",
    },
    en: {
      src: "/demo-media/films/en/desktop/websites.jpg",
      crop: "start",
      mark: "18% 8% 28% 8%",
    },
  },
};

export function helpLocale(language: string | undefined): HelpLocale {
  const value = String(language || "en").toLowerCase();
  if (value.startsWith("he")) return "he";
  if (value.startsWith("ar")) return "ar";
  if (value.startsWith("es")) return "es";
  if (value.startsWith("pt")) return "pt-BR";
  return "en";
}
