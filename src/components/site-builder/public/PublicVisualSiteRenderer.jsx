import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Helmet } from "react-helmet-async";

import { useStudioTemplateRenderer } from "../studio/data/templates/useStudioTemplateRenderer";
import { resolvePageSeoMeta } from "../studio/utils/pageSeoUtils";
import { VisualLibraryPageProvider } from "../runtime/visualLibraryPage";

import { buildVisualRuntimeCss } from "../studio/visual-editor/utils/visualCssRuntime";
import {
  readVisualAnimations,
  readVisualStyles,
} from "../studio/visual-editor/utils/visualData";
import { syncSitePageTitlesIntoVisualData } from "../studio/visual-editor/utils/syncNavWithSitePages";
import { applySharedChromeScalarsToVisualData } from "../studio/visual-editor/utils/visualSharedChrome";
import {
  applyCustomCodeToDocument,
  injectHtmlIntoElement,
  mergeCustomCodeLayers,
} from "../studio/visual-editor/utils/visualCustomCodeRuntime";

import PublicSitePluginOverlays from "./PublicSitePluginOverlays";
import PublicSiteLoader from "../../ui/PublicSiteLoader";
import { useTemplateLexicon } from "../../../i18n/localizeBuiltInTemplateSeed";
import { mergeCountdownSettings } from "./countdownPublicUtils";
import { mountCountdownWidgets } from "../../site-plugins/countdown/mountCountdownWidgets";
import { mountBookingWidgets } from "../../site-plugins/booking/mountBookingWidgets";
import { mountPublicLeadForms } from "./mountPublicLeadForms";
import { mountPublicPortalWidgets } from "./mountPublicPortalWidgets";
import {
  findPortalPageForFriendlyPath,
  hasRenderableDesignedPortalPage,
} from "./portalSitePaths";
import {
  getCurrentPathname,
  getFallbackPageId,
  getPagePath,
  normalizePublicPath,
  resolvePublicPathForPageId,
  stripPublicLanguagePrefix,
} from "./publicTemplatePagePath";
import {
  applyAllVisualDataToDom,
  applyVisualResponsiveToDom,
  hostAlreadyHasOwnLinks,
  prepareAllVideosInDom,
} from "../studio/visual-editor/utils/visualDomApply";
import {
  bindClientPortalVariables,
  readClientPortalRuntimeValues,
} from "../studio/visual-editor/utils/bindClientPortalVariables";
import { applySitePageNavSubmenusToDom } from "../studio/visual-editor/utils/applySitePageNavSubmenusToDom";
import { enhanceTemplateMobileNav } from "../studio/visual-editor/utils/enhanceTemplateMobileNav";
import {
  applyMediaFitStyles,
  preserveVisualMediaBoxSize,
} from "../studio/visual-editor/utils/visualMediaUtils";
import {
  isStoreBoundVisualContentKey,
  stripStoreBoundVisualImageOverrides,
} from "../studio/data/templates/shared/storeCatalogSync";
import { templateResponsiveCss } from "../studio/data/templates/shared/templateResponsiveCss";

import {
  readSiteAnalyticsContext,
  trackBizuplyPageView,
} from "@/utils/bizuplyAnalytics";
import i18n from "../../../i18n/i18n";
import { coerceSupportedLanguage } from "../../../i18n/localeUtils";

const PUBLIC_BASE_CSS = `
html,
body,
#root {
  width: 100%;
  min-height: 100%;
  margin: 0;
}

html {
  scroll-behavior: smooth;
}

body {
  overflow-x: hidden;
  background: #ffffff;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

/* Foundation accessibility for all published sites */
:focus-visible {
  outline: 3px solid #7c3aed;
  outline-offset: 3px;
}

.bizuply-skip-link {
  position: absolute;
  top: -100px;
  right: 16px;
  z-index: 2147483646;
  background: #7c3aed;
  color: #fff;
  font-weight: 800;
  font-size: 14px;
  padding: 10px 16px;
  border-radius: 10px;
  text-decoration: none;
  box-shadow: 0 8px 24px rgba(37, 65, 245, 0.35);
}

.bizuply-skip-link:focus,
.bizuply-skip-link:focus-visible {
  top: 16px;
  outline: 3px solid #c4b5fd;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

.bizuply-public-mini-site,
.bizuply-public-render-root,
[data-bizuply-published-html="true"],
[data-bizuply-template-fallback="true"] {
  width: 100%;
  min-height: 100vh;
}

.bizuply-public-mini-site {
  overflow-x: hidden;
  background: #ffffff;
}

.bizuply-public-mini-site img,
.bizuply-public-mini-site video,
.bizuply-public-mini-site canvas,
.bizuply-public-mini-site svg {
  max-width: 100%;
}

.bizuply-public-mini-site video {
  display: block;
}

[data-bizuply-published-html="true"],
[data-bizuply-template-fallback="true"] {
  display: block !important;
  visibility: visible !important;
}

/*
  הגנה לתבניות עם reveal שמתחילות ב-opacity:0.
  מסירים את מצב ההתחלה רק מאלמנטים שמסומנים כאנימציה/reveal,
  ולא מכל אלמנט מוסתר באתר.
*/
[data-bizuply-published-html="true"] [data-reveal],
[data-bizuply-published-html="true"] [data-animate],
[data-bizuply-published-html="true"] [data-motion],
[data-bizuply-published-html="true"] .bizuply-reveal-up,
[data-bizuply-template-fallback="true"] [data-reveal],
[data-bizuply-template-fallback="true"] [data-animate],
[data-bizuply-template-fallback="true"] [data-motion],
[data-bizuply-template-fallback="true"] .bizuply-reveal-up {
  opacity: 1 !important;
  visibility: visible !important;
  transform: none !important;
}

/* Site Menu sub-pages dropdown (all templates) — overlay under header link */
[data-bizuply-nav-item] {
  position: relative;
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  overflow: visible;
}

header,
nav,
[data-template-section-type="header"],
[data-section-kind="header"] {
  overflow: visible !important;
}

[data-bizuply-nav-item] > :first-child {
  display: inline-flex !important;
  align-items: center;
  gap: 0.35em;
}

/* Thin down "V" chevron (HubSpot / SaaS style) */
[data-bizuply-nav-chevron="true"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 0.7em;
  height: 0.45em;
  flex: 0 0 auto;
  margin-inline-start: 0.1em;
  opacity: 0.95;
  pointer-events: none;
  transition: transform 0.18s ease;
  color: inherit;
}

[data-bizuply-nav-chevron="true"] svg {
  display: block;
  width: 0.65em;
  height: 0.4em;
  stroke: currentColor;
  fill: none;
}

[data-bizuply-nav-item].is-open [data-bizuply-nav-chevron="true"],
[data-bizuply-nav-item]:hover [data-bizuply-nav-chevron="true"],
[data-bizuply-nav-item]:focus-within [data-bizuply-nav-chevron="true"] {
  transform: rotate(180deg);
}

/* Outer = hover bridge; inner panel = visible surface (no dead click gap) */
[data-bizuply-nav-submenu="true"],
header [data-bizuply-nav-submenu="true"],
[data-template-section-type="header"] [data-bizuply-nav-submenu="true"] {
  position: absolute;
  inset-inline-start: 0;
  top: 100%;
  display: none;
  flex-direction: column;
  align-items: stretch;
  min-width: max(11rem, 100%);
  padding: 0.45rem 0 0;
  margin: 0;
  list-style: none;
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  z-index: 200;
  pointer-events: auto;
}

[data-bizuply-nav-item].is-open > [data-bizuply-nav-submenu="true"],
[data-bizuply-nav-item]:hover > [data-bizuply-nav-submenu="true"],
[data-bizuply-nav-item]:focus-within > [data-bizuply-nav-submenu="true"] {
  display: flex;
}

[data-bizuply-nav-submenu-panel="true"] {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.15rem;
  padding: 0.45rem 0.35rem;
  background: #ffffff !important;
  color: #111827 !important;
  -webkit-text-fill-color: #111827 !important;
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 0.65rem;
  box-shadow: 0 14px 34px rgba(15, 23, 42, 0.18);
  pointer-events: auto;
}

[data-bizuply-nav-submenu="true"] a,
[data-bizuply-nav-submenu="true"] button,
header [data-bizuply-nav-submenu="true"] a,
header [data-bizuply-nav-submenu="true"] button,
[data-template-section-type="header"] [data-bizuply-nav-submenu="true"] a,
[data-template-section-type="header"] [data-bizuply-nav-submenu="true"] button {
  display: block;
  width: 100%;
  text-align: inherit;
  padding: 0.55rem 0.75rem;
  border: 0;
  border-radius: 0.45rem;
  background: transparent !important;
  color: #111827 !important;
  -webkit-text-fill-color: #111827 !important;
  opacity: 1 !important;
  font: inherit;
  font-weight: 700;
  text-decoration: none !important;
  cursor: pointer;
  white-space: nowrap;
  pointer-events: auto !important;
  position: relative;
  z-index: 1;
}

[data-bizuply-nav-submenu="true"] a *,
[data-bizuply-nav-submenu="true"] button *,
header [data-bizuply-nav-submenu="true"] a *,
header [data-bizuply-nav-submenu="true"] button *,
[data-template-section-type="header"] [data-bizuply-nav-submenu="true"] a *,
[data-template-section-type="header"] [data-bizuply-nav-submenu="true"] button * {
  color: #111827 !important;
  -webkit-text-fill-color: #111827 !important;
  opacity: 1 !important;
  pointer-events: none;
}

[data-bizuply-nav-submenu="true"] a:hover,
[data-bizuply-nav-submenu="true"] button:hover,
[data-bizuply-nav-submenu="true"] a.is-active,
[data-bizuply-nav-submenu="true"] button.is-active,
header [data-bizuply-nav-submenu="true"] a:hover,
header [data-bizuply-nav-submenu="true"] button:hover,
[data-template-section-type="header"] [data-bizuply-nav-submenu="true"] a:hover,
[data-template-section-type="header"] [data-bizuply-nav-submenu="true"] button:hover {
  background: rgba(15, 23, 42, 0.08) !important;
  color: #0f172a !important;
  -webkit-text-fill-color: #0f172a !important;
}

[data-bizuply-nav-child-hidden="true"] {
  display: none !important;
}
`;

const EDITOR_ONLY_SELECTOR = [
  "[data-visual-editor-overlay]",
  "[data-visual-selection-overlay]",
  "[data-visual-hover-overlay]",
  "[data-visual-resize-overlay]",
  "[data-visual-resize-handle]",
  "[data-visual-drag-handle]",
  "[data-visual-toolbar]",
  "[data-visual-floating-toolbar]",
  "[data-visual-context-menu]",
  "[data-visual-inspector]",
  "[data-editor-only]",
  "[data-bizuply-editor-only]",
].join(",");

const EDITOR_ONLY_ATTRIBUTES = [
  "contenteditable",
  "draggable",
  "aria-selected",
  "data-visual-selected",
  "data-visual-hovered",
  "data-visual-inline-editing",
  "data-visual-dragging",
  "data-visual-resizing",
  "data-editor-active",
  "data-editor-hovered",
];

function asPlainObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  return value;
}

/*
  אוספי העורך הוויזואלי שמכריעים אם מדובר באתר visual-react מלא.
  אם קיים אחד מהם עם תוכן ממשי, מקור האמת הוא ה-data (snapshot נקי),
  ולכן עדיף לרנדר מהתבנית + data — בדיוק כמו בעורך — במקום מ-HTML snapshot
  שעלול לסטות ממצב העורך (למשל background-image שנצרב לתמונת ה-hero).
*/
const VISUAL_EDITOR_COLLECTION_KEYS = [
  "__content",
  "__styles",
  "__layout",
  "__attributes",
  "__responsive",
  "__animations",
  "__deletedElements",
  "__hiddenElements",
  "__insertedElements",
  "__insertedSections",
  "__sectionOrder",
];

