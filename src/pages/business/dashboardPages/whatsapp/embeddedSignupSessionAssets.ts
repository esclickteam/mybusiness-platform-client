/**
 * Safe extraction of Meta Embedded Signup session asset IDs.
 * Fail-closed: unknown/malformed completion events yield no assets.
 * Never logs auth codes, tokens, or PINs.
 */

export const EMBEDDED_SIGNUP_SUCCESS_EVENTS = [
  "FINISH",
  "FINISH_ONLY_WABA",
  "FINISH_OBO_MIGRATION",
  "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING",
] as const;

export type EmbeddedSignupSuccessEvent =
  (typeof EMBEDDED_SIGNUP_SUCCESS_EVENTS)[number];

export type EmbeddedSignupSessionAssets = {
  phoneNumberId: string;
  wabaId: string;
  metaBusinessId: string;
  event: EmbeddedSignupSuccessEvent;
  isOnBizApp: boolean;
  messagingAccountIds: string[];
  primaryWaacIds: string[];
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function firstString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (Array.isArray(value)) {
      const nested = firstString(...value);
      if (nested) return nested;
    } else if (value && typeof value === "object") {
      const rec = value as Record<string, unknown>;
      const nested = firstString(
        rec.id,
        rec.waba_id,
        rec.phone_number_id,
        rec.messaging_account_id
      );
      if (nested) return nested;
    }
  }
  return "";
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => firstString(item))
    .filter(Boolean);
}

export function isEmbeddedSignupSuccessEvent(
  event: unknown
): event is EmbeddedSignupSuccessEvent {
  return (
    typeof event === "string" &&
    (EMBEDDED_SIGNUP_SUCCESS_EVENTS as readonly string[]).includes(event)
  );
}

/**
 * Extract phone/WABA/portfolio IDs from a Meta WA_EMBEDDED_SIGNUP postMessage.
 * Supports FINISH, FINISH_ONLY_WABA, FINISH_OBO_MIGRATION, and
 * FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING.
 * Returns null when the event is not a recognized success completion or IDs are missing.
 */
export function extractEmbeddedSignupSessionAssets(
  payload: unknown,
  options: { allowCoexistenceWithoutPhone?: boolean } = {}
): EmbeddedSignupSessionAssets | null {
  const root = asRecord(payload);
  if (root.type != null && root.type !== "WA_EMBEDDED_SIGNUP") {
    return null;
  }

  const event = firstString(root.event);
  if (!isEmbeddedSignupSuccessEvent(event)) {
    return null;
  }

  const data = asRecord(root.data);
  const messagingAccountIds = stringList(data.messaging_account_ids);
  const primaryWaacIds = stringList(data.primary_waac_ids);
  const isOnBizApp =
    data.is_on_biz_app === true || data.isOnBizApp === true;
  const phoneNumberId = firstString(
    data.phone_number_id,
    data.phoneNumberId,
    data.phone_number_ids
  );
  const wabaId = firstString(
    data.waba_id,
    data.wabaId,
    data.waba_ids,
    messagingAccountIds
  );
  const metaBusinessId = firstString(
    data.business_id,
    data.businessId,
    data.meta_business_id,
    data.portfolio_id
  );

  // FINISH_ONLY_WABA intentionally may omit phone — still return when waba present
  // for diagnostics, but staging complete requires phone+waba (caller enforces).
  if (event === "FINISH_ONLY_WABA") {
    if (!wabaId) return null;
    return {
      phoneNumberId,
      wabaId,
      metaBusinessId,
      event,
      isOnBizApp,
      messagingAccountIds,
      primaryWaacIds,
    };
  }

  // Meta may omit the phone on Coexistence; the server resolves it from the WABA.
  const coexistence = event === "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING" || (event === "FINISH" && isOnBizApp);
  if (options.allowCoexistenceWithoutPhone && coexistence && wabaId && !phoneNumberId) {
    return { phoneNumberId: "", wabaId, metaBusinessId, event, isOnBizApp, messagingAccountIds, primaryWaacIds };
  }

  // FINISH and FINISH_OBO_MIGRATION require both phone and WABA.
  if (!phoneNumberId || !wabaId) {
    return null;
  }

  return {
    phoneNumberId,
    wabaId,
    metaBusinessId,
    event,
    isOnBizApp,
    messagingAccountIds,
    primaryWaacIds,
  };
}

/**
 * Prefer the IDs Meta just returned. If the completion event omitted them,
 * a reconnect can use the phone and WABA already stored for this business.
 * The server still rejects a different number or WABA.
 */
export function resolveSignupTarget(input: {
  sessionPhoneNumberId?: string;
  sessionWabaId?: string;
  existingPhoneNumberId?: string;
  existingWabaId?: string;
}): { phoneNumberId: string; wabaId: string; usedExisting: boolean } | null {
  const sessionPhone = String(input.sessionPhoneNumberId || "").trim();
  const sessionWaba = String(input.sessionWabaId || "").trim();
  if (sessionPhone && sessionWaba) {
    return { phoneNumberId: sessionPhone, wabaId: sessionWaba, usedExisting: false };
  }
  const existingPhone = String(input.existingPhoneNumberId || "").trim();
  const existingWaba = String(input.existingWabaId || "").trim();
  if (existingPhone && existingWaba) {
    return { phoneNumberId: existingPhone, wabaId: existingWaba, usedExisting: true };
  }
  return null;
}

/** Safe diagnostic fields only — never include code/token/pin. */
export function embeddedSignupAssetsLogFields(
  assets: EmbeddedSignupSessionAssets | null,
  eventRaw?: string
) {
  return {
    event: assets?.event || eventRaw || null,
    hasPhoneNumberId: Boolean(assets?.phoneNumberId),
    hasWabaId: Boolean(assets?.wabaId),
    hasMetaBusinessId: Boolean(assets?.metaBusinessId),
    phoneNumberIdSuffix: assets?.phoneNumberId
      ? String(assets.phoneNumberId).slice(-6)
      : null,
    wabaIdSuffix: assets?.wabaId ? String(assets.wabaId).slice(-6) : null,
    isOnBizApp: Boolean(assets?.isOnBizApp),
  };
}
