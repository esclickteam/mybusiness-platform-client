import type { AdDraft } from "./adsManagerTypes";

/** Graph ids we will send to Meta. Placeholders such as ig_1 are not ids. */
export function publishableMetaActorId(value: unknown): string {
  const id = String(value ?? "").trim();
  return /^\d{4,}$/.test(id) ? id : "";
}

export function whatsappIdentityMode(
  objective: string | undefined,
  conversionLocation: string | undefined
): "required" | "optional" | "hidden" {
  const conversion = String(conversionLocation || "").toLowerCase();
  if (conversion.includes("whatsapp")) return "required";
  const value = String(objective || "").toUpperCase();
  if (/(LEAD|ENGAGEMENT|TRAFFIC|SALES|PURCHASE)/.test(value)) return "optional";
  return "hidden";
}

export type PreviewIdentity = {
  name: string;
  avatarUrl: string;
};

/**
 * Local preview brand. Facebook placements use the Page.
 * Instagram and Threads use the Instagram account when one is selected,
 * including "Use Facebook Page" (page-backed Instagram), which still
 * shows the Page name when Meta did not return an Instagram username.
 */
export function previewIdentityForFormat(
  adFormat: string,
  ad: Pick<
    AdDraft,
    | "facebookPageName"
    | "facebookPagePictureUrl"
    | "instagramAccountId"
    | "instagramUsername"
    | "instagramProfilePictureUrl"
    | "instagramUseFacebookPage"
    | "threadsAccountId"
  >,
  fallbackName: string
): PreviewIdentity {
  const format = String(adFormat || "").toUpperCase();
  const pageName = ad.facebookPageName || fallbackName;
  const pageAvatar = ad.facebookPagePictureUrl || "";
  const instagramId = publishableMetaActorId(ad.instagramAccountId);
  const threadsId = publishableMetaActorId(ad.threadsAccountId);
  const instagramName = ad.instagramUseFacebookPage
    ? ad.instagramUsername || pageName
    : ad.instagramUsername
      ? `@${ad.instagramUsername.replace(/^@/, "")}`
      : pageName;
  const instagramAvatar = ad.instagramProfilePictureUrl || pageAvatar;

  if (format.includes("THREADS") && threadsId && instagramId) {
    return { name: instagramName, avatarUrl: instagramAvatar };
  }
  if (format.includes("INSTAGRAM") && instagramId) {
    return { name: instagramName, avatarUrl: instagramAvatar };
  }
  if (format.includes("WHATSAPP")) {
    return { name: pageName, avatarUrl: pageAvatar };
  }
  return { name: pageName, avatarUrl: pageAvatar };
}