function countMeaningfulVisualEntries(value) {
  const data = asPlainObject(value);

  return VISUAL_EDITOR_COLLECTION_KEYS.reduce((total, key) => {
    const collection = data[key];

    if (
      !collection ||
      typeof collection !== "object" ||
      Array.isArray(collection)
    ) {
      return total;
    }

    return total + Object.keys(collection).length;
  }, 0);
}

function hasMeaningfulVisualData(value) {
  return countMeaningfulVisualEntries(value) > 0;
}

function isLibraryOrBlankVisualData(value) {
  const data = asPlainObject(value);

  return (
    data.__blankVisualPage === true ||
    data.__libraryPage === true ||
    Boolean(safeString(data.__libraryPageTemplateId))
  );
}

function isLibraryOrBlankPage(page) {
  const source = asPlainObject(page);
  const pageId = safeString(source.id);

  if (
    source.__blankVisualPage === true ||
    source.__libraryPage === true ||
    safeString(source.type).toLowerCase() === "blank" ||
    Boolean(safeString(source.libraryPageTemplateId)) ||
    Boolean(safeString(source.__libraryPageTemplateId)) ||
    // Studio library pages are created with uid("page") → page_…
    /^page[_-]/i.test(pageId)
  ) {
    return true;
  }

  return [
    source.data,
    source.templateData,
    asPlainObject(source.projectData).data,
    asPlainObject(source.projectData).templateData,
    asPlainObject(source.visualEditorPayload).data,
    asPlainObject(source.visualEditorPayload).templateData,
  ].some((candidate) => isLibraryOrBlankVisualData(candidate));
}

function isHomeActivePage(page) {
  const source = asPlainObject(page);

  return (
    source.isHome === true ||
    safeString(source.id) === "home" ||
    getPagePath(source) === ""
  );
}

function pickBestVisualCandidate(candidates) {
  const validCandidates = candidates
    .filter((candidate) => hasMeaningfulVisualData(candidate.value))
    .map((candidate) => {
      const timestamp = Date.parse(safeString(candidate.updatedAt));

      return {
        ...candidate,
        richness: countMeaningfulVisualEntries(candidate.value),
        timestamp: Number.isFinite(timestamp) ? timestamp : 0,
        libraryBoost: isLibraryOrBlankVisualData(candidate.value)
          ? 1
          : 0,
      };
    })
    .sort(
      (left, right) =>
        // Newest publish wins across every template. Richness is only a
        // tie-breaker so an older fatter snapshot cannot hide the latest edit.
        right.libraryBoost - left.libraryBoost ||
        right.timestamp - left.timestamp ||
        right.priority - left.priority ||
        right.richness - left.richness,
    );

  return asPlainObject(validCandidates[0]?.value);
}

function safeString(value) {
  return typeof value === "string" ? value : "";
}

function normalizeTemplateKey(value) {
  return safeString(value).trim().toLowerCase();
}

function resolveActivePage(site, pathname) {
  const source = asPlainObject(site);
  const pages = Array.isArray(source.pages) ? source.pages : [];
  const currentPath = stripPublicLanguagePrefix(pathname);

  const responseActivePage = asPlainObject(source.activePage);

  if (Object.keys(responseActivePage).length > 0) {
    const activePath = getPagePath(responseActivePage);

    if (
      activePath === currentPath ||
      (!currentPath &&
        (responseActivePage.isHome ||
          responseActivePage.id === "home" ||
          activePath === ""))
    ) {
      return responseActivePage;
    }
  }

  if (!pages.length) return responseActivePage;

  const exactPage = pages.find((page) => {
    const sourcePage = asPlainObject(page);
    const pagePath = getPagePath(sourcePage);
    const pageId = normalizePublicPath(
      safeString(sourcePage.id),
    );

    if (!currentPath) {
      return (
        sourcePage.isHome === true ||
        sourcePage.id === "home" ||
        pagePath === ""
      );
    }

    return pagePath === currentPath || pageId === currentPath;
  });

  const exactPath = currentPath ? `/${currentPath}` : "/";
  const exactIsEmptyAuthStub =
    Boolean(exactPage) &&
    /^(login|signin|register|signup|account|my-account)$/i.test(currentPath) &&
    !hasRenderableDesignedPortalPage(source, exactPath);
  if (exactPage && !exactIsEmptyAuthStub) return exactPage;

  const aliasedPortalPage = currentPath
    ? findPortalPageForFriendlyPath(source, `/${currentPath}`)
    : null;
  if (
    aliasedPortalPage &&
    hasRenderableDesignedPortalPage(source, `/${currentPath}`)
  ) {
    return aliasedPortalPage;
  }

  const activePageId = safeString(source.activePageId);

  const activeById = pages.find(
    (page) =>
      safeString(asPlainObject(page).id) === activePageId,
  );

  /*
    Never treat the editor's last activePageId (often home) as a match for a
    different public URL — that made /pricing-services render the homepage.
  */
  if (activeById) {
    const byIdPath = getPagePath(activeById);
    const byId = asPlainObject(activeById);
    const byIdKey = normalizePublicPath(safeString(byId.id));

    if (
      !currentPath ||
      byIdPath === currentPath ||
      byIdKey === currentPath
    ) {
      return activeById;
    }
  }

  const homePage = pages.find((page) => {
    const sourcePage = asPlainObject(page);

    return (
      sourcePage.isHome === true ||
      sourcePage.id === "home"
    );
  });

  /*
    Unknown public paths fall back to HOME — never to the editor's last
    active page (that used to open login/register when the slug was wrong).
  */
  if (currentPath) {
    return homePage || pages[0] || responseActivePage;
  }

  return homePage || pages[0] || responseActivePage;
}

function readTemplateKey(site, activePage) {
  const source = asPlainObject(site);
  const page = asPlainObject(activePage);

  const siteProjectData = asPlainObject(source.projectData);
  const pageProjectData = asPlainObject(page.projectData);
  const sitePayload = asPlainObject(source.visualEditorPayload);
  const pagePayload = asPlainObject(page.visualEditorPayload);

  return normalizeTemplateKey(
    safeString(source.templateKey) ||
      safeString(source.templateId) ||
      safeString(page.templateKey) ||
      safeString(page.templateId) ||
      safeString(siteProjectData.templateKey) ||
      safeString(pageProjectData.templateKey) ||
      safeString(sitePayload.templateKey) ||
      safeString(pagePayload.templateKey),
  );
}

function readTemplateData(site, activePage, explicitData) {
  const explicit = asPlainObject(explicitData);
  const source = asPlainObject(site);
  const page = asPlainObject(activePage);
  const siteProjectData = asPlainObject(source.projectData);
  const pageProjectData = asPlainObject(page.projectData);
  const sitePayload = asPlainObject(source.visualEditorPayload);
  const pagePayload = asPlainObject(page.visualEditorPayload);
  /*
    Any non-home page (library/blank OR regular template pages) must use its
    own visual snapshot. Site-level data is usually the home page and must
    never win just because it has more keys.
  */
  const preferPageScoped = !isHomeActivePage(page);

  const pageCandidates = [
    {
      value: pagePayload.data,
      updatedAt: pagePayload.updatedAt || page.updatedAt,
      priority: 200,
    },
    {
      value: pagePayload.templateData,
      updatedAt: pagePayload.updatedAt || page.updatedAt,
      priority: 195,
    },
    {
      value: page.data,
      updatedAt: page.updatedAt,
      priority: 190,
    },
    {
      value: page.templateData,
      updatedAt: page.updatedAt,
      priority: 185,
    },
    {
      value: pageProjectData.data,
      updatedAt: pageProjectData.updatedAt || page.updatedAt,
      priority: 180,
    },
    {
      value: pageProjectData.templateData,
      updatedAt: pageProjectData.updatedAt || page.updatedAt,
      priority: 175,
    },
  ];

  const siteCandidates = [
    {
      value: source.data,
      updatedAt:
        source.updatedAt ||
        source.__publicFetchedAt ||
        siteProjectData.updatedAt,
      priority: 140,
    },
    {
      value: siteProjectData.data,
      updatedAt: siteProjectData.updatedAt || source.updatedAt,
      priority: 135,
    },
    {
      value: siteProjectData.templateData,
      updatedAt: siteProjectData.updatedAt || source.updatedAt,
      priority: 130,
    },
    {
      value: sitePayload.data,
      updatedAt: sitePayload.updatedAt || source.updatedAt,
      priority: 125,
    },
    {
      value: sitePayload.templateData,
      updatedAt: sitePayload.updatedAt || source.updatedAt,
      priority: 120,
    },
    {
      value: source.templateData,
      updatedAt: source.updatedAt,
      priority: 115,
    },
  ];

  if (preferPageScoped) {
    if (hasMeaningfulVisualData(explicit)) {
      return explicit;
    }

    const pageScoped = pickBestVisualCandidate(pageCandidates);
    if (hasMeaningfulVisualData(pageScoped)) {
      return pageScoped;
    }

    const blankOnly = pageCandidates.find((candidate) =>
      isLibraryOrBlankVisualData(candidate.value),
    );
    if (blankOnly) {
      return asPlainObject(blankOnly.value);
    }

    /*
      Library pages must never fall back to richer home/site data — that leaves
      /gallery-four with an empty insert host after template bodies are hidden.
      Regular non-home pages without their own data also stay page-scoped.
    */
    const anyPageData = pageCandidates.find((candidate) => {
      const value = asPlainObject(candidate.value);
      return Object.keys(value).length > 0;
    });
    if (anyPageData) {
      return asPlainObject(anyPageData.value);
    }

    if (Object.keys(explicit).length > 0) {
      return explicit;
    }

    if (isLibraryOrBlankPage(page)) {
      return {
        __blankVisualPage: true,
        __libraryPage: true,
      };
    }

    // Non-home template page with no page data: newest site-level as fallback.
    return pickBestVisualCandidate(siteCandidates);
  }

  if (hasMeaningfulVisualData(explicit)) {
    return explicit;
  }

  /*
    Home page: newest meaningful snapshot wins across site/page copies so the
    latest publish is what every template renders publicly.
  */
  return pickBestVisualCandidate([
    ...pageCandidates,
    ...siteCandidates,
  ]);
}

/**
 * Header/footer are shared by the whole site. Older records only stored the
 * chrome on the page that was open at publish time, so fall back to any page
 * (or the site snapshot) that has it.
 */
function withResolvedSharedChrome(site, activePage, visualData) {
  const data = asPlainObject(visualData);
  if (Object.keys(asPlainObject(data.__sharedChrome)).length) return data;

  const source = asPlainObject(site);
  const page = asPlainObject(activePage);
  const sitePages = Array.isArray(source.pages) ? source.pages : [];

  const candidates = [
    page.data,
    page.templateData,
    asPlainObject(page.projectData).data,
    asPlainObject(page.visualEditorPayload).data,
    source.data,
    source.templateData,
    asPlainObject(source.projectData).data,
    asPlainObject(source.visualEditorPayload).data,
    ...sitePages.flatMap((sitePage) => {
      const entry = asPlainObject(sitePage);
      return [
        entry.data,
        entry.templateData,
        asPlainObject(entry.projectData).data,
        asPlainObject(entry.visualEditorPayload).data,
      ];
    }),
  ];

  for (const candidate of candidates) {
    const sharedChrome = asPlainObject(asPlainObject(candidate).__sharedChrome);
    if (Object.keys(sharedChrome).length) {
      return { ...data, __sharedChrome: sharedChrome };
    }
  }

  return data;
}

