export function usableFacebookPageId(
  ...candidates: Array<string | null | undefined>
) {
  for (const candidate of candidates) {
    const id = String(candidate || "").trim();
    if (!id || id.startsWith("page_")) continue;
    return id;
  }
  return "";
}

/** Instant forms belong to the Facebook Page selected on the ad. */
export function leadFormListPageId(input: {
  usesInstantForms: boolean;
  adPageId?: string | null;
  adSetPageId?: string | null;
  connectedPageId?: string | null;
}) {
  if (input.usesInstantForms) {
    return usableFacebookPageId(
      input.adPageId,
      input.adSetPageId,
      input.connectedPageId
    );
  }
  return usableFacebookPageId(
    input.adSetPageId,
    input.adPageId,
    input.connectedPageId
  );
}
