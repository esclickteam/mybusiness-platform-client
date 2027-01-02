export type CrmWhatsAppOpen = {
  phone?: string;
  leadId?: string;
  clientId?: string;
};

export function digitsPhone(phone?: string | null) {
  return String(phone || "").replace(/\D/g, "");
}

/** Strip IL country/national prefixes so 052-… matches 97252… */
export function nationalPhoneDigits(phone?: string | null) {
  let digits = digitsPhone(phone);
  if (!digits) return "";
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("972")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

export function phonesMatch(a?: string | null, b?: string | null) {
  const left = nationalPhoneDigits(a);
  const right = nationalPhoneDigits(b);
  if (!left || !right) return false;
  return left === right || left.endsWith(right) || right.endsWith(left);
}

export function waMeDigits(phone?: string | null) {
  const digits = digitsPhone(phone);
  if (!digits) return "";
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("972")) return digits;
  if (digits.startsWith("0")) return `972${digits.slice(1)}`;
  return digits;
}

export function externalWhatsAppHref(phone?: string | null) {
  const digits = waMeDigits(phone);
  return digits ? `https://wa.me/${digits}` : "";
}

export function crmWhatsAppPath(businessId: string, open: CrmWhatsAppOpen = {}) {
  const params = new URLSearchParams();
  const phone = String(open.phone || "").trim();
  const leadId = String(open.leadId || "").trim();
  const clientId = String(open.clientId || "").trim();
  if (phone) params.set("phone", phone);
  if (leadId) params.set("leadId", leadId);
  if (clientId) params.set("clientId", clientId);
  const query = params.toString();
  return `/business/${businessId}/dashboard/crm/whatsapp${query ? `?${query}` : ""}`;
}

export function whatsappHubTemplatesPath(businessId: string) {
  return `/business/${businessId}/dashboard/whatsapp/templates`;
}

export function whatsappHubComposePath(businessId: string) {
  return `/business/${businessId}/dashboard/whatsapp/messages/compose`;
}

export function whatsappHubConnectionPath(businessId: string) {
  return `/business/${businessId}/dashboard/whatsapp/connection`;
}

const CRM_WHATSAPP_PLANS = new Set(["monthly", "yearly", "earlybird", "trial", "whatsapp_api"]);

/** CRM WhatsApp inbox is part of WhatsApp access, not the CRM-only plan. */
export function canUseCrmWhatsApp(user: {
  subscriptionPlan?: string | null;
  enabledModules?: string[] | null;
  entitlements?: Record<string, { enabled?: boolean; includedInPlan?: boolean; status?: string; comingSoon?: boolean; requiresAddOn?: boolean } | undefined> | null;
} | null | undefined) {
  const modules = Array.isArray(user?.enabledModules) ? user.enabledModules : null;
  if (modules && modules.length) return modules.includes("whatsapp");
  const plan = String(user?.subscriptionPlan || "").trim();
  if (CRM_WHATSAPP_PLANS.has(plan)) return true;
  const entry = user?.entitlements?.whatsapp;
  if (!entry || typeof entry !== "object") return false;
  if (entry.enabled) return true;
  const status = String(entry.status || "").toLowerCase();
  if (["canceled", "cancelled", "expired", "suspended", "revoked"].includes(status)) return false;
  return Boolean(entry.includedInPlan && !entry.comingSoon && !entry.requiresAddOn);
}

export function matchInboxConversation<
  T extends { phone?: string; leadId?: string | null; crmClientId?: string | null },
>(rows: T[], open: CrmWhatsAppOpen) {
  if (open.leadId) {
    const byLead = rows.find((row) => String(row.leadId || "") === String(open.leadId));
    if (byLead) return byLead;
  }
  if (open.clientId) {
    const byClient = rows.find((row) => String(row.crmClientId || "") === String(open.clientId));
    if (byClient) return byClient;
  }
  if (open.phone) {
    const byPhone = rows.find((row) => phonesMatch(row.phone, open.phone));
    if (byPhone) return byPhone;
  }
  return null;
}