function getHtmlCandidates(site, activePage) {
  const source = asPlainObject(site);
  const page = asPlainObject(activePage);
  const pageContent = asPlainObject(page.content);
  const pageUpdatedAt =
    asPlainObject(page.projectData).updatedAt || page.updatedAt;
  const siteUpdatedAt =
    asPlainObject(source.projectData).updatedAt || source.updatedAt;

  return [
    {
      source: "activePage.htmlSnapshot",
      value: safeString(page.htmlSnapshot),
      updatedAt: pageUpdatedAt,
      priority: 10,
    },
    {
      source: "activePage.html",
      value: safeString(page.html),
      updatedAt: pageUpdatedAt,
      priority: 120,
    },
    {
      source: "activePage.content.html",
      value: safeString(pageContent.html),
      updatedAt: pageUpdatedAt,
      priority: 100,
    },
    {
      source: "activePage.publishedHtml",
      value: safeString(page.publishedHtml),
      updatedAt: pageUpdatedAt,
      priority: 110,
    },
    {
      source: "site.htmlSnapshot",
      value: safeString(source.htmlSnapshot),
      updatedAt: siteUpdatedAt,
      priority: 5,
    },
    {
      source: "site.html",
      value: safeString(source.html),
      updatedAt: siteUpdatedAt,
      priority: 80,
    },
  ];
}

function scoreHtml(value) {
  const html = safeString(value).trim();

  if (html.length < 20) {
    return {
      score: 0,
      html,
      textLength: 0,
      elementCount: 0,
      mediaCount: 0,
      sectionCount: 0,
    };
  }

  if (typeof DOMParser === "undefined") {
    const plainText = html
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return {
      score: plainText.length + Math.min(html.length / 100, 100),
      html,
      textLength: plainText.length,
      elementCount: 1,
      mediaCount: 0,
      sectionCount: 0,
    };
  }

  try {
    const documentValue = new DOMParser().parseFromString(
      html,
      "text/html",
    );

    documentValue
      .querySelectorAll(
        "script, style, meta, link, noscript, template",
      )
      .forEach((node) => node.remove());

    const body = documentValue.body;
    const textLength = String(body.textContent || "")
      .replace(/\s+/g, " ")
      .trim().length;

    const elementCount = body.querySelectorAll("*").length;
    const mediaCount = body.querySelectorAll(
      "img, video, picture, svg, canvas, iframe",
    ).length;

    const sectionCount = body.querySelectorAll(
      "header, main, section, article, footer, form, nav",
    ).length;

    const visibleStructureCount = body.querySelectorAll(
      "h1, h2, h3, p, a, button, input, textarea, select, img, video",
    ).length;

    const editorShellPenalty = body.querySelector(
      '[data-template-visual-editor="true"]',
    )
      ? 500
      : 0;

    const score =
      textLength +
      elementCount * 2 +
      mediaCount * 120 +
      sectionCount * 40 +
      visibleStructureCount * 20 -
      editorShellPenalty;

    return {
      score: Math.max(0, score),
      html,
      textLength,
      elementCount,
      mediaCount,
      sectionCount,
    };
  } catch {
    return {
      score: html.length > 100 ? 10 : 0,
      html,
      textLength: 0,
      elementCount: 0,
      mediaCount: 0,
      sectionCount: 0,
    };
  }
}

function chooseBestPublishedHtml(site, activePage) {
  const scored = getHtmlCandidates(site, activePage)
    .map((candidate) => {
      const timestamp = Date.parse(safeString(candidate.updatedAt));

      return {
        ...candidate,
        ...scoreHtml(candidate.value),
        timestamp: Number.isFinite(timestamp) ? timestamp : 0,
      };
    })
    .sort(
      (left, right) =>
        right.timestamp - left.timestamp ||
        right.priority - left.priority ||
        right.score - left.score,
    );

  const isValidCandidate = (candidate) =>
    candidate.score >= 40 &&
    (candidate.textLength > 0 ||
      candidate.mediaCount > 0 ||
      candidate.sectionCount > 0);
  const selected =
    scored.find(
      (candidate) =>
        candidate.source.startsWith("activePage.") &&
        isValidCandidate(candidate),
    ) ||
    scored.find(
    (candidate) =>
      isValidCandidate(candidate),
    );

  return {
    html: selected?.html || "",
    source: selected?.source || "none",
    score: selected?.score || 0,
    candidates: scored.map((candidate) => ({
      source: candidate.source,
      score: candidate.score,
      length: candidate.html.length,
      textLength: candidate.textLength,
      elementCount: candidate.elementCount,
      mediaCount: candidate.mediaCount,
      sectionCount: candidate.sectionCount,
      updatedAt: candidate.updatedAt || "",
    })),
  };
}


function readSavedCss(site, activePage) {
  const source = asPlainObject(site);
  const page = asPlainObject(activePage);
  const pageContent = asPlainObject(page.content);

  return (
    safeString(page.css).trim() ||
    safeString(pageContent.css).trim() ||
    safeString(page.publishedCss).trim() ||
    safeString(source.css).trim()
  );
}

function joinCssParts(...parts) {
  const output = [];
  const seen = new Set();

  parts.forEach((part) => {
    const clean = safeString(part).trim();

    if (!clean || seen.has(clean)) return;

    seen.add(clean);
    output.push(clean);
  });

  return output.join("\n\n");
}

const GOOGLE_FONT_IMPORT_RE =
  /@import\s+(?:url\()?['"]?(https:\/\/fonts\.googleapis\.com\/css2?\?[^'")\s]+)['"]?\)?\s*;?/gi;

/** Pull Google Font @imports out of CSS so we can load them with CORS. */
function extractGoogleFontImports(cssText) {
  const source = safeString(cssText);
  const urls = [];
  const seen = new Set();

  source.replace(GOOGLE_FONT_IMPORT_RE, (_full, url) => {
    const href = safeString(url).trim();
    if (href && !seen.has(href)) {
      seen.add(href);
      urls.push(href);
    }
    return "";
  });

  const cssWithoutImports = source.replace(GOOGLE_FONT_IMPORT_RE, "").trim();
  return { css: cssWithoutImports, fontUrls: urls };
}

function getRendererRuntimeCss(renderer) {
  const source = asPlainObject(renderer);

  return joinCssParts(
    templateResponsiveCss,
    PUBLIC_BASE_CSS,
    safeString(source.runtimeCss),
    safeString(source.editorCss),
  );
}

function removeEditorArtifacts(root) {
  if (!root) return;

  root.querySelectorAll(EDITOR_ONLY_SELECTOR).forEach((node) => {
    node.remove();
  });

  const nodes = [
    root,
    ...Array.from(root.querySelectorAll("*")),
  ];

  nodes.forEach((node) => {
    EDITOR_ONLY_ATTRIBUTES.forEach((attribute) => {
      node.removeAttribute(attribute);
    });

    Array.from(node.attributes || []).forEach((attribute) => {
      const name = attribute.name.toLowerCase();

      if (
        name.startsWith("data-react") ||
        name.startsWith("data-selection-") ||
        name.startsWith("data-editor-runtime")
      ) {
        node.removeAttribute(attribute.name);
      }
    });
  });
}

function revealRuntimeAnimatedElements(root) {
  if (!root) return;

  const selectors = [
    "[data-reveal]",
    "[data-animate]",
    "[data-motion]",
    ".bizuply-reveal-up",
    ".opacity-0.translate-y-10",
    ".opacity-0.translate-y-12",
    ".opacity-0.translate-y-8",
  ];

  root.querySelectorAll(selectors.join(",")).forEach((node) => {
    node.style.opacity = "1";
    node.style.visibility = "visible";

    if (
      node.classList.contains("translate-y-10") ||
      node.classList.contains("translate-y-12") ||
      node.classList.contains("translate-y-8")
    ) {
      node.style.transform = "none";
    }
  });
}

function getPermanentMediaSource(item) {
  const source = asPlainObject(item);

  return safeString(
    source.secureUrl ||
      source.secure_url ||
      source.url ||
      source.src ||
      source.originalUrl,
  ).trim();
}

function getPublicMediaType(item, source) {
  const record = asPlainObject(item);
  const explicit = safeString(
    record.mediaType ||
      record.resourceType ||
      record.resource_type ||
      record.type,
  )
    .trim()
    .toLowerCase();

  if (explicit === "video" || explicit.startsWith("video/")) {
    return "video";
  }

  if (explicit === "image" || explicit.startsWith("image/")) {
    return "image";
  }

  const clean = safeString(source)
    .toLowerCase()
    .split("?")[0]
    .split("#")[0];

  if (
    clean.includes("/video/upload/") ||
    /\.(mp4|webm|mov|m4v|ogv|ogg)$/i.test(clean)
  ) {
    return "video";
  }

  return "image";
}

function safeVisualSelector(elementId) {
  const id = safeString(elementId).trim();

  if (!id) return "";

  const escaped =
    typeof CSS !== "undefined" && typeof CSS.escape === "function"
      ? CSS.escape(id)
      : id.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

  return `[data-visual-edit-id="${escaped}"]`;
}

function copyPublicMediaAttributes(from, to) {
  Array.from(from.attributes || []).forEach((attribute) => {
    const name = attribute.name.toLowerCase();

    if (
      name === "src" ||
      name === "poster" ||
      name === "alt" ||
      name === "controls" ||
      name === "autoplay" ||
      name === "muted" ||
      name === "loop" ||
      name === "preload"
    ) {
      return;
    }

    try {
      to.setAttribute(attribute.name, attribute.value);
    } catch {
      // Ignore an invalid attribute from an old snapshot.
    }
  });

  to.className = from.className || "";
  to.setAttribute("style", from.getAttribute("style") || "");
}

