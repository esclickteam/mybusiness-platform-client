import type { AnimationPresetValue, StylePatch } from "../../types";
import type { BizuplyFormConfig } from "../../FormBuilderModal";
import {
  isAutoHarvestedVisualContentKey,
  isStoreBoundVisualContentKey,
  pruneAutoHarvestedVisualMaps,
  stripStoreBoundVisualImageOverrides,
} from "../../data/templates/shared/storeCatalogSync";
import { stripPortalShellLinkFields } from "./portalAuthControls";

export type VisualDeviceMode = "desktop" | "tablet" | "mobile";

export type VisualStyleMap = Record<string, StylePatch>;
export type VisualAnimationMap = Record<string, AnimationPresetValue | string>;

export type VisualContentItem = {
  text?: string;
  html?: string;

  src?: string;
  url?: string;
  secureUrl?: string;
  secure_url?: string;
  originalUrl?: string;

  
  alt?: string;
  title?: string;

  mediaType?: "image" | "video" | "raw" | string;
  resourceType?: "image" | "video" | "raw" | string;
  resource_type?: "image" | "video" | "raw" | string;

  publicId?: string;
  public_id?: string;
  mediaAssetId?: string | null;

  mimeType?: string;
  mime_type?: string;
  originalName?: string;
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
  duration?: number;
  folder?: string;

  poster?: string;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  playsInline?: boolean;
  preload?: "none" | "metadata" | "auto" | string;

  href?: string;
  target?: "_self" | "_blank" | string;
  rel?: string;

  value?: string;
  placeholder?: string;
  checked?: boolean;
  selected?: boolean;

  uploadState?: "idle" | "preview" | "uploading" | "uploaded" | "error";
  uploadId?: string;
  uploadProgress?: number;
  uploadError?: string;

  [key: string]: any;
};

export type VisualContentMap = Record<string, VisualContentItem>;
export type VisualDeletedMap = Record<string, boolean>;
export type VisualBooleanMap = Record<string, boolean>;

export type VisualInsertedElementType =
  | "text"
  | "button"
  | "image"
  | "video"
  | "box"
  | "divider"
  | "icon"
  | "social-link"
  | "phone-link"
  | "email-link"
  | "form-field"
  | "form"
  | "gallery"
  | "menu"
  | "list"
  | "embed"
  | "popup"
  | "app"
  | "html";

export type VisualInsertedElement = {
  id: string;
  type: VisualInsertedElementType;
  parentId: string;
  sectionId?: string;
  label?: string;
  tagName?: string;
  libraryId?: string;
  groupId?: string;
  localKey?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
};

export type VisualInsertedElementMap = Record<
  string,
  VisualInsertedElement
>;

export type VisualInsertedSection = {
  id: string;
  anchorId?: string;
  placement?: "before" | "after" | "append";
  label?: string;
  libraryId?: string;
  preset?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
};

export type VisualInsertedSectionMap = Record<
  string,
  VisualInsertedSection
>;

export type VisualSectionOrderMap = Record<string, string[]>;

export type VisualCustomCode = {
  enabled?: boolean;
  css?: string;
  headHtml?: string;
  bodyStartHtml?: string;
  bodyEndHtml?: string;
  javascript?: string;
  updatedAt?: string;
};


export type VisualLayoutItem = {
  x?: number;
  y?: number;

  width?: string | number;
  height?: string | number;

  minWidth?: string | number;
  maxWidth?: string | number;
  minHeight?: string | number;
  maxHeight?: string | number;

  position?: "static" | "relative" | "absolute" | "fixed" | "sticky";
  top?: string | number;
  right?: string | number;
  bottom?: string | number;
  left?: string | number;

  translateX?: number;
  translateY?: number;
  rotate?: number;
  scaleX?: number;
  scaleY?: number;

  zIndex?: number;
  order?: number;

  display?: string;
  flexDirection?: string;
  justifyContent?: string;
  alignItems?: string;
  alignSelf?: string;
  gap?: string | number;

  gridTemplateColumns?: string;
  gridTemplateRows?: string;
  gridColumn?: string;
  gridRow?: string;

  overflow?: string;
  aspectRatio?: string | number;

  freePosition?: boolean;

  [key: string]: any;
};

