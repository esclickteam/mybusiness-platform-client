const LATIN_RUN = /([A-Za-z0-9][A-Za-z0-9+/#:@&'_-]*)/g;

export type HelpTextPart = { latin: boolean; value: string };

/** Isolate Latin product names inside Hebrew and Arabic so punctuation stays with the sentence. */
export function splitHelpText(text: string, isolateLatin: boolean): HelpTextPart[] {
  const value = String(text || "");
  if (!isolateLatin || !value) return [{ latin: false, value }];
  const parts = value.split(LATIN_RUN).filter((part) => part.length > 0);
  return parts.map((part, index) => ({
    latin: index % 2 === 1 && /[A-Za-z]/.test(part),
    value: part,
  }));
}