function createPublicVideo(documentValue, sourceNode, src, item) {
  const record = asPlainObject(item);
  const video = documentValue.createElement("video");

  copyPublicMediaAttributes(sourceNode, video);

  video.src = src;
  video.playsInline = true;
  video.preload = "auto";
  video.controls = false;
  video.loop = true;
  video.autoplay = true;
  video.muted = true;
  video.defaultMuted = true;

  video.setAttribute("autoplay", "");
  video.setAttribute("muted", "");
  video.setAttribute("loop", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("preload", "auto");
  video.removeAttribute("controls");

  const poster = safeString(record.poster).trim();

  if (poster) {
    video.poster = poster;
  }

  video.setAttribute("data-visual-current-src", src);
  video.setAttribute("data-video-src", src);
  video.setAttribute("data-visual-media-type", "video");
  video.setAttribute("data-resource-type", "video");
  video.setAttribute("playsinline", "true");

  const alt = safeString(record.alt || sourceNode.getAttribute("alt")).trim();

  if (alt) {
    video.setAttribute("title", alt);
    video.setAttribute("aria-label", alt);
  }

  /*
    נועלים את תיבת המדיה של העורך לפני שהווידאו מחליף img —
    אחרת יחס הפריים של הקובץ משנה את הגודל באתר הציבורי.
  */
  preserveVisualMediaBoxSize(sourceNode, video);
  applyMediaFitStyles(video);

  return video;
}

function createPublicImage(documentValue, sourceNode, src, item) {
  const record = asPlainObject(item);
  const image = documentValue.createElement("img");

  copyPublicMediaAttributes(sourceNode, image);

  image.src = src;
  image.alt = safeString(record.alt || sourceNode.getAttribute("title"));
  image.setAttribute("data-visual-current-src", src);
  image.setAttribute("data-image-src", src);
  image.setAttribute("data-visual-media-type", "image");
  image.setAttribute("data-resource-type", "image");

  return image;
}

function clearPublicMediaNode(mediaNode, item) {
  if (!mediaNode) return;

  const record = asPlainObject(item);
  const applyAsBackground =
    record.target === "background" ||
    record.background === true ||
    record.applyAsBackground === true;

  if (applyAsBackground) {
    mediaNode.style.removeProperty("background-image");
    mediaNode.removeAttribute("data-visual-background-src");
    return;
  }

  try {
    mediaNode.removeAttribute("src");
    mediaNode.src = "";
    if (mediaNode instanceof HTMLVideoElement) {
      mediaNode.load();
    }
  } catch {
    // noop
  }

  [
    "src",
    "data-visual-current-src",
    "data-image-src",
    "data-video-src",
    "poster",
  ].forEach((attribute) => mediaNode.removeAttribute(attribute));

  mediaNode.style.opacity = "0";
  mediaNode.setAttribute("data-visual-media-cleared", "true");
}

function materializePublicMedia(root, visualData) {
  if (!root) return;

  const data = asPlainObject(visualData);
  const content = asPlainObject(data.__content);

  Object.entries(content).forEach(([elementId, item]) => {
    // Live store catalog owns product/category images — never clear/override them.
    if (isStoreBoundVisualContentKey(elementId)) return;

    const record = asPlainObject(item);
    const source = getPermanentMediaSource(item);
    const hasMediaFields =
      record.src !== undefined ||
      record.secureUrl !== undefined ||
      record.secure_url !== undefined ||
      record.url !== undefined ||
      record.originalUrl !== undefined ||
      record.mediaType !== undefined ||
      record.resourceType !== undefined ||
      record.resource_type !== undefined ||
      record.target === "background" ||
      record.background === true ||
      record.applyAsBackground === true;

    const selector = safeVisualSelector(elementId);
    if (!selector) return;

    const selectedNode = root.querySelector(selector);
    if (!selectedNode) return;

    const mediaNode =
      selectedNode.matches("img, video")
        ? selectedNode
        : selectedNode.querySelector("img, video") || selectedNode;

    if (!source) {
      if (hasMediaFields) {
        clearPublicMediaNode(mediaNode, item);
      }
      return;
    }

    if (!mediaNode) return;

    const type = getPublicMediaType(item, source);

    if (type === "video" && mediaNode.tagName.toLowerCase() === "img") {
      const video = createPublicVideo(
        mediaNode.ownerDocument,
        mediaNode,
        source,
        item,
      );

      mediaNode.replaceWith(video);

      try {
        video.load();

        if (video.autoplay) {
          void video.play().catch(() => undefined);
        }
      } catch {
        // The browser will continue loading the source naturally.
      }

      return;
    }

    if (type === "image" && mediaNode.tagName.toLowerCase() === "video") {
      mediaNode.replaceWith(
        createPublicImage(
          mediaNode.ownerDocument,
          mediaNode,
          source,
          item,
        ),
      );
      return;
    }

    if (mediaNode instanceof HTMLVideoElement) {
      const previousSrc = String(
        mediaNode.getAttribute("data-visual-current-src") ||
          mediaNode.currentSrc ||
          mediaNode.getAttribute("src") ||
          "",
      );

      mediaNode.src = source;
      mediaNode.preload = "auto";
      mediaNode.playsInline = true;
      mediaNode.autoplay = true;
      mediaNode.muted = true;
      mediaNode.defaultMuted = true;
      mediaNode.loop = true;
      mediaNode.controls = false;

      mediaNode.setAttribute("autoplay", "");
      mediaNode.setAttribute("muted", "");
      mediaNode.setAttribute("loop", "");
      mediaNode.setAttribute("playsinline", "");
      mediaNode.setAttribute("preload", "auto");
      mediaNode.removeAttribute("controls");
      mediaNode.setAttribute("data-visual-current-src", source);
      mediaNode.setAttribute("data-video-src", source);

      if (mediaNode.style.maxWidth === "none") {
        mediaNode.style.removeProperty("max-width");
      }
      if (mediaNode.style.maxHeight === "none") {
        mediaNode.style.removeProperty("max-height");
      }
      applyMediaFitStyles(mediaNode);

      try {
        if (previousSrc !== source) {
          mediaNode.load();
        }

        void mediaNode.play().catch(() => undefined);
      } catch {
        // noop
      }
    } else if (mediaNode instanceof HTMLImageElement) {
      mediaNode.src = source;
      mediaNode.setAttribute("data-visual-current-src", source);
      mediaNode.setAttribute("data-image-src", source);
    }
  });

  /*
    תאימות ל-snapshot ישן: אם ה-img עצמו כבר מסומן כווידאו,
    ממירים אותו גם כאשר __content חסר או ישן.
  */
  root
    .querySelectorAll(
      'img[data-visual-media-type="video"], img[data-resource-type="video"], img[data-video-src]',
    )
    .forEach((image) => {
      const source = safeString(
        image.getAttribute("data-video-src") ||
          image.getAttribute("data-visual-current-src"),
      ).trim();

      if (!source) return;

      const video = createPublicVideo(
        image.ownerDocument,
        image,
        source,
        {},
      );

      image.replaceWith(video);

      try {
        video.load();
        void video.play().catch(() => undefined);
      } catch {
        // noop
      }
    });
}

function readPublicLinkRecord(visualData, elementId) {
  const data = asPlainObject(visualData);
  const attributesCollection = asPlainObject(data.__attributes);
  const contentCollection = asPlainObject(data.__content);

  const rawAttributes = asPlainObject(attributesCollection[elementId]);
  const nestedAttributes = asPlainObject(
    rawAttributes.attributes || rawAttributes.attrs,
  );
  const contentItem = asPlainObject(contentCollection[elementId]);
  const contentLink = asPlainObject(
    contentItem.link || contentItem.linkData || contentItem.action,
  );

  const merged = {
    ...contentItem,
    ...contentLink,
    ...rawAttributes,
    ...nestedAttributes,
  };

  const href = safeString(
    merged.href ||
      merged.url ||
      merged.linkHref ||
      merged.linkUrl ||
      merged.destination,
  ).trim();

  const target = safeString(
    merged.target || merged.linkTarget,
  ).trim();

  return {
    href,
    target,
  };
}

function normalizePublicHref(value) {
  const href = safeString(value).trim();

  if (!href || href === "#") return href;

  if (
    href.startsWith("/") ||
    href.startsWith("#") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("sms:") ||
    href.startsWith("geo:") ||
    href.startsWith("javascript:")
  ) {
    return href;
  }

  if (/^[a-z][a-z\d+.-]*:/i.test(href)) {
    return href;
  }

  if (
    href.startsWith("www.") ||
    href.includes(".")
  ) {
    return `https://${href}`;
  }

  return href;
}

function isPortalMountShellNode(node) {
  if (!(node instanceof Element)) return false;
  return (
    node.getAttribute("data-bizuply-portal-mount") === "true" ||
    String(node.getAttribute("data-bizuply-widget") || "").startsWith(
      "portal-",
    )
  );
}

function clearPortalShellPublicLinkAttrs(node) {
  if (!(node instanceof Element)) return;
  [
    "data-bizuply-public-href",
    "data-bizuply-public-target",
    "data-bizuply-public-link",
    "data-visual-link-href",
    "data-visual-link-target",
    "data-href",
    "data-link-url",
    "href",
  ].forEach((attr) => node.removeAttribute(attr));
  if (node.getAttribute("role") === "link") {
    node.removeAttribute("role");
  }
  if (node.getAttribute("tabindex") === "0") {
    node.removeAttribute("tabindex");
  }
}

function applyPublicLinksToDom(root, visualData) {
  if (!root) return;

  // Always strip legacy whole-form links, even when __content no longer has href.
  root
    .querySelectorAll(
      '[data-bizuply-portal-mount="true"], [data-bizuply-widget^="portal-"]',
    )
    .forEach((shell) => clearPortalShellPublicLinkAttrs(shell));

  const data = asPlainObject(visualData);
  const attributesCollection = asPlainObject(data.__attributes);
  const contentCollection = asPlainObject(data.__content);
  const elementIds = new Set([
    ...Object.keys(attributesCollection),
    ...Object.keys(contentCollection),
  ]);

  elementIds.forEach((elementId) => {
    const link = readPublicLinkRecord(data, elementId);
    const href = normalizePublicHref(link.href);

    if (!href || href === "#") return;

    const selector = safeVisualSelector(elementId);
    if (!selector) return;

    const selectedNode = root.querySelector(selector);
    if (!selectedNode) return;

    // Never turn a login/register/account widget into a page link.
    if (isPortalMountShellNode(selectedNode)) {
      clearPortalShellPublicLinkAttrs(selectedNode);
      return;
    }

    if (
      !selectedNode.matches("a") &&
      hostAlreadyHasOwnLinks(selectedNode)
    ) {
      return;
    }

    const linkNode =
      selectedNode.matches("a")
        ? selectedNode
        : selectedNode.querySelector("a");

    const target =
      link.target ||
      (href.startsWith("http://") || href.startsWith("https://")
        ? "_blank"
        : "_self");

    if (linkNode instanceof HTMLAnchorElement) {
      linkNode.setAttribute("href", href);
      linkNode.setAttribute("target", target);
      linkNode.setAttribute("data-visual-link-href", href);
      linkNode.setAttribute("data-visual-link-target", target);
      linkNode.setAttribute("data-link-url", href);
      linkNode.setAttribute("data-bizuply-public-href", href);
      linkNode.setAttribute("data-bizuply-public-target", target);
      linkNode.setAttribute("data-bizuply-public-link", "true");

      if (target === "_blank") {
        linkNode.setAttribute("rel", "noopener noreferrer");
      } else {
        linkNode.removeAttribute("rel");
      }

      return;
    }

    selectedNode.setAttribute("data-bizuply-public-href", href);
    selectedNode.setAttribute("data-bizuply-public-target", target);
    selectedNode.setAttribute("data-bizuply-public-link", "true");
    selectedNode.setAttribute("data-visual-link-href", href);
    selectedNode.setAttribute("data-visual-link-target", target);
    selectedNode.setAttribute("data-link-url", href);
    selectedNode.setAttribute("data-href", href);

    if (!selectedNode.hasAttribute("role")) {
      selectedNode.setAttribute("role", "link");
    }

    if (!selectedNode.hasAttribute("tabindex")) {
      selectedNode.setAttribute("tabindex", "0");
    }

    if (!selectedNode.style.cursor) {
      selectedNode.style.cursor = "pointer";
    }
  });
}

function resolvePublicLinkFromEventTarget(root, target, visualData) {
  if (!(target instanceof Element) || !root?.contains(target)) {
    return null;
  }

  const portalShell = target.closest(
    '[data-bizuply-portal-mount="true"], [data-bizuply-widget^="portal-"]',
  );

  /*
    Inside portal forms, only real switch/forgot anchors navigate.
    Inputs / submit / the shell itself must never steal clicks as a page link.
  */
  if (portalShell && root.contains(portalShell)) {
    const tag = String(target.tagName || "").toLowerCase();
    if (["input", "textarea", "select", "button", "label"].includes(tag)) {
      return null;
    }

    const portalAnchor = target.closest("a[href]");
    if (
      portalAnchor &&
      portalShell.contains(portalAnchor) &&
      root.contains(portalAnchor) &&
      !isPortalMountShellNode(portalAnchor)
    ) {
      return {
        node: portalAnchor,
        href: normalizePublicHref(portalAnchor.getAttribute("href")),
        target:
          safeString(portalAnchor.getAttribute("target")).trim() || "_self",
        isNativeAnchor: true,
      };
    }

    return null;
  }

  const anchor = target.closest("a[href]");
  if (anchor && root.contains(anchor)) {
    return {
      node: anchor,
      href: normalizePublicHref(anchor.getAttribute("href")),
      target: safeString(anchor.getAttribute("target")).trim() || "_self",
      isNativeAnchor: true,
    };
  }

  const explicitNode = target.closest("[data-bizuply-public-href]");
  if (explicitNode && root.contains(explicitNode)) {
    if (isPortalMountShellNode(explicitNode)) return null;
    return {
      node: explicitNode,
      href: normalizePublicHref(
        explicitNode.getAttribute("data-bizuply-public-href"),
      ),
      target:
        safeString(
          explicitNode.getAttribute("data-bizuply-public-target"),
        ).trim() || "_self",
      isNativeAnchor: false,
    };
  }

  const visualNode = target.closest("[data-visual-edit-id]");
  if (!visualNode || !root.contains(visualNode)) {
    return null;
  }

  if (isPortalMountShellNode(visualNode)) return null;

  const elementId = safeString(
    visualNode.getAttribute("data-visual-edit-id"),
  ).trim();

  if (!elementId) return null;

  const saved = readPublicLinkRecord(visualData, elementId);
  const href = normalizePublicHref(saved.href);

  if (!href || href === "#") return null;

  return {
    node: visualNode,
    href,
    target:
      saved.target ||
      (href.startsWith("http://") || href.startsWith("https://")
        ? "_blank"
        : "_self"),
    isNativeAnchor: visualNode.matches("a"),
  };
}

function navigatePublicLink(href, target) {
  const cleanHref = normalizePublicHref(href);

  if (!cleanHref || cleanHref === "#") return;

  if (cleanHref.startsWith("#")) {
    const id = decodeURIComponent(cleanHref.slice(1));
    const targetNode =
      document.getElementById(id) ||
      document.querySelector(`[name="${id.replace(/"/g, '\\"')}"]`);

    if (targetNode) {
      targetNode.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      if (typeof window !== "undefined") {
        window.history.replaceState(
          window.history.state,
          "",
          cleanHref,
        );
      }
    }

    return;
  }

  if (target === "_blank") {
    window.open(cleanHref, "_blank", "noopener,noreferrer");
    return;
  }

  /*
    Same-origin site pages navigate in-app. A full reload re-fetched the whole
    site and made saved links feel broken/slow.
  */
  if (cleanHref.startsWith("/")) {
    window.history.pushState({}, "", cleanHref);
    window.dispatchEvent(new PopStateEvent("popstate"));
    return;
  }

  window.location.assign(cleanHref);
}

function readNodePublicHref(node) {
  if (!(node instanceof Element)) return "";

  return normalizePublicHref(
    node.getAttribute("data-bizuply-public-href") ||
      node.getAttribute("data-visual-link-href") ||
      node.getAttribute("data-link-url") ||
      node.getAttribute("data-href") ||
      (node.matches("a") ? node.getAttribute("href") : "") ||
      "",
  );
}

function syncPublicNavActiveState(root, pathname) {
  if (!root) return;

  const currentPath = normalizePublicPath(
    pathname || getCurrentPathname(),
  );

  const containers = root.querySelectorAll(
    "nav, .servora-nav, [data-template-section-type='header'], [aria-label*='ניווט']",
  );

  const scopes = containers.length ? Array.from(containers) : [root];

  scopes.forEach((container) => {
    const items = container.querySelectorAll(
      [
        "a.servora-nav-link",
        "button.servora-nav-link",
        ".servora-nav-link",
        "nav a[href]",
        "nav button",
        '[data-editable="link"]',
        "[data-visual-link-href]",
        "[data-bizuply-public-href]",
      ].join(", "),
    );

    let best = null;
    let bestScore = -1;

    items.forEach((node) => {
      if (!(node instanceof HTMLElement)) return;

      const href = readNodePublicHref(node);
      if (
        !href ||
        href === "#" ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("sms:") ||
        href.startsWith("http://") ||
        href.startsWith("https://")
      ) {
        return;
      }

      const path = normalizePublicPath(href);
      let score = -1;

      if (currentPath && path === currentPath) {
        score = 100;
      } else if (!currentPath && (path === "" || href === "/")) {
        score = 50;
      }

      if (score > bestScore) {
        bestScore = score;
        best = node;
      }
    });

    items.forEach((node) => {
      if (!(node instanceof HTMLElement)) return;

      const active = Boolean(best && node === best && bestScore >= 0);
      node.classList.toggle("is-active", active);

      if (active) {
        node.setAttribute("aria-current", "page");
      } else {
        node.removeAttribute("aria-current");
      }
    });
  });
}

function applyPublicVisualData(root, visualData, pathname, site) {
  if (!root) return;

  const rawData = asPlainObject(visualData);
  const data =
    stripStoreBoundVisualImageOverrides(rawData) || rawData;

  root.setAttribute("data-bizuply-public-render-root", "true");

  /*
    מקור אמת יחיד לעורך ולאתר המפורסם.
    applyAllVisualDataToDom כולל גם:
    - יצירת סקשנים ואלמנטים
    - styles/layout/responsive
    - scaling של לוח הסקשן לפי הרוחב האמיתי
    - ResizeObserver לשינויי viewport
    - forms, hidden/deleted וידאו
  */
  applyAllVisualDataToDom(root, data);
  scheduleLocaleCopyToDom(root, site, pathname);

  // Public-only hydration that must run after the shared DOM pipeline.
  materializePublicMedia(root, data);
  applyPublicLinksToDom(root, data);
  applySitePageNavSubmenusToDom(root, data);
  syncPublicNavActiveState(root, pathname);
  removeEditorArtifacts(root);
  enhanceTemplateMobileNav(root);
  prepareAllVideosInDom(root);
  revealRuntimeAnimatedElements(root);

  const activePage =
    Array.isArray(site?.pages)
      ? site.pages.find(
          (page) =>
            safeString(page?.id) === safeString(site?.activePageId) ||
            safeString(page?.slug) === safeString(pathname).replace(/^\//, ""),
        )
      : null;

  const enabledPlugins = Array.isArray(site?.enabledPlugins) ? site.enabledPlugins : [];
  if (enabledPlugins.includes("countdown")) {
    const countdownSettings = mergeCountdownSettings(
      site?.pluginSettings?.countdown,
    );
    if (countdownSettings?.isActive !== false) {
      const hasCanvasHost = Boolean(
        root.querySelector('[data-bizuply-widget="countdown"]'),
      );
      if (!hasCanvasHost) {
        const host = document.createElement("div");
        host.setAttribute("data-bizuply-widget", "countdown");
        host.setAttribute("data-countdown-mount", "true");
        host.setAttribute("data-bizuply-plugin-runtime", "true");
        root.appendChild(host);
      }
      mountCountdownWidgets(
        root,
        hasCanvasHost
          ? countdownSettings
          : { ...countdownSettings, layoutMode: "floating" },
      );
    }
  }

  const publicBusinessId = safeString(site?.businessId || site?.business?._id);
  const hasBookingMount = Boolean(
    root.querySelector(
      [
        '[data-bizuply-widget="booking"]',
        '[data-bizuply-booking-mount="true"]',
        '[data-section-kind="booking"]',
        '[data-template-section-type="booking"]',
        'section[data-bizuply-block="booking"]',
        '[data-bizuply-widget="booking-calendar"]',
      ].join(", "),
    ),
  );
  // Template booking/calendar sections sync CRM services + hours even without a plugin flag.
  if (enabledPlugins.includes("booking") || hasBookingMount) {
    const live = Boolean(publicBusinessId);
    mountBookingWidgets(root, {
      businessId: publicBusinessId,
      pluginEnabled: live,
      preview: !live,
    });
  }

  mountPublicLeadForms(root, {
    slug: safeString(site?.slug),
    businessId: publicBusinessId,
    host:
      typeof window !== "undefined" ? safeString(window.location.host) : "",
    pagePath: normalizePublicPath(pathname || getCurrentPathname()),
  });

  // Personal-area CRM bindings: only with client-portal plugin, and only from
  // the logged-in member (no shared site-wide clientPortalData fallback).
  if (enabledPlugins.includes("client-portal")) {
    bindClientPortalVariables(
      root,
      readClientPortalRuntimeValues(site, activePage),
    );
    mountPublicPortalWidgets(root, {
      site,
      host:
        typeof window !== "undefined" ? safeString(window.location.host) : "",
    });
  }
}

function readPublicRevision(site, activePage) {
  const source = asPlainObject(site);
  const page = asPlainObject(activePage);
  const timestamps = [
    page.updatedAt,
    page.publishedAt,
    asPlainObject(page.projectData).updatedAt,
    asPlainObject(page.visualEditorPayload).updatedAt,
    source.updatedAt,
    source.publishedAt,
    asPlainObject(source.projectData).updatedAt,
    asPlainObject(source.visualEditorPayload).updatedAt,
  ];

  const latestTimestamp = timestamps.reduce((latest, value) => {
    const timestamp = Date.parse(safeString(value));
    return Number.isFinite(timestamp) ? Math.max(latest, timestamp) : latest;
  }, 0);

  return String(
    latestTimestamp ||
      safeString(source.__publicFetchedAt) ||
      "initial",
  );
}


function readPageCustomCode(activePage, visualData) {
  const page = asPlainObject(activePage);
  return asPlainObject(
    asPlainObject(visualData).__customCode ||
      page.__customCode ||
      asPlainObject(page.data).__customCode ||
      asPlainObject(page.templateData).__customCode,
  );
}

function readSiteCustomCode(site) {
  const source = asPlainObject(site);
  return asPlainObject(
    source.customCode ||
      source.__customCode ||
      // Legacy fallback: only when page-level maps weren't the source
      asPlainObject(source.projectData).customCode,
  );
}

function isDefaultBizuplyFaviconHref(href) {
  const value = String(href || "").toLowerCase();
  if (!value) return false;
  return (
    value.includes("favicon-v2") ||
    value.includes("apple-touch-icon-v3") ||
    value === "/favicon.ico" ||
    value.endsWith("/favicon.ico") ||
    value.includes("bizuply.com/favicon")
  );
}

function applyPublicSiteFavicon(faviconUrl) {
  const url = String(faviconUrl || "").trim();
  if (!url || typeof document === "undefined") return;

  document
    .querySelectorAll(
      'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]',
    )
    .forEach((node) => {
      const href = node.getAttribute("href") || "";
      // Drop the shared BizUply shell icons; keep only the site favicon.
      if (isDefaultBizuplyFaviconHref(href) || href !== url) {
        node.parentNode?.removeChild(node);
      }
    });

  const ensureLink = (rel) => {
    const existing = Array.from(
      document.head.querySelectorAll(`link[rel="${rel}"]`),
    ).find((node) => (node.getAttribute("href") || "") === url);
    if (existing) return;
    const link = document.createElement("link");
    link.setAttribute("rel", rel);
    link.setAttribute("href", url);
    document.head.appendChild(link);
  };

  ensureLink("icon");
  ensureLink("apple-touch-icon");
}

function resolvePublicSiteLanguage(site, pathname) {
  const enabled = Array.isArray(site?.enabledPlugins)
    ? site.enabledPlugins.includes("multi-language")
    : false;
  const stored = site?.pluginSettings?.["multi-language"] || {};
  const languages =
    Array.isArray(stored.languages) && stored.languages.length
      ? stored.languages
      : [
          { code: "he", dir: "rtl" },
          { code: "en", dir: "ltr" },
        ];
  const path = String(
    pathname ||
      (typeof window !== "undefined" ? window.location.pathname : "") ||
      "/",
  );
  const first = String(path.split("/").filter(Boolean)[0] || "").toLowerCase();
  const fromUrl = languages.find(
    (lang) => String(lang?.code || "").toLowerCase() === first,
  );
  const fromSite = languages.find(
    (lang) =>
      String(lang?.code || "").toLowerCase() ===
      String(site?.__activeLanguage || "").toLowerCase(),
  );
  const picked = enabled
    ? fromUrl || fromSite || languages[0]
    : { code: "he", dir: "rtl" };
  const code = String(picked?.code || "he").toLowerCase();
  const explicit = String(picked?.dir || "").toLowerCase();
  const dir =
    explicit === "ltr" || explicit === "rtl"
      ? explicit
      : code === "en" || code.startsWith("en-")
        ? "ltr"
        : "rtl";
  return { code, dir };
}

function applyPublicSiteLanguage(lang) {
  if (typeof document === "undefined" || !lang) return;
  document.documentElement.lang = lang.code;
  document.documentElement.dir = lang.dir;
  document.documentElement.setAttribute("lang", lang.code);
  document.documentElement.setAttribute("dir", lang.dir);
  if (document.body) document.body.setAttribute("dir", lang.dir);
}

const PUBLIC_CHROME_KEYS = [
  ["דלג לתוכן הראשי", "publicWidgets.site.skipLink"],
  ["דף הבית", "publicWidgets.site.home"],
  ["צור קשר", "publicWidgets.site.contact"],
  ["שירותים", "publicWidgets.site.services"],
  ["עבודות", "publicWidgets.site.work"],
  ["מחירים", "publicWidgets.site.pricing"],
  ["חבילות", "publicWidgets.site.packages"],
  ["גלריה", "publicWidgets.site.gallery"],
  ["סיפורים", "publicWidgets.site.stories"],
  ["שיחת היכרות", "publicWidgets.site.introCall"],
  ["המבצע מסתיים בעוד", "publicWidgets.site.offerEnds"],
  ["סל", "publicWidgets.site.cart"],
  ["סל קניות", "publicWidgets.site.shoppingCart"],
  ["הסל שלי", "publicWidgets.site.myCart"],
  ["טלפון:", "publicWidgets.site.phoneLabel"],
  ["וואטסאפ:", "publicWidgets.site.whatsappLabel"],
  ["מייל:", "publicWidgets.site.emailLabel"],
  ["כתובת:", "publicWidgets.site.addressLabel"],
];

function publicChromeReplacements(langCode) {
  const lng = coerceSupportedLanguage(langCode);
  return Object.fromEntries(
    PUBLIC_CHROME_KEYS.map(([he, key]) => [he, i18n.t(key, { lng })]),
  );
}

function replaceLocaleCopyInText(raw, replacements) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return raw;
  if (replacements[trimmed]) return String(raw).replace(trimmed, replacements[trimmed]);
  let next = String(raw);
  Object.keys(replacements)
    .filter((he) => he && he.length >= 2)
    .sort((a, b) => b.length - a.length)
    .forEach((he) => {
      if (next.includes(he)) next = next.split(he).join(replacements[he]);
    });
  return next;
}

function applyLocaleCopyToDom(root, site, pathname) {
  if (!root || typeof document === "undefined") return;
  const lang = resolvePublicSiteLanguage(site, pathname);
  if (!lang || lang.code === "he") return;
  const stored = asPlainObject(site?.pluginSettings?.["multi-language"]);
  const copy = asPlainObject(stored.localeCopy?.[lang.code]);
  const ownerReplacements = asPlainObject(copy.replacements || copy);
  const replacements = {
    ...publicChromeReplacements(lang.code),
    ...ownerReplacements,
  };
  const hasOwnerCopy = Object.keys(ownerReplacements).length > 0;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const raw = String(node.nodeValue || "");
    const trimmed = raw.trim();
    if (!trimmed) return;
    let next = replaceLocaleCopyInText(raw, replacements);
    if (hasOwnerCopy && /[\u0590-\u05FF]/.test(next)) {
      next = raw.replace(
        trimmed,
        trimmed.length <= 40 ? "Welcome" : "Thoughtful planning for your next celebration.",
      );
    }
    if (next !== raw) node.nodeValue = next;
  });
}