export type VisualLayoutMap = Record<string, VisualLayoutItem>;

export type VisualAttributeValue = string | number | boolean | null;
export type VisualAttributeMap = Record<
  string,
  Record<string, VisualAttributeValue>
>;

export type VisualResponsiveItem = {
  styles?: StylePatch;
  layout?: VisualLayoutItem;
  hidden?: boolean;
};

export type VisualResponsiveElementMap = Partial<
  Record<VisualDeviceMode, VisualResponsiveItem>
>;

export type VisualResponsiveMap = Record<
  string,
  VisualResponsiveElementMap
>;

export const VISUAL_STYLE_KEY = "__styles";
export const VISUAL_ANIMATION_KEY = "__animations";
export const VISUAL_CONTENT_KEY = "__content";
export const VISUAL_DELETED_KEY = "__deletedElements";

/** Store/Scentora React fields that must survive collection-only snapshots. */
export const STORE_VISUAL_SCALAR_KEYS = [
  "heroTitle",
  "heroSubtitle",
  "heroEyebrow",
  "heroPrimaryButton",
  "heroImage",
  "brandName",
  "logoText",
  "tagline",
  "aboutImage",
] as const;

export function hasStoreVisualScalars(source: Record<string, any> | null | undefined) {
  const input = source && typeof source === "object" ? source : {};
  return STORE_VISUAL_SCALAR_KEYS.some((key) => {
    const value = input[key];
    if (value == null) return false;
    if (typeof value === "string") return value.trim().length > 0;
    return true;
  });
}

export function copyStoreVisualScalars(
  target: Record<string, any>,
  source: Record<string, any> | null | undefined,
) {
  const input = source && typeof source === "object" ? source : {};
  const next = { ...target };
  STORE_VISUAL_SCALAR_KEYS.forEach((key) => {
    if (!Object.prototype.hasOwnProperty.call(input, key)) return;
    const value = input[key];
    if (value == null) return;
    if (typeof value === "string" && !value.trim()) return;
    next[key] = value;
  });
  return next;
}

export function syncStoreTextScalar(
  data: Record<string, any>,
  elementId: string,
  text: string,
  previousText?: string,
) {
  const id = String(elementId || "").trim();
  const nextText = String(text ?? "");
  let next = { ...data };
  if (STORE_VISUAL_SCALAR_KEYS.includes(id as (typeof STORE_VISUAL_SCALAR_KEYS)[number])) {
    next[id] = nextText;
    return next;
  }
  const previous = String(previousText ?? "");
  STORE_VISUAL_SCALAR_KEYS.forEach((key) => {
    const currentValue = String(next[key] ?? "");
    if (currentValue && currentValue === previous) {
      next = { ...next, [key]: nextText };
    }
  });
  return next;
}

export const VISUAL_LAYOUT_KEY = "__layout";
export const VISUAL_ATTRIBUTE_KEY = "__attributes";
export const VISUAL_RESPONSIVE_KEY = "__responsive";
export const VISUAL_LOCKED_KEY = "__lockedElements";
export const VISUAL_HIDDEN_KEY = "__hiddenElements";

export const VISUAL_INSERTED_ELEMENTS_KEY = "__insertedElements";
export const VISUAL_INSERTED_SECTIONS_KEY = "__insertedSections";
export const VISUAL_SECTION_ORDER_KEY = "__sectionOrder";
export const VISUAL_CUSTOM_CODE_KEY = "__customCode";

export const VISUAL_HISTORY_LIMIT = 80;

export const FORM_BUILDER_KEY = "__formBuilder";
export const FORM_BUILDER_BY_ELEMENT_KEY = "__formBuilderByElement";

function isPlainObject(value: unknown): value is Record<string, any> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function normalizeElementId(value: unknown) {
  return String(value || "").trim();
}

function readMap<T extends Record<string, any>>(
  data: Record<string, any> | undefined | null,
  key: string,
): T {
  const value = data?.[key];
  return isPlainObject(value) ? (value as T) : ({} as T);
}

