/** Existing Evently 360 business. The restriction follows this id, not the name. */
export const EVENTLY_360_BUSINESS_ID = "6abcdba96130a8de386dfc86";

export const EVENTLY_WHATSAPP_MODULES = ["dashboard", "whatsapp"];

export function isEvently360WhatsappWorkspace(
  businessId?: string | null,
  user?: {
    businessId?: string | null;
    whatsappOnlyWorkspace?: boolean;
    internalBizuplyWorkspace?: boolean;
  } | null
) {
  if (user?.internalBizuplyWorkspace) return false;
  if (String(businessId || "") === EVENTLY_360_BUSINESS_ID) return true;
  return (
    user?.whatsappOnlyWorkspace === true &&
    String(user.businessId || "") === EVENTLY_360_BUSINESS_ID
  );
}
