import "@testing-library/jest-dom/vitest";
import { i18nReady } from "./i18n/i18n";
import { ensureTemplateLexicon } from "./i18n/localizeBuiltInTemplateSeed";

await i18nReady;
await ensureTemplateLexicon();