function removeUndefined<T extends Record<string, any>>(value: T): Partial<T> {
  const next: Record<string, any> = {};

  Object.entries(value || {}).forEach(([key, item]) => {
    if (item !== undefined) {
      next[key] = item;
    }
  });

  return next as Partial<T>;
}

function writeMapItem(
  data: Record<string, any>,
  key: string,
  elementId: string,
  patch: Record<string, any>,
) {
  const id = normalizeElementId(elementId);
  if (!id) return data || {};

  const currentMap = readMap<Record<string, any>>(data, key);
  const currentItem = isPlainObject(currentMap[id]) ? currentMap[id] : {};

  return {
    ...(data || {}),
    [key]: {
      ...currentMap,
      [id]: {
        ...currentItem,
        ...removeUndefined(patch || {}),
      },
    },
  };
}

function removeMapItem(
  data: Record<string, any>,
  key: string,
  elementId: string,
) {
  const id = normalizeElementId(elementId);
  if (!id) return data || {};

  const currentMap = readMap<Record<string, any>>(data, key);
  const nextMap = { ...currentMap };
  delete nextMap[id];

  return {
    ...(data || {}),
    [key]: nextMap,
  };
}

function writeBooleanMapItem(
  data: Record<string, any>,
  key: string,
  elementId: string,
  value: boolean,
) {
  const id = normalizeElementId(elementId);
  if (!id) return data || {};

  const currentMap = readMap<Record<string, boolean>>(data, key);
  const nextMap = { ...currentMap };

  if (value) {
    nextMap[id] = true;
  } else {
    delete nextMap[id];
  }

  return {
    ...(data || {}),
    [key]: nextMap,
  };
}

export function cloneVisualData<T>(value: T): T {
  try {
    if (typeof structuredClone === "function") {
      return structuredClone(value);
    }
  } catch {
    // JSON fallback below.
  }

  try {
    return JSON.parse(JSON.stringify(value ?? {}));
  } catch {
    return {} as T;
  }
}

export function asPlainObject(value: unknown): Record<string, any> {
  return isPlainObject(value) ? value : {};
}

export function readVisualStyles(data: Record<string, any>): VisualStyleMap {
  return readMap<VisualStyleMap>(data, VISUAL_STYLE_KEY);
}

export function readVisualAnimations(
  data: Record<string, any>,
): VisualAnimationMap {
  return readMap<VisualAnimationMap>(data, VISUAL_ANIMATION_KEY);
}

export function readVisualContent(data: Record<string, any>): VisualContentMap {
  return readMap<VisualContentMap>(data, VISUAL_CONTENT_KEY);
}

export function readVisualDeleted(data: Record<string, any>): VisualDeletedMap {
  return readMap<VisualDeletedMap>(data, VISUAL_DELETED_KEY);
}

export function readVisualLayout(data: Record<string, any>): VisualLayoutMap {
  return readMap<VisualLayoutMap>(data, VISUAL_LAYOUT_KEY);
}

export function readVisualAttributes(
  data: Record<string, any>,
): VisualAttributeMap {
  return readMap<VisualAttributeMap>(data, VISUAL_ATTRIBUTE_KEY);
}

export function readVisualResponsive(
  data: Record<string, any>,
): VisualResponsiveMap {
  return readMap<VisualResponsiveMap>(data, VISUAL_RESPONSIVE_KEY);
}

export function readVisualLocked(data: Record<string, any>): VisualBooleanMap {
  return readMap<VisualBooleanMap>(data, VISUAL_LOCKED_KEY);
}

export function readVisualHidden(data: Record<string, any>): VisualBooleanMap {
  return readMap<VisualBooleanMap>(data, VISUAL_HIDDEN_KEY);
}

export function readVisualInsertedElements(
  data: Record<string, any>,
): VisualInsertedElementMap {
  return readMap<VisualInsertedElementMap>(
    data,
    VISUAL_INSERTED_ELEMENTS_KEY,
  );
}

export function readVisualInsertedSections(
  data: Record<string, any>,
): VisualInsertedSectionMap {
  const raw = readMap<VisualInsertedSectionMap>(
    data,
    VISUAL_INSERTED_SECTIONS_KEY,
  );
  const next: VisualInsertedSectionMap = {};

  Object.entries(raw).forEach(([key, item]) => {
    const source =
      item && typeof item === "object" ? item : { id: key, libraryId: key };
    const id = String(source.id || key || "").trim();
    if (!id) return;
    next[id] = {
      ...source,
      id,
      libraryId: String(source.libraryId || id).trim() || id,
    };
  });

  return next;
}

