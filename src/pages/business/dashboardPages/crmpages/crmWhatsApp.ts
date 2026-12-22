export type CrmWhatsAppOpen = {
  phone?: string;
  leadId?: string;
  clientId?: string;
};

export function digitsPhone(phone?: string | null) {
  return String(phone || "").replace(/\D/g, "");
}

export function externalWhatsAppHref(phone?: string | null) {
  const digits = digitsPhone(phone);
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

export function matchInboxConversation<
  T extends { phone?: string; leadId?: string | null; crmClientId?: string | null },
>(rows: T[], open: CrmWhatsAppOpen) {
  const phoneDigits = digitsPhone(open.phone);
  if (phoneDigits) {
    const byPhone = rows.find(
      (row) => digitsPhone(row.phone).endsWith(phoneDigits) || phoneDigits.endsWith(digitsPhone(row.phone))
    );
    if (byPhone) return byPhone;
  }
  if (open.leadId) {
    const byLead = rows.find((row) => String(row.leadId || "") === String(open.leadId));
    if (byLead) return byLead;
  }
  if (open.clientId) {
    const byClient = rows.find((row) => String(row.crmClientId || "") === String(open.clientId));
    if (byClient) return byClient;
  }
  return null;
}
