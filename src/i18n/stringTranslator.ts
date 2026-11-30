import type { TFunction } from "i18next";

/** i18next can return an object when a key is a group. Callers that need a sentence keep the string. */
export function tString(t: TFunction, key: string, fallback?: string): string {
  const value = fallback === undefined ? t(key) : t(key, fallback);
  return typeof value === "string" ? value : fallback ?? key;
}

export function tOptions(
  t: TFunction,
  key: string,
  options?: Record<string, unknown>,
  fallback = ""
): string {
  const value = options ? t(key, options) : t(key);
  return typeof value === "string" ? value : fallback || key;
}