export function readVisualSectionOrder(
  data: Record<string, any>,
): VisualSectionOrderMap {
  const value = data?.[VISUAL_SECTION_ORDER_KEY];

  if (Array.isArray(value)) {
    return {
      home: value.map((item) => String(item || "").trim()).filter(Boolean),
    };
  }

  if (!isPlainObject(value)) return {};

  const next: VisualSectionOrderMap = {};

  Object.entries(value).forEach(([pageId, order]) => {
    if (!Array.isArray(order)) return;

    next[String(pageId || "").trim() || "home"] = order
      .map((item) => String(item || "").trim())
      .filter(Boolean);
  });

  return next;
}

export function writeVisualSectionOrder(
  data: Record<string, any>,
  pageId: string,
  order: string[],
): Record<string, any> {
  const resolvedPageId = normalizeElementId(pageId) || "home";
  const nextOrder = (Array.isArray(order) ? order : [])
    .map((item) => String(item || "").trim())
    .filter(Boolean);

  return {
    ...(data || {}),
    [VISUAL_SECTION_ORDER_KEY]: {
      ...readVisualSectionOrder(data || {}),
      [resolvedPageId]: nextOrder,
    },
  };
}

export function readVisualCustomCode(
  data: Record<string, any>,
): VisualCustomCode {
  const value = data?.[VISUAL_CUSTOM_CODE_KEY];
  return isPlainObject(value) ? (value as VisualCustomCode) : {};
}

export function writeVisualCustomCode(
  data: Record<string, any>,
  patch: Partial<VisualCustomCode>,
): Record<string, any> {
  return {
    ...(data || {}),
    [VISUAL_CUSTOM_CODE_KEY]: {
      ...readVisualCustomCode(data || {}),
      ...removeUndefined(patch as Record<string, any>),
      updatedAt: new Date().toISOString(),
    },
  };
}

export function readFormBuilderByElement(
  data: Record<string, any>,
): Record<string, BizuplyFormConfig> {
  return readMap<Record<string, BizuplyFormConfig>>(
    data,
    FORM_BUILDER_BY_ELEMENT_KEY,
  );
}

export function writeVisualContentItem(
  data: Record<string, any>,
  elementId: string,
  patch: VisualContentItem,
): Record<string, any> {
  return writeMapItem(data, VISUAL_CONTENT_KEY, elementId, patch);
}

export function persistVisualTextFields(
  data: Record<string, any>,
  elementId: string,
  patch: VisualContentItem,
  previousText?: string,
): Record<string, any> {
  const id = String(elementId || "").trim();
  if (!id) return data || {};

  let next = writeVisualContentItem(data || {}, id, patch);
  if (typeof patch.text !== "string") return next;

  next = syncStoreTextScalar(next, id, patch.text, previousText);

  STORE_VISUAL_SCALAR_KEYS.forEach((key) => {
    if (String(next[key] ?? "") !== String(patch.text ?? "")) return;
    if (key === id) return;
    next = writeVisualContentItem(next, key, patch);
  });

  return next;
}

export function removeVisualContentItem(
  data: Record<string, any>,
  elementId: string,
) {
  return removeMapItem(data, VISUAL_CONTENT_KEY, elementId);
}

export function writeVisualStyleItem(
  data: Record<string, any>,
  elementId: string,
  patch: StylePatch,
): Record<string, any> {
  return writeMapItem(
    data,
    VISUAL_STYLE_KEY,
    elementId,
    patch as Record<string, any>,
  );
}

export function removeVisualStyleItem(
  data: Record<string, any>,
  elementId: string,
) {
  return removeMapItem(data, VISUAL_STYLE_KEY, elementId);
}