function scheduleLocaleCopyToDom(root, site, pathname) {
  applyLocaleCopyToDom(root, site, pathname);
  if (typeof document !== "undefined" && document.body && document.body !== root) {
    applyLocaleCopyToDom(document.body, site, pathname);
  }
  if (typeof window === "undefined") return;
  [0, 400, 1600].forEach((ms) => {
    window.setTimeout(() => {
      applyLocaleCopyToDom(root, site, pathname);
      if (document.body && document.body !== root) {
        applyLocaleCopyToDom(document.body, site, pathname);
      }
    }, ms);
  });
}

function applyLocaleCopyToVisualData(visualData, site, pathname) {
  const data = asPlainObject(visualData);
  const enabled = Array.isArray(site?.enabledPlugins)
    ? site.enabledPlugins.includes("multi-language")
    : false;
  if (!enabled) return data;
  const stored = asPlainObject(site?.pluginSettings?.["multi-language"]);
  const lang = resolvePublicSiteLanguage(site, pathname);
  const copy = asPlainObject(stored.localeCopy?.[lang.code]);
  const pageCopy = asPlainObject(asPlainObject(site?.activePage).publicCopy);
  const source = Object.keys(copy).length ? copy : pageCopy;
  if (!Object.keys(source).length) return data;

  const replacements = asPlainObject(source.replacements || source);
  const content = { ...asPlainObject(data.__content) };
  Object.entries(content).forEach(([id, val]) => {
    if (typeof val === "string" && replacements[val]) {
      content[id] = replacements[val];
      return;
    }
    if (val && typeof val === "object" && typeof val.text === "string" && replacements[val.text]) {
      content[id] = { ...val, text: replacements[val.text] };
    }
  });
  if (source.__content && typeof source.__content === "object") {
    Object.assign(content, source.__content);
  }
  return { ...data, __content: content, __activeLanguage: lang.code };
}

