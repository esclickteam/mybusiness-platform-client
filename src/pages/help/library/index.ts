import { HELP_ARTICLES } from "./articles";
import type { HelpArticleCopy, HelpLocale } from "./types";

export function readArticle(
  locale: HelpLocale,
  categoryId: string,
  guideId: string
): HelpArticleCopy | null {
  return HELP_ARTICLES[`${categoryId}/${guideId}`]?.[locale] ?? null;
}

export function articleSearchText(copy: HelpArticleCopy): string {
  return [
    copy.title,
    copy.summary,
    copy.purpose,
    copy.example,
    copy.tip,
    copy.warning,
    ...copy.keywords,
    ...copy.before,
    ...copy.steps,
    ...copy.settings,
    ...copy.faq.flatMap((item) => [item.q, item.a]),
  ].join(" ");
}