export function writeVisualAnimationItem(
  data: Record<string, any>,
  elementId: string,
  animation: AnimationPresetValue | string,
): Record<string, any> {
  const id = normalizeElementId(elementId);
  if (!id) return data || {};

  return {
    ...(data || {}),
    [VISUAL_ANIMATION_KEY]: {
      ...readVisualAnimations(data),
      [id]: animation,
    },
  };
}

export function removeVisualAnimationItem(
  data: Record<string, any>,
  elementId: string,
) {
  return removeMapItem(data, VISUAL_ANIMATION_KEY, elementId);
}

export function writeVisualLayoutItem(
  data: Record<string, any>,
  elementId: string,
  patch: VisualLayoutItem,
): Record<string, any> {
  return writeMapItem(data, VISUAL_LAYOUT_KEY, elementId, patch);
}

export function removeVisualLayoutItem(
  data: Record<string, any>,
  elementId: string,
) {
  return removeMapItem(data, VISUAL_LAYOUT_KEY, elementId);
}

export function writeVisualAttributesItem(
  data: Record<string, any>,
  elementId: string,
  patch: Record<string, VisualAttributeValue>,
): Record<string, any> {
  return writeMapItem(data, VISUAL_ATTRIBUTE_KEY, elementId, patch);
}

export function removeVisualAttributesItem(
  data: Record<string, any>,
  elementId: string,
) {
  return removeMapItem(data, VISUAL_ATTRIBUTE_KEY, elementId);
}

export function writeVisualResponsiveItem(
  data: Record<string, any>,
  elementId: string,
  device: VisualDeviceMode,
  patch: VisualResponsiveItem,
): Record<string, any> {
  const id = normalizeElementId(elementId);
  if (!id) return data || {};

  const currentMap = readVisualResponsive(data);
  const currentElement = currentMap[id] || {};
  const currentDevice = currentElement[device] || {};

  return {
    ...(data || {}),
    [VISUAL_RESPONSIVE_KEY]: {
      ...currentMap,
      [id]: {
        ...currentElement,
        [device]: {
          ...currentDevice,
          ...removeUndefined(patch as Record<string, any>),
          styles: patch.styles
            ? {
                ...(currentDevice.styles || {}),
                ...(patch.styles as Record<string, any>),
              }
            : currentDevice.styles,
          layout: patch.layout
            ? {
                ...(currentDevice.layout || {}),
                ...patch.layout,
              }
            : currentDevice.layout,
        },
      },
    },
  };
}

export function removeVisualResponsiveItem(
  data: Record<string, any>,
  elementId: string,
  device?: VisualDeviceMode,
) {
  const id = normalizeElementId(elementId);
  if (!id) return data || {};

  if (!device) {
    return removeMapItem(data, VISUAL_RESPONSIVE_KEY, id);
  }

  const currentMap = readVisualResponsive(data);
  const currentElement = { ...(currentMap[id] || {}) };
  delete currentElement[device];

  const nextMap = { ...currentMap };

  if (Object.keys(currentElement).length) {
    nextMap[id] = currentElement;
  } else {
    delete nextMap[id];
  }

  return {
    ...(data || {}),
    [VISUAL_RESPONSIVE_KEY]: nextMap,
  };
}

export function markVisualElementDeleted(
  data: Record<string, any>,
  elementId: string,
): Record<string, any> {
  return writeBooleanMapItem(data, VISUAL_DELETED_KEY, elementId, true);
}

export function restoreVisualElement(
  data: Record<string, any>,
  elementId: string,
): Record<string, any> {
  return writeBooleanMapItem(data, VISUAL_DELETED_KEY, elementId, false);
}

export function setVisualElementLocked(
  data: Record<string, any>,
  elementId: string,
  locked: boolean,
): Record<string, any> {
  return writeBooleanMapItem(data, VISUAL_LOCKED_KEY, elementId, locked);
}

export function setVisualElementHidden(
  data: Record<string, any>,
  elementId: string,
  hidden: boolean,
): Record<string, any> {
  return writeBooleanMapItem(data, VISUAL_HIDDEN_KEY, elementId, hidden);
}


export function writeVisualInsertedElement(
  data: Record<string, any>,
  item: VisualInsertedElement,
): Record<string, any> {
  const id = normalizeElementId(item?.id);
  if (!id) return data || {};

  return {
    ...(data || {}),
    [VISUAL_INSERTED_ELEMENTS_KEY]: {
      ...readVisualInsertedElements(data || {}),
      [id]: {
        ...item,
        id,
        updatedAt: new Date().toISOString(),
      },
    },
  };
}