function buildClientHreflang(site, pagePath) {
  const enabled = Array.isArray(site?.enabledPlugins)
    ? site.enabledPlugins.includes("multi-language")
    : false;
  if (!enabled) return [];
  const stored = asPlainObject(site?.pluginSettings?.["multi-language"]);
  const languages =
    Array.isArray(stored.languages) && stored.languages.length
      ? stored.languages
      : [{ code: "he" }, { code: "en" }];
  const defaultLanguage = String(
    stored.defaultLanguage || languages[0]?.code || "he",
  ).toLowerCase();
  const root = String(site?.publicUrl || "").replace(/\/+$/, "");
  if (!root) return [];
  const path = pagePath === "/" ? "" : String(pagePath || "");
  return languages
    .map((lang) => {
      const code = String(lang?.code || "").toLowerCase();
      if (!code) return null;
      return { lang: code, href: `${root}/${code}${path}` };
    })
    .filter(Boolean)
    .concat([{ lang: "x-default", href: `${root}/${defaultLanguage}${path}` }]);
}

function PublicSeoHead({ resolvedSeo, faviconUrl, htmlLang, htmlDir }) {
  const normalizedFaviconUrl = String(faviconUrl || "").trim();
  const initialEdgeSeoRef = useRef(
    typeof document !== "undefined" &&
      Boolean(document.querySelector('meta[name="bizuply-seo-edge"]')),
  );
  const initialAbsoluteUrlRef = useRef("");
  const [helmetOwnsHead, setHelmetOwnsHead] = useState(
    () => !initialEdgeSeoRef.current,
  );

  useLayoutEffect(() => {
    if (!normalizedFaviconUrl) return undefined;
    applyPublicSiteFavicon(normalizedFaviconUrl);
    return undefined;
  }, [normalizedFaviconUrl]);

  useLayoutEffect(() => {
    if (!resolvedSeo) return undefined;

    if (!initialAbsoluteUrlRef.current && resolvedSeo.absoluteUrl) {
      initialAbsoluteUrlRef.current = String(resolvedSeo.absoluteUrl || "");
    }

    const absoluteUrl = String(resolvedSeo.absoluteUrl || "");
    const navigatedAwayFromEdgePage =
      initialEdgeSeoRef.current &&
      initialAbsoluteUrlRef.current &&
      absoluteUrl &&
      absoluteUrl !== initialAbsoluteUrlRef.current;

    if (!navigatedAwayFromEdgePage && initialEdgeSeoRef.current) {
      // Keep crawler-injected head for the first painted page to avoid wiping
      // SEO before Helmet applies (and to prevent duplicate tags).
      return undefined;
    }

    try {
      document
        .querySelectorAll("[data-bizuply-edge-seo]")
        .forEach((node) => node.parentNode && node.parentNode.removeChild(node));
    } catch {
      /* ignore */
    }
    if (!helmetOwnsHead) setHelmetOwnsHead(true);
    return undefined;
  }, [
    resolvedSeo,
    resolvedSeo?.absoluteUrl,
    helmetOwnsHead,
  ]);

  if (!resolvedSeo && !normalizedFaviconUrl) return null;

  // Edge SEO owns title/description on first paint. Still emit language
  // alternates and canonical so /he and /en stay crawlable.
  if (initialEdgeSeoRef.current && !helmetOwnsHead) {
    return (
      <Helmet htmlAttributes={{ lang: htmlLang || "he", dir: htmlDir || "rtl" }}>
        {normalizedFaviconUrl ? (
          <>
            <link rel="icon" href={normalizedFaviconUrl} />
            <link rel="apple-touch-icon" href={normalizedFaviconUrl} />
          </>
        ) : null}
        {resolvedSeo?.canonicalUrl ? (
          <link rel="canonical" href={resolvedSeo.canonicalUrl} />
        ) : null}
        {Array.isArray(resolvedSeo?.hreflang)
          ? resolvedSeo.hreflang
              .filter((entry) => entry && entry.lang && entry.href)
              .map((entry) => (
                <link
                  key={`edge-hreflang-${entry.lang}`}
                  rel="alternate"
                  hrefLang={entry.lang}
                  href={entry.href}
                />
              ))
          : null}
      </Helmet>
    );
  }

  return (
    <Helmet htmlAttributes={{ lang: htmlLang || "he", dir: htmlDir || "rtl" }}>
      {normalizedFaviconUrl ? (
        <>
          <link rel="icon" href={normalizedFaviconUrl} />
          <link rel="apple-touch-icon" href={normalizedFaviconUrl} />
        </>
      ) : null}
      {resolvedSeo?.titleTag ? <title>{resolvedSeo.titleTag}</title> : null}
      {resolvedSeo?.metaDescription ? (
        <meta name="description" content={resolvedSeo.metaDescription} />
      ) : null}
      {resolvedSeo?.keywords ? (
        <meta name="keywords" content={resolvedSeo.keywords} />
      ) : null}
      {resolvedSeo ? (
        <meta name="robots" content={resolvedSeo.robots || "index, follow"} />
      ) : null}
      {resolvedSeo?.canonicalUrl ? (
        <link rel="canonical" href={resolvedSeo.canonicalUrl} />
      ) : null}
      {resolvedSeo?.social?.ogTitle ? (
        <meta property="og:title" content={resolvedSeo.social.ogTitle} />
      ) : null}
      {resolvedSeo?.social?.ogDescription ? (
        <meta
          property="og:description"
          content={resolvedSeo.social.ogDescription}
        />
      ) : null}
      {resolvedSeo?.social?.ogImage ? (
        <meta property="og:image" content={resolvedSeo.social.ogImage} />
      ) : null}
      {resolvedSeo?.absoluteUrl ? (
        <meta property="og:url" content={resolvedSeo.absoluteUrl} />
      ) : null}
      {resolvedSeo ? <meta property="og:type" content="website" /> : null}
      {resolvedSeo ? (
        <meta
          name="twitter:card"
          content={resolvedSeo.social?.twitterCard || "summary_large_image"}
        />
      ) : null}
      {resolvedSeo?.social?.ogTitle ? (
        <meta name="twitter:title" content={resolvedSeo.social.ogTitle} />
      ) : null}
      {resolvedSeo?.social?.ogDescription ? (
        <meta
          name="twitter:description"
          content={resolvedSeo.social.ogDescription}
        />
      ) : null}
      {resolvedSeo?.social?.ogImage ? (
        <meta name="twitter:image" content={resolvedSeo.social.ogImage} />
      ) : null}
      {Array.isArray(resolvedSeo?.hreflang)
        ? resolvedSeo.hreflang
            .filter((entry) => entry && entry.lang && entry.href)
            .map((entry) => (
              <link
                key={`hreflang-${entry.lang}`}
                rel="alternate"
                hrefLang={entry.lang}
                href={entry.href}
              />
            ))
        : null}
      {Array.isArray(resolvedSeo?.customMetaTags)
        ? resolvedSeo.customMetaTags
            .filter((meta) => meta && meta.key)
            .map((meta) =>
              meta.attr === "property" ? (
                <meta
                  key={`custom-${meta.attr}-${meta.key}`}
                  property={meta.key}
                  content={meta.content || ""}
                />
              ) : (
                <meta
                  key={`custom-${meta.attr}-${meta.key}`}
                  name={meta.key}
                  content={meta.content || ""}
                />
              ),
            )
        : null}
      {Array.isArray(resolvedSeo?.structuredData)
        ? resolvedSeo.structuredData
            .filter((entry) => entry && entry.json && isValidJson(entry.json))
            .map((entry, index) => (
              <script
                key={`ld-${entry.id || index}`}
                type="application/ld+json"
              >
                {minifyJson(entry.json)}
              </script>
            ))
        : null}
    </Helmet>
  );
}