export function removeVisualInsertedElement(
  data: Record<string, any>,
  elementId: string,
): Record<string, any> {
  const id = normalizeElementId(elementId);
  if (!id) return data || {};

  const nextElements = {
    ...readVisualInsertedElements(data || {}),
  };

  delete nextElements[id];

  return {
    ...(data || {}),
    [VISUAL_INSERTED_ELEMENTS_KEY]: nextElements,
  };
}

export function writeVisualInsertedSection(
  data: Record<string, any>,
  item: VisualInsertedSection,
): Record<string, any> {
  const id = normalizeElementId(item?.id);
  if (!id) return data || {};

  return {
    ...(data || {}),
    [VISUAL_INSERTED_SECTIONS_KEY]: {
      ...readVisualInsertedSections(data || {}),
      [id]: {
        ...item,
        id,
        updatedAt: new Date().toISOString(),
      },
    },
  };
}

export function removeVisualInsertedSection(
  data: Record<string, any>,
  sectionId: string,
): Record<string, any> {
  const id = normalizeElementId(sectionId);
  if (!id) return data || {};

  const nextSections = {
    ...readVisualInsertedSections(data || {}),
  };
  const nextElements = {
    ...readVisualInsertedElements(data || {}),
  };

  delete nextSections[id];

  Object.entries(nextElements).forEach(([elementId, item]) => {
    if (item?.parentId === id || item?.sectionId === id) {
      delete nextElements[elementId];
    }
  });

  return {
    ...(data || {}),
    [VISUAL_INSERTED_SECTIONS_KEY]: nextSections,
    [VISUAL_INSERTED_ELEMENTS_KEY]: nextElements,
  };
}

export function writeFormBuilderForElement(
  data: Record<string, any>,
  elementId: string,
  form: BizuplyFormConfig,
): Record<string, any> {
  const id = normalizeElementId(elementId);
  if (!id) return data || {};

  return {
    ...(data || {}),
    [FORM_BUILDER_BY_ELEMENT_KEY]: {
      ...readFormBuilderByElement(data),
      [id]: cloneVisualData(form),
    },
  };
}

export function removeFormBuilderForElement(
  data: Record<string, any>,
  elementId: string,
) {
  return removeMapItem(data, FORM_BUILDER_BY_ELEMENT_KEY, elementId);
}

export function isTemporaryVisualMediaUrl(value: unknown) {
  const src = String(value || "").trim().toLowerCase();

  return (
    src.startsWith("blob:") ||
    src.startsWith("data:image/") ||
    src.startsWith("data:video/") ||
    src.startsWith("data:audio/") ||
    src.includes(";base64,")
  );
}

export function hasPendingVisualMedia(data: Record<string, any>) {
  return Object.values(readVisualContent(data || {})).some((item) => {
    const src =
      item?.secureUrl ||
      item?.secure_url ||
      item?.url ||
      item?.src ||
      "";

    return (
      item?.uploadState === "preview" ||
      item?.uploadState === "uploading" ||
      isTemporaryVisualMediaUrl(src)
    );
  });
}

export function sanitizeVisualDataForPersistence(
  data: Record<string, any>,
): Record<string, any> {
  // Drop live store product/category mirrors before persistence — plugin-owned per site.
  const nextData = cloneVisualData(
    stripStoreBoundVisualImageOverrides(
      pruneAutoHarvestedVisualMaps(data || {}),
    ) || data || {},
  );
  const content = readVisualContent(nextData);
  const nextContent: VisualContentMap = {};

  Object.entries(content).forEach(([elementId, item]) => {
    if (
      isStoreBoundVisualContentKey(elementId) ||
      isAutoHarvestedVisualContentKey(elementId)
    ) {
      return;
    }

    const nextItem: VisualContentItem = { ...(item || {}) };

    delete nextItem.uploadId;
    delete nextItem.uploadProgress;
    delete nextItem.uploadError;

    if (nextItem.uploadState === "uploaded") {
      nextItem.uploadState = "idle";
    }

    const candidates = [
      nextItem.secureUrl,
      nextItem.secure_url,
      nextItem.url,
      nextItem.src,
      nextItem.originalUrl,
    ];

    const permanentSrc = candidates.find(
      (value) =>
        typeof value === "string" &&
        value.trim() &&
        !isTemporaryVisualMediaUrl(value),
    );

    if (permanentSrc) {
      nextItem.src = permanentSrc;
      nextItem.url = permanentSrc;
      nextItem.secureUrl = permanentSrc;
      nextItem.secure_url = permanentSrc;
    } else {
      ["src", "url", "secureUrl", "secure_url", "originalUrl"].forEach(
        (key) => {
          const value = nextItem[key];

          if (isTemporaryVisualMediaUrl(value)) {
            delete nextItem[key];
          }
        },
      );
    }

    nextContent[elementId] = nextItem;
  });

  return {
    ...nextData,
    [VISUAL_CONTENT_KEY]: nextContent,
  };
}

export function normalizeVisualData(
  data: Record<string, any> | undefined | null,
): Record<string, any> {
  const source = asPlainObject(pruneAutoHarvestedVisualMaps(data || {}));
  const attributes = cloneVisualData(readVisualAttributes(source)) as Record<
    string,
    any
  >;
  const content = cloneVisualData(readVisualContent(source)) as Record<
    string,
    any
  >;

  // Drop legacy whole-form hrefs harvested from switch/forgot anchors.
  Object.keys(content).forEach((elementId) => {
    const attrs = attributes[elementId] || {};
    const looksLikePortalShell =
      attrs["data-bizuply-portal-mount"] === "true" ||
      attrs["data-bizuply-portal-mount"] === true ||
      String(attrs["data-bizuply-widget"] || "").startsWith("portal-") ||
      /^sec-portal-/i.test(elementId) ||
      /portal-(login|register|account|orders|cart|forgot|reset)/i.test(
        elementId,
      );
    if (looksLikePortalShell) {
      if (content[elementId]) {
        content[elementId] = stripPortalShellLinkFields(content[elementId]);
      }
      if (attributes[elementId]) {
        const nextAttrs = { ...attributes[elementId] };
        [
          "href",
          "target",
          "rel",
          "data-bizuply-public-href",
          "data-bizuply-public-target",
          "data-bizuply-public-link",
          "data-visual-link-href",
          "data-visual-link-target",
          "data-href",
          "data-link-url",
        ].forEach((key) => {
          delete nextAttrs[key];
        });
        attributes[elementId] = nextAttrs;
      }
    }
  });

  return {
    ...source,
    [VISUAL_STYLE_KEY]: cloneVisualData(readVisualStyles(source)),
    [VISUAL_ANIMATION_KEY]: cloneVisualData(readVisualAnimations(source)),
    [VISUAL_CONTENT_KEY]: content,
    [VISUAL_DELETED_KEY]: cloneVisualData(readVisualDeleted(source)),
    [VISUAL_LAYOUT_KEY]: cloneVisualData(readVisualLayout(source)),
    [VISUAL_ATTRIBUTE_KEY]: attributes,
    [VISUAL_RESPONSIVE_KEY]: cloneVisualData(readVisualResponsive(source)),
    [VISUAL_LOCKED_KEY]: cloneVisualData(readVisualLocked(source)),
    [VISUAL_HIDDEN_KEY]: cloneVisualData(readVisualHidden(source)),
    [VISUAL_INSERTED_ELEMENTS_KEY]: cloneVisualData(
      readVisualInsertedElements(source),
    ),
    [VISUAL_INSERTED_SECTIONS_KEY]: cloneVisualData(
      readVisualInsertedSections(source),
    ),
    [VISUAL_SECTION_ORDER_KEY]: cloneVisualData(
      readVisualSectionOrder(source),
    ),
    [VISUAL_CUSTOM_CODE_KEY]: cloneVisualData(
      readVisualCustomCode(source),
    ),
    [FORM_BUILDER_BY_ELEMENT_KEY]: cloneVisualData(
      readFormBuilderByElement(source),
    ),
  };
}