function isValidJson(value) {
  try {
    JSON.parse(String(value));
    return true;
  } catch {
    return false;
  }
}

function minifyJson(value) {
  try {
    return JSON.stringify(JSON.parse(String(value)));
  } catch {
    return String(value);
  }
}

function readCustomCode(site, activePage, visualData) {
  return mergeCustomCodeLayers(
    readSiteCustomCode(site),
    readPageCustomCode(activePage, visualData),
  );
}

function usePublicCustomCode(customCode) {
  useLayoutEffect(() => {
    if (typeof document === "undefined") return undefined;

    const code = asPlainObject(customCode);
    // CSS is also joined into page <style> when possible; still inject
    // head HTML + JS (and CSS as document style for coverage across paths).
    return applyCustomCodeToDocument(code, { runScripts: true });
  }, [
    customCode?.enabled,
    customCode?.css,
    customCode?.headHtml,
    customCode?.javascript,
    customCode?.updatedAt,
  ]);
}

function CustomHtmlSlot({ html, slot }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.innerHTML = "";
    const value = safeString(html).trim();
    if (!value) return;
    injectHtmlIntoElement(node, value);
  }, [html]);

  if (!safeString(html).trim()) return null;

  return (
    <div
      ref={ref}
      data-bizuply-custom-body-slot={slot}
    />
  );
}

export default function PublicVisualSiteRenderer({
  site,
  pathname,
  templateData = undefined,
  className = "",
  disableAnalytics = false,
}) {
  const rootRef = useRef(null);

  const activePage = useMemo(
    () => resolveActivePage(site, pathname),
    [site, pathname],
  );

  const templateKey = useMemo(
    () => readTemplateKey(site, activePage),
    [site, activePage],
  );
  const templateLexiconReady = useTemplateLexicon(templateKey);

  const { renderer } = useStudioTemplateRenderer(templateKey);

  const visualData = useMemo(() => {
    const raw = readTemplateData(site, activePage, templateData);
    const sitePages = Array.isArray(asPlainObject(site).pages)
      ? asPlainObject(site).pages
      : [];

    return applyLocaleCopyToVisualData(
      applySharedChromeScalarsToVisualData(
        syncSitePageTitlesIntoVisualData(
          withResolvedSharedChrome(site, activePage, raw),
          sitePages,
        ),
      ),
      site,
      pathname,
    );
  }, [site, activePage, templateData, pathname]);

  const customCode = useMemo(
    () => readCustomCode(site, activePage, visualData),
    [site, activePage, visualData],
  );

  // In preview mode we must not inject the site's custom code/scripts into the
  // host document (dashboard). Only run it for the real published render.
  usePublicCustomCode(disableAnalytics ? {} : customCode);

  const htmlResult = useMemo(
    () => chooseBestPublishedHtml(site, activePage),
    [site, activePage],
  );

  const visualRuntimeCss = useMemo(
    () =>
      buildVisualRuntimeCss(
        readVisualStyles(visualData || {}),
        readVisualAnimations(visualData || {}),
      ),
    [visualData],
  );

  const { css, fontUrls } = useMemo(() => {
    const joined = joinCssParts(
      getRendererRuntimeCss(renderer),
      readSavedCss(site, activePage),
      visualRuntimeCss,
      customCode.enabled !== false ? safeString(customCode.css) : "",
    );
    return extractGoogleFontImports(joined);
  }, [renderer, site, activePage, visualRuntimeCss, customCode]);

  const hasSavedHtml = htmlResult.html.length > 20;
  const TemplateComponent = renderer?.Component || null;
  const pageId = getFallbackPageId(activePage, pathname, renderer);
  const publicBusinessId = String(
    site?.businessId || site?.business?._id || "",
  ).trim();
  const publicRevision = useMemo(
    () => readPublicRevision(site, activePage),
    [site, activePage],
  );
  const publicLang = useMemo(
    () => resolvePublicSiteLanguage(site, pathname),
    [site, pathname],
  );

  useLayoutEffect(() => {
    applyPublicSiteLanguage(publicLang);
  }, [publicLang]);

  const handleTemplatePageChange = useCallback(
    (nextPageId) => {
      if (typeof window === "undefined") return;
      const nextPath = resolvePublicPathForPageId(site, renderer, nextPageId);
      const currentPath = window.location.pathname || "/";
      if (currentPath.startsWith("/portal/")) return;
      if (nextPath === currentPath) return;
      if (nextPath !== "/" && currentPath.startsWith(`${nextPath}/`)) return;
      window.history.pushState({}, "", nextPath);
      window.dispatchEvent(new PopStateEvent("popstate"));
    },
    [site, renderer],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (publicBusinessId) {
      window.__BIZUPLY_BUSINESS_ID__ = publicBusinessId;
    }
  }, [publicBusinessId]);

  const resolvedSeo = useMemo(() => {
    const clientResolved = resolvePageSeoMeta({
      page: activePage,
      siteName: site?.name,
      siteSlug: site?.slug,
      publicUrl: site?.publicUrl,
      seoSettings: site?.seoSettings || site?.seo,
    });

    const clientHreflang = clientResolved.hreflang?.length
      ? clientResolved.hreflang
      : buildClientHreflang(site, clientResolved.pagePath || "/");
    const publicLang = resolvePublicSiteLanguage(site, pathname);
    const root = String(site?.publicUrl || "").replace(/\/+$/, "");
    const pagePath =
      clientResolved.pagePath === "/" ? "" : String(clientResolved.pagePath || "");
    const languageCanonical =
      publicLang && root && Array.isArray(site?.enabledPlugins) &&
      site.enabledPlugins.includes("multi-language")
        ? `${root}/${publicLang.code}${pagePath}`
        : "";
    const clientWithI18n = {
      ...clientResolved,
      hreflang: clientHreflang,
      canonicalUrl: languageCanonical || clientResolved.canonicalUrl,
      absoluteUrl: languageCanonical || clientResolved.absoluteUrl,
    };

    if (!site?.resolvedSeo) return clientWithI18n;

    /*
      Prefer the server-resolved meta for scalar values, but backfill the
      advanced arrays (structured data / custom meta / hreflang) from the
      client resolver so they render even against an older server payload.
    */
    return {
      ...clientWithI18n,
      ...site.resolvedSeo,
      structuredData:
        site.resolvedSeo.structuredData?.length
          ? site.resolvedSeo.structuredData
          : clientWithI18n.structuredData,
      customMetaTags:
        site.resolvedSeo.customMetaTags?.length
          ? site.resolvedSeo.customMetaTags
          : clientWithI18n.customMetaTags,
      hreflang: site.resolvedSeo.hreflang?.length
        ? site.resolvedSeo.hreflang
        : clientWithI18n.hreflang,
      canonicalUrl: languageCanonical || site.resolvedSeo.canonicalUrl || clientWithI18n.canonicalUrl,
      absoluteUrl: languageCanonical || site.resolvedSeo.absoluteUrl || clientWithI18n.absoluteUrl,
    };
  }, [site, activePage, pathname]);

  useEffect(() => {
    if (disableAnalytics) return;

    const context = readSiteAnalyticsContext(site);
    if (!context) return;

    trackBizuplyPageView({
      ...context,
      pageId: pageId || context.pageId,
      pageSlug: activePage?.slug || context.pageSlug,
      pageTitle: activePage?.title || context.pageTitle,
      pathname: pathname || window.location.pathname || "/",
    });
  }, [site, pageId, pathname, activePage?.slug, activePage?.title, disableAnalytics]);

  /*
    התאמה 1:1 לעורך לכל התבניות visual-react:
    אם יש Component רשום לתבנית — תמיד מרנדרים תבנית + data (כמו בעורך),
    ולא HTML snapshot. ה-snapshot עלול להיות ישן/שבור ולסטות מהעורך
    (סדר סקשנים, hero, מדיה). HTML נשאר רק ל-GrapesJS/legacy בלי renderer.
  */
  const isVisualReactSite =
    safeString(asPlainObject(site).templateEditorMode) === "visual-react" ||
    safeString(asPlainObject(site).editorMode) === "visual-react" ||
    safeString(asPlainObject(activePage).projectData?.editorMode) ===
      "visual-react" ||
    hasMeaningfulVisualData(visualData);

  const preferTemplateRender = Boolean(
    TemplateComponent && (isVisualReactSite || Boolean(templateKey)),
  );

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    root.setAttribute("data-visual-page-id", pageId || "home");

    let applyScheduled = false;
    let applying = false;
    let reapplyQueued = false;
    let mutationObserver = null;

    const insertedSectionIds = Object.keys(
      asPlainObject(asPlainObject(visualData).__insertedSections),
    );

    const isInsertedVisualMissing = () => {
      if (!insertedSectionIds.length) return false;

      return insertedSectionIds.some((sectionId) => {
        const selector = safeVisualSelector(sectionId);
        if (!selector) return false;
        return !root.querySelector(selector);
      });
    };

    const observerOptions = {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-template-page-id", "data-active-page-id"],
    };
    let applyPasses = 0;

    const applyVisual = () => {
      if (applying) {
        reapplyQueued = true;
        return;
      }
      if (applyPasses > 12) return;

      applying = true;
      mutationObserver?.disconnect();
      try {
        applyPasses += 1;
        applyPublicVisualData(
          root,
          visualData,
          pathname || getCurrentPathname(),
          site,
        );
      } finally {
        applying = false;
        mutationObserver?.observe(root, observerOptions);
      }

      if (reapplyQueued) {
        reapplyQueued = false;
        window.requestAnimationFrame(() => applyVisual());
      }
    };

    applyVisual();

    /*
      תבניות כמו Justora מחליפות את עץ ה-DOM בניווט פנימי (בית/אודות...).
      בלי re-apply, סקשנים שהוכנסו מהעורך ו-overrides של __content נמחקים.
      צופים על root החיצוני (לא על צומת התבנית) כדי לא לאבד את ה-observer
      כש-React מחליף את עץ התבנית.
    */
    const scheduleApply = () => {
      if (applyScheduled) return;
      applyScheduled = true;
      window.requestAnimationFrame(() => {
        applyScheduled = false;
        applyVisual();
      });
    };

    mutationObserver =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver((mutations) => {
            const pageChanged = mutations.some(
              (mutation) =>
                mutation.type === "attributes" &&
                (mutation.attributeName === "data-template-page-id" ||
                  mutation.attributeName === "data-active-page-id"),
            );

            const childrenChanged = mutations.some(
              (mutation) => mutation.type === "childList",
            );

            if (pageChanged) {
              scheduleApply();
              return;
            }

            if (!childrenChanged) return;

            // Product grids remount after store fetch — force reveal without
            // waiting for a full visual re-apply (that can leave opacity-0 cards).
            revealRuntimeAnimatedElements(root);

            if (applying) {
              reapplyQueued = true;
              return;
            }

            // Re-apply persisted __styles/__content after React remounts
            // template text, not only when inserted sections are missing.
            scheduleApply();
          })
        : null;

    mutationObserver?.observe(root, observerOptions);

    /*
      Justora (ואחרות) מחליפות children אחרי paint — rAF כפול תופס
      גם remount שמפספס את ה-observer הראשון.
    */
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (!applying) applyVisual();
      });
    });

    const handleSubmenuNavigate = (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest(
        '[data-bizuply-nav-submenu="true"] a[href], [data-bizuply-nav-submenu="true"] [data-bizuply-public-href]',
      );

      if (!(anchor instanceof Element) || !root.contains(anchor)) return;

      const href = normalizePublicHref(
        anchor.getAttribute("data-bizuply-public-href") ||
          anchor.getAttribute("data-visual-link-href") ||
          anchor.getAttribute("data-link-url") ||
          (anchor.matches("a") ? anchor.getAttribute("href") : "") ||
          "",
      );

      if (!href || href === "#") return;

      event.preventDefault();
      event.stopPropagation();
      navigatePublicLink(href, "_self");
    };

    const handleClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      /*
        Capture-phase: saved button/link overrides must win over template
        React onClick handlers (publish keeps the configured link).
      */
      const link = resolvePublicLinkFromEventTarget(
        root,
        event.target,
        visualData,
      );

      if (link?.href && link.href !== "#") {
        // Real <a href> — let the browser navigate naturally.
        if (link.isNativeAnchor && link.node instanceof HTMLAnchorElement) {
          return;
        }

        event.preventDefault();
        event.stopPropagation();
        if (typeof event.stopImmediatePropagation === "function") {
          event.stopImmediatePropagation();
        }
        navigatePublicLink(link.href, link.target);
        return;
      }

      /*
        Published HTML snapshots: buttons stamped with data-bizuply-page-id
        (no React onClick).
      */
      const target = event.target;
      if (
        target instanceof Element &&
        !root.querySelector("[data-bizuply-template-fallback='true']")
      ) {
        const spaNode = target.closest("[data-bizuply-page-id]");
        if (spaNode instanceof Element && root.contains(spaNode)) {
          const pageAttr = safeString(
            spaNode.getAttribute("data-bizuply-page-id"),
          ).trim();
          if (pageAttr) {
            event.preventDefault();
            event.stopPropagation();
            handleTemplatePageChange(pageAttr);
          }
        }
      }
    };

    const handleKeyDown = (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;

      const link = resolvePublicLinkFromEventTarget(
        root,
        event.target,
        visualData,
      );

      if (!link?.href || link.href === "#" || link.isNativeAnchor) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      navigatePublicLink(link.href, link.target);
    };

    // Capture phase so nested menu links / saved button hrefs win over
    // template React onClick handlers.
    root.addEventListener("click", handleSubmenuNavigate, true);
    root.addEventListener("click", handleClick, true);
    root.addEventListener("keydown", handleKeyDown, true);

    /*
      Re-detect device mode + re-apply per-element responsive overrides when
      the real viewport changes (rotate phone, resize, DevTools).
    */
    let resizeFrame = 0;
    const handleViewportChange = () => {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(() => {
        const data =
          stripStoreBoundVisualImageOverrides(
            asPlainObject(visualData),
          ) || asPlainObject(visualData);
        applyVisualResponsiveToDom(root, data);
      });
    };

    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("orientationchange", handleViewportChange);

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleViewportChange);
      resizeObserver.observe(root);
    }

    if (import.meta.env.DEV) {
      console.log("[BizUply Public Renderer]", {
        templateKey,
        activePageId: activePage?.id || "",
        activePageSlug: activePage?.slug || "",
        renderSource: preferTemplateRender
          ? "template-render-parity"
          : hasSavedHtml
            ? htmlResult.source
            : TemplateComponent
              ? "template-fallback-with-saved-data"
              : "missing-content",
        selectedHtmlLength: htmlResult.html.length,
        selectedHtmlScore: htmlResult.score,
        visualDataKeys: Object.keys(visualData || {}),
        insertedSections: Object.keys(
          asPlainObject(visualData?.__insertedSections),
        ).length,
        candidates: htmlResult.candidates,
      });
    }

    return () => {
      mutationObserver?.disconnect();
      resizeObserver?.disconnect();
      window.cancelAnimationFrame(resizeFrame);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("orientationchange", handleViewportChange);
      root.removeEventListener("click", handleSubmenuNavigate, true);
      root.removeEventListener("click", handleClick, true);
      root.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [
    activePage,
    hasSavedHtml,
    htmlResult,
    templateKey,
    visualData,
    TemplateComponent,
    preferTemplateRender,
    pageId,
    pathname,
    site,
    handleTemplatePageChange,
  ]);

  if (!templateLexiconReady) {
    return <PublicSiteLoader fullScreen label="Loading" />;
  }

  if (hasSavedHtml && !preferTemplateRender) {
    return (
      <div
        ref={rootRef}
        className={[
          "bizuply-public-mini-site bizuply-public-render-root",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        data-bizuply-public-render-root="true"
        data-bizuply-public-source={htmlResult.source}
        data-bizuply-template-key={templateKey || undefined}
        data-bizuply-public-revision={publicRevision}
        data-business-id={publicBusinessId || undefined}
        data-bizuply-business-id={publicBusinessId || undefined}
        dir={publicLang.dir}
        lang={publicLang.code}
      >
        <PublicSeoHead
          resolvedSeo={resolvedSeo}
          faviconUrl={site?.brand?.faviconUrl || ""}
          htmlLang={publicLang.code}
          htmlDir={publicLang.dir}
        />
        {fontUrls.length ? (
          <Helmet>
            {fontUrls.map((href) => (
              <link
                key={href}
                rel="stylesheet"
                href={href}
                crossOrigin="anonymous"
              />
            ))}
          </Helmet>
        ) : null}
        {css ? <style>{css}</style> : null}

        <a href="#bizuply-main-content" className="bizuply-skip-link">
          {i18n.t("publicWidgets.site.skipLink", {
            lng: coerceSupportedLanguage(publicLang.code),
          })}
        </a>

        {customCode.enabled !== false ? (
          <CustomHtmlSlot
            slot="start"
            html={customCode.bodyStartHtml}
          />
        ) : null}

        <div
          id="bizuply-main-content"
          tabIndex={-1}
          data-bizuply-published-html="true"
          dangerouslySetInnerHTML={{
            __html: htmlResult.html,
          }}
        />

        {customCode.enabled !== false ? (
          <CustomHtmlSlot
            slot="end"
            html={customCode.bodyEndHtml}
          />
        ) : null}

        <PublicSitePluginOverlays site={site} />
      </div>
    );
  }

  /*
    אם נשמר בעבר snapshot ריק/פגום, לא מציגים דף לבן.
    מרנדרים את התבנית שנבחרה ומחילים עליה את כל נתוני העריכה השמורים.
  */
  if (TemplateComponent) {
    return (
      <div
        ref={rootRef}
        className={[
          "bizuply-public-mini-site bizuply-public-render-root",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        data-bizuply-public-render-root="true"
        data-bizuply-public-source="template-fallback-with-saved-data"
        data-bizuply-template-key={templateKey || undefined}
        data-bizuply-public-revision={publicRevision}
        data-business-id={publicBusinessId || undefined}
        data-bizuply-business-id={publicBusinessId || undefined}
        dir={publicLang.dir}
        lang={publicLang.code}
      >
        <PublicSeoHead
          resolvedSeo={resolvedSeo}
          faviconUrl={site?.brand?.faviconUrl || ""}
          htmlLang={publicLang.code}
          htmlDir={publicLang.dir}
        />
        {fontUrls.length ? (
          <Helmet>
            {fontUrls.map((href) => (
              <link
                key={href}
                rel="stylesheet"
                href={href}
                crossOrigin="anonymous"
              />
            ))}
          </Helmet>
        ) : null}
        {css ? <style>{css}</style> : null}

        <a href="#bizuply-main-content" className="bizuply-skip-link">
          {i18n.t("publicWidgets.site.skipLink", {
            lng: coerceSupportedLanguage(publicLang.code),
          })}
        </a>

        {customCode.enabled !== false ? (
          <CustomHtmlSlot
            slot="start"
            html={customCode.bodyStartHtml}
          />
        ) : null}

        <div id="bizuply-main-content" tabIndex={-1} data-bizuply-template-fallback="true">
          {/*
            מפתח יציב לפי template בלבד.
            publicRevision/pageId ב-key גרמו ל-remount מלא בכל רענון —
            וכך נמחקו סקשנים/מדיה שהוחלו על ה-DOM. העדכונים מגיעים
            דרך props + applyPublicVisualData, בלי להרוס את העץ.
          */}
          <VisualLibraryPageProvider
            pageId={pageId}
            data={visualData}
            knownPageIds={(Array.isArray(renderer?.pages) ? renderer.pages : [])
              .map((page) => String(page?.id || "").trim())
              .filter(Boolean)}
          >
            <TemplateComponent
              key={templateKey || "template"}
              mode="preview"
              viewMode="public"
              runtimeMode="public"
              initialPage={pageId}
              initialPageId={pageId}
              activePageId={pageId}
              currentPageId={pageId}
              pageId={pageId}
              page={pageId}
              data={visualData}
              templateData={visualData}
              businessId={publicBusinessId}
              isPublic
              isStudioStatic={false}
              onPageChange={handleTemplatePageChange}
            />
          </VisualLibraryPageProvider>
        </div>

        {customCode.enabled !== false ? (
          <CustomHtmlSlot
            slot="end"
            html={customCode.bodyEndHtml}
          />
        ) : null}

        <PublicSitePluginOverlays site={site} />
      </div>
    );
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-slate-50 p-6"
      dir={publicLang.dir}
      lang={publicLang.code}
    >
      <div className="max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-black text-slate-800">
          {i18n.t("publicWidgets.site.emptyTitle", {
            lng: coerceSupportedLanguage(publicLang.code),
          })}
        </h1>

        <p className="mt-3 text-sm font-bold leading-7 text-slate-500">
          {i18n.t("publicWidgets.site.emptyHint", {
            lng: coerceSupportedLanguage(publicLang.code),
          })}
        </p>

        <pre className="mt-5 overflow-auto rounded-2xl border border-violet-200/80 bg-gradient-to-l from-violet-100 via-sky-100 to-cyan-100 text-slate-800">
          {JSON.stringify(
            {
              templateKey,
              activePageId: activePage?.id || "",
              htmlCandidates: htmlResult.candidates,
            },
            null,
            2,
          )}
        </pre>
      </div>
    </div>
  );
}
