import API from "../api";

export type WhatsAppRegistrationStatus =
  | ""
  | "required"
  | "registered"
  | "failed"
  | "pending";

export type WhatsAppReadiness =
  | "disconnected"
  | "ready"
  | "registration_required"
  | "registration_failed"
  | "token_expired"
  | "error";

/** WABA billing/readiness health. Meta invoices this WABA; Bizuply does not. */
export type WhatsAppWabaBillingHealth = {
  kind: "whatsapp_waba";
  billingOwner: "whatsapp_waba";
  billingSeparationNote: string;
  connected: boolean;
  wabaId: string;
  wabaName?: string;
  currency?: string;
  status?: string;
  accountReviewStatus?: string | null;
  businessVerificationStatus?: string | null;
  /** Human label, e.g. "In progress — start verification" */
  businessVerificationLabel?: string | null;
  canSendMessage?: string | null;
  hasPrimaryFundingId?: boolean | null;
  /** Same semantics as Ad Account hasPaymentMethod — WABA biller only. */
  /** true | false | null when Graph cannot confirm WABA payment method */
  hasPaymentMethod?: boolean | null;
  primaryFundingId?: string | null;
  paymentMethodDisplay?: string | null;
  paymentStatus?:
    | "meta_direct"
    | "credit_line"
    | "needs_attention"
    | "unverifiable"
    | string;
  billingModel?: string;
  paymentStatusRaw?: string;
  creditLine?: unknown;
  /** Card brand/last4 not exposed on WABA the way Ad Account exposes display_string */
  paymentMethodDetailsUnavailable?: boolean;
  severity: "ok" | "warning" | "error";
  ok: boolean;
  actionRequired: boolean;
  issues: string[];
  billingIssues?: string[];
  operationalIssues?: string[];
  manageBillingUrl: string;
  /** WhatsApp Manager overview (ops); billing CTA uses manageBillingUrl / actionUrl */
  whatsappManagerUrl?: string;
  verificationUrl?: string;
  actionLabel?: string;
  actionUrl?: string;
};

export type WhatsAppCoexistenceStatus = {
  enabled?: boolean;
  isOnBizApp?: boolean;
  finishEvent?: string;
  contactsSyncStatus?: string;
  historySyncStatus?: string;
  historyShareErrorCode?: string;
  contactsSyncError?: string;
  historySyncError?: string;
  contactsGraphCode?: string | number;
  historyGraphCode?: string | number;
  contactsFbtraceId?: string;
  historyFbtraceId?: string;
  contactsErrorDetails?: string;
  historyErrorDetails?: string;
  contactsRequestId?: string;
  historyRequestId?: string;
  historyProgress?: number;
  historyPhase?: number | null;
  contactsImportedCount?: number;
  historyImportedCount?: number;
  syncDeadlineAt?: string | null;
  partnerRemovedAt?: string | null;
  importAvailable?: boolean;
  onboardingId?: string;
  confirmation?: "" | "awaiting" | "confirmed" | "stopped";
  confirmationAt?: string | null;
  syncStartedAt?: string | null;
};

export type WhatsAppCoexistenceAccountEvents = {
  disconnectedAt?: string | null;
  disconnectEvent?: string;
  disconnectReason?: string;
  disconnectInitiatedBy?: string;
  partnerAddedAt?: string | null;
};

export type WhatsAppCoexistenceApiLog = {
  id: string;
  operation: string;
  method?: string;
  path?: string;
  syncType?: string;
  requestedAt: string;
  respondedAt?: string | null;
  outcome: "in_flight" | "success" | "error" | "timeout";
  httpStatus?: number | null;
  requestId?: string;
  fbtraceId?: string;
  errorCode?: string;
  errorSubcode?: string;
  errorMessage?: string;
  errorDetails?: string;
};

export type WhatsAppCoexistenceProgress = {
  connected: boolean;
  coexistence: WhatsAppCoexistenceStatus;
  coexistenceAccountEvents: WhatsAppCoexistenceAccountEvents | null;
  apiLogs: WhatsAppCoexistenceApiLog[];
};

export type WhatsAppCoexistenceDecision =
  | { onboardingId: string; phoneApprovalSeen: true; shareChatsSelected: true }
  | { onboardingId: string; stop: true };

export type WhatsAppConnection = {
  connected: boolean;
  tokenSendable?: boolean;
  tokenExpiresAt?: string | null;
  readyToSend?: boolean;
  integrationId?: string;
  lastTemplatesSyncAt?: string | null;
  lastMetaSyncAt?: string | null;
  readiness?: WhatsAppReadiness;
  readinessLabel?: string;
  registrationStatus?: WhatsAppRegistrationStatus;
  phoneRegistered?: boolean;
  phonePlatformStatus?: string;
  codeVerificationStatus?: string;
  registrationLastError?: string;
  registrationErrorCode?: string;
  registrationActionRequired?: boolean;
  registrationVerified?: boolean;
  readinessChecks?: Array<{
    key: string;
    ok: boolean;
    blocking?: boolean;
    count?: number;
  }>;
  registeredAt?: string | null;
  status: "connected" | "disconnected" | "error";
  phoneNumberId: string;
  wabaId: string;
  wabaName?: string;
  displayPhoneNumber: string;
  verifiedName: string;
  nameStatus?: string;
  nameStatusDisplay?: string;
  displayNameStatusRaw?: string;
  displayNameStatus?: string;
  displayNameVisibility?:
    | "visible"
    | "profile_only"
    | "pending"
    | "rejected"
    | "unknown";
  qualityRating?: string;
  messagingLimitTier?: string;
  metaBusinessId?: string;
  metaBusinessName?: string;
  connectionSource?: string;
  senderType?: string;
  isPlatformManagedConnection?: boolean;
  canDisconnect?: boolean;
  canConnectOwnNumber?: boolean;
  managedModeEnabled?: boolean;
  managedReady?: boolean;
  managedDisplayPhoneMasked?: string;
  usingManagedWithoutPrivate?: boolean;
  webhookSubscribed?: boolean;
  hasAccessToken: boolean;
  usingEnvFallback: boolean;
  lastError: string;
  connectedAt: string | null;
  signupReady?: boolean;
  coexistence?: WhatsAppCoexistenceStatus;
  coexistenceAccountEvents?: WhatsAppCoexistenceAccountEvents | null;
  embeddedSignup?: WhatsAppEmbeddedSignupConfig;
  wabaBillingHealth?: WhatsAppWabaBillingHealth | null;
  whatsappManagerUrl?: string;
  accountReviewStatus?: string;
  currency?: string;
  wabaPlatformStatus?: string;
  businessVerificationStatus?: string;
  canSendMessage?: string;
  hasPrimaryFundingId?: boolean | null;
  alerts?: Array<{
    key: string;
    severity?: string;
    i18nKey?: string;
    raw?: Record<string, unknown>;
  }>;
  phonePlatformType?: string;
  billingModel?: string;
  paymentStatusRaw?: string;
  registration?: {
    attempted?: boolean;
    success?: boolean;
    alreadyRegistered?: boolean;
    statusBefore?: string;
    statusAfter?: string;
    metaResponse?: unknown;
    route?: string;
  };
};

export type WhatsAppVoiceVerificationSession = {
  sessionId: string;
  businessId: string;
  wabaId: string;
  phoneNumberId: string;
  metaBusinessId?: string;
  metaDisplayPhoneNumber: string;
  telnyxDid: string;
  source?: string;
  status:
    | "waiting_for_call"
    | "call_received"
    | "answered"
    | "capturing"
    | "otp_captured"
    | "ambiguous"
    | "failed"
    | "expired"
    | "consumed";
  expiresAt: string | null;
  otpCapturedAt: string | null;
  otpExpiresAt: string | null;
  otpAvailable: boolean;
  otpCode?: string;
  lastError: string;
  metaVerifyStatus?:
    | ""
    | "pending"
    | "submitted"
    | "verified"
    | "failed"
    | "skipped_missing_credentials";
  metaVerifyError?: string;
};

export async function startWhatsAppVoiceVerification(
  businessId: string,
  opts: {
    source?: "embedded_signup" | "manual";
    wabaId?: string;
    phoneNumberId?: string;
    metaBusinessId?: string;
    metaDisplayPhoneNumber?: string;
    telnyxDid?: string;
  } = {}
) {
  const { data } = await API.post("/whatsapp/voice-verification/start", {
    businessId,
    ...opts,
  });
  return data as {
    success: boolean;
    created: boolean;
    session: WhatsAppVoiceVerificationSession;
  };
}

export async function getWhatsAppVoiceVerificationStatus(businessId: string) {
  const { data } = await API.get("/whatsapp/voice-verification/status", {
    params: { businessId },
  });
  return data as {
    success: boolean;
    session: WhatsAppVoiceVerificationSession | null;
  };
}

export async function consumeWhatsAppVoiceOtp(
  businessId: string,
  sessionId: string
) {
  const { data } = await API.post("/whatsapp/voice-verification/consume", {
    businessId,
    sessionId,
  });
  return data as {
    success: boolean;
    session: WhatsAppVoiceVerificationSession;
  };
}

export async function requestWhatsAppVoiceVerificationCode(businessId: string) {
  const { data } = await API.post("/whatsapp/voice-verification/request-code", {
    businessId,
  });
  return data as {
    success: boolean;
    phoneNumberId?: string;
  };
}

export async function submitWhatsAppVoiceVerificationCode(
  businessId: string,
  sessionId?: string
) {
  const { data } = await API.post("/whatsapp/voice-verification/verify-code", {
    businessId,
    ...(sessionId ? { sessionId } : {}),
  });
  return data as {
    success: boolean;
    verified?: boolean;
    session?: WhatsAppVoiceVerificationSession;
  };
}

export type WhatsAppEmbeddedSignupConfig = {
  ready: boolean;
  appId: string;
  configId: string;
  graphVersion: string;
  encryptionReady?: boolean;
  permissions?: string[];
  coexistenceEnabled?: boolean;
  coexistence?: {
    enabled?: boolean;
    featureType?: string;
    finishEvent?: string;
    skipPhoneRegistration?: boolean;
    extrasVersion?: string;
    webhookFields?: string[];
    appId?: string;
    configId?: string;
    approvedAppId?: string;
    approvedConfigId?: string;
    expectedAssets?: { metaBusinessId: string; wabaId: string } | null;
  };
  genericConnectBlocked?: boolean;
  extras?: Record<string, unknown>;
  invistimoAccountShare?: {
    shareExecutionAllowed?: boolean;
    extras?: Record<string, unknown>;
    permissions?: string[];
  };
};

export type WhatsAppHeaderType =
  | "none"
  | "text"
  | "image"
  | "video"
  | "document"
  | "location";

export type WhatsAppTemplateButton = {
  type:
    | "url"
    | "phone_number"
    | "quick_reply"
    | "copy_code"
    | "voice_call"
    | "request_contact_info";
  text: string;
  url?: string;
  urlType?: "static" | "dynamic";
  exampleUrl?: string;
  phoneNumber?: string;
};

export type WhatsAppMetaStatus =
  | ""
  | "APPROVED"
  | "PENDING"
  | "REJECTED"
  | "DISABLED"
  | "PAUSED"
  | "IN_APPEAL"
  | "LOCAL";

export type WhatsAppMappingStatus =
  | "pending_meta"
  | "rejected"
  | "disabled"
  | "paused"
  | "not_approved"
  | "unmapped"
  | "partial"
  | "ready";

export type WhatsAppAutoMappingStatus = "applied" | "suggested" | "unknown" | "user";

export type WhatsAppAutoMappingReport = {
  variable: string;
  status: WhatsAppAutoMappingStatus;
  confidence?: number;
  labelHe?: string;
  source?: string;
  field?: string;
  format?: string;
  sourceLabelHe?: string;
  fieldLabelHe?: string;
  alternatives?: Array<{
    source: string;
    field: string;
    friendlyName?: string;
    sourceLabelHe?: string;
    fieldLabelHe?: string;
    score?: number;
  }>;
};

export type WhatsAppVariableMapping = {
  variable: string;
  component?: "body" | "header" | "button";
  exampleValue?: string;
  friendlyName?: string;
  source?: string;
  field?: string;
  format?: string;
  constantValue?: string;
  fallbackValue?: string;
  prefix?: string;
  suffix?: string;
  required?: boolean;
  mappingOrigin?: "" | "user" | "auto" | "auto_suggested";
  mappingConfidence?: number;
  mappingConfirmed?: boolean;
  contextSignature?: string;
};

export type WhatsAppMappingCatalogField = {
  id: string;
  label: string;
  valueType?: string;
};

export type WhatsAppMappingCatalogSource = {
  id: string;
  label: string;
  fields: WhatsAppMappingCatalogField[];
};

export type WhatsAppMappingCatalog = {
  sources: WhatsAppMappingCatalogSource[];
  formats: Record<string, Array<{ id: string; label: string }>>;
};

export type WhatsAppTemplate = {
  _id: string;
  name: string;
  key: string;
  category:
    | "appointment_reminder"
    | "promotion"
    | "follow_up"
    | "welcome"
    | "custom";
  language: string;
  variableType?: "number" | "name";
  headerType?: WhatsAppHeaderType;
  headerText?: string;
  headerMediaUrl?: string;
  headerMediaHandle?: string;
  headerMediaFileName?: string;
  headerMediaMime?: string;
  headerMediaBytes?: number;
  lastSyncError?: string;
  lastMetaEditAt?: string | null;
  editPolicy?: {
    canEditName?: boolean;
    canEditLanguage?: boolean;
    canEditCategory?: boolean;
    canEditContent?: boolean;
    canSubmitToMeta?: boolean;
    canSaveLocalDraft?: boolean;
    canDuplicate?: boolean;
    lockCode?: string;
    lockMessage?: string;
  };
  body: string;
  footer?: string;
  variables: string[];
  variableBindings?: string[];
  variableMappings?: WhatsAppVariableMapping[];
  exampleValues?: Record<string, string>;
  buttons?: WhatsAppTemplateButton[];
  metaTemplateName?: string;
  metaTemplateId?: string;
  metaStatus?: WhatsAppMetaStatus;
  metaStatusRaw?: string;
  metaQualityScore?: string;
  metaStatusLabelHe?: string;
  metaCategory?: string;
  rejectionReason?: string;
  source?: "local" | "meta";
  lastSyncedAt?: string | null;
  status: "draft" | "active" | "archived";
  isSystem?: boolean;
  mappingStatus?: WhatsAppMappingStatus;
  mappingReady?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type WhatsAppHealthMetric = {
  key: string;
  label: string;
  value: unknown;
  source: string;
};

export type WhatsAppMessagingLimits = {
  raw: string;
  currentKey: string;
  currentLabel: string;
  description: string;
  numeric: number | null;
  steps: Array<{ key: string; label: string }>;
  updatedAt?: string | null;
  source: string;
  available?: boolean;
};

export type WhatsAppAccountHealth = {
  success?: boolean;
  connection: WhatsAppConnection;
  metrics: WhatsAppHealthMetric[];
  messagingLimits?: WhatsAppMessagingLimits | null;
  chart7d: Array<{
    date: string;
    sent: number;
    delivered: number;
    read: number;
    failed: number;
  }>;
  comparison: {
    current: Record<string, unknown>;
    previous: Record<string, unknown>;
  };
  history?: Array<Record<string, unknown>>;
};

export type WhatsAppListMember = {
  _id?: string;
  crmClientId?: string | null;
  name: string;
  phone: string;
  optedIn?: boolean;
};

export type WhatsAppMailingList = {
  _id: string;
  name: string;
  description?: string;
  purpose?: "promotions" | "reminders" | "updates" | "general";
  members?: WhatsAppListMember[];
  memberCount?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type WhatsAppRecipient = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  tags?: string[];
  whatsappPhone?: string;
};

export type WhatsAppCampaign = {
  _id: string;
  name: string;
  templateName?: string;
  bodySnapshot?: string;
  audienceType: string;
  status: string;
  stats?: {
    total: number;
    sent: number;
    failed: number;
    skipped: number;
  };
  recipients?: Array<{
    _id?: string;
    name: string;
    phone: string;
    status: string;
    error?: string;
    sentAt?: string;
    providerMessageId?: string;
  }>;
  createdAt?: string;
  completedAt?: string;
  scheduledAt?: string | null;
};

export type WhatsAppAutomationTrigger =
  | "appointment_reminder_1_day"
  | "appointment_reminder_hours"
  | "appointment_thanks"
  | "appointment_review_request"
  | "new_lead_welcome"
  | "lead_no_response"
  | "lead_followup_2"
  | "new_client_welcome"
  | "inactive_client";

export type WhatsAppAutomation = {
  _id: string;
  name: string;
  trigger: WhatsAppAutomationTrigger;
  hoursBefore?: number;
  delayMinutes?: number;
  delayHours?: number;
  delayDays?: number;
  templateId:
    | string
    | {
        _id: string;
        name: string;
        key?: string;
        category?: string;
        body?: string;
      };
  enabled: boolean;
  lastRunAt?: string | null;
  stats?: { sent: number; failed: number };
};

export type WhatsAppMessageLog = {
  _id: string;
  recipientName?: string;
  recipientPhone: string;
  conversationPhone?: string;
  body?: string;
  caption?: string;
  messageType?: string;
  filename?: string;
  mimeType?: string;
  mediaUrl?: string;
  templateName?: string;
  templateLanguage?: string;
  interactiveButtons?: Array<{
    type?: string;
    text?: string;
    url?: string;
    phoneNumber?: string;
    id?: string;
  }>;
  direction?: "outbound" | "inbound";
  status: string;
  source?: string;
  sourceLabel?: string;
  externalId?: string;
  publicMessageId?: string;
  apiKeyId?: string | null;
  apiKeyName?: string;
  apiKeyPrefix?: string;
  error?: string;
  providerMessageId?: string;
  leadId?: string | null;
  crmClientId?: string | null;
  sentAt?: string | null;
  deliveredAt?: string | null;
  readAt?: string | null;
  failedAt?: string | null;
  createdAt?: string;
};

export type InboxSalesAutomation = {
  state?: string;
  paused?: boolean;
  active?: boolean;
  executionId?: string;
};

export type WhatsAppConversation = {
  phone: string;
  recipientName?: string;
  lastMessageAt?: string;
  lastBody?: string;
  lastDirection?: string;
  lastStatus?: string;
  leadId?: string | null;
  crmClientId?: string | null;
  unreadCount?: number;
  metaUnreadCount?: number;
  agentUnreadCount?: number;
  agentReadAt?: string | null;
  lastInboundAt?: string | null;
  sessionOpen?: boolean;
  sessionClosesAt?: string | null;
  assignedToUserId?: string | null;
  assignedToName?: string;
  tags?: string[];
  note?: string;
  salesAutomation?: InboxSalesAutomation;
};

export type WhatsAppQuickReply = {
  _id: string;
  title: string;
  body: string;
};

export type WhatsAppOverview = {
  connection: WhatsAppConnection;
  stats: {
    templates: number;
    lists: number;
    campaigns: number;
    automations: number;
    activeAutomations: number;
    sentLast7Days: number;
  };
  recentLogs: WhatsAppMessageLog[];
};

function withBusiness(
  businessId?: string,
  extraParams?: Record<string, string | number | boolean | undefined>
) {
  if (!businessId && !extraParams) return undefined;
  return {
    params: {
      ...(businessId ? { businessId } : {}),
      ...(extraParams || {}),
    },
  };
}

export async function getWhatsAppOverview(businessId: string) {
  const { data } = await API.get(
    "/whatsapp/overview",
    withBusiness(businessId)
  );
  return data as { success: boolean } & WhatsAppOverview;
}

export async function getWhatsAppStatus(
  businessId: string,
  opts?: { enrichPayment?: boolean; cached?: boolean }
) {
  const extra: Record<string, string | number> = {};
  if (opts?.enrichPayment) extra.enrichPayment = 1;
  if (opts?.cached) extra.cached = 1;
  const { data } = await API.get(
    "/whatsapp/status",
    withBusiness(businessId, Object.keys(extra).length ? extra : undefined)
  );
  return data as { success: boolean } & WhatsAppConnection;
}

export type WhatsAppSenderMode = "bizuply_managed" | "business_connected";

/** Lightweight integration status (no tokens, no live Meta billing calls). */
export async function getWhatsAppIntegrationStatus(
  businessId: string,
  opts?: { senderMode?: WhatsAppSenderMode }
) {
  const senderMode = opts?.senderMode || "bizuply_managed";
  const { data } = await API.get(
    "/whatsapp/integration/status",
    withBusiness(businessId, { senderMode })
  );
  return data as {
    success: boolean;
    senderMode?: WhatsAppSenderMode;
    connected: boolean;
    readyToSend?: boolean;
    status?: string;
    integrationId?: string;
    phoneNumberId?: string;
    wabaId?: string;
    displayPhoneNumber?: string;
    displayPhoneMasked?: string;
    lastTemplatesSyncAt?: string | null;
    hasAccessToken?: boolean;
    needsReconnect?: boolean;
    managedModeEnabled?: boolean;
    managedSenderAvailable?: boolean;
    customerUnavailableMessage?: string | null;
    managedStatus?: {
      configured?: boolean;
      ready?: boolean;
      reason?: string;
      displayPhoneMasked?: string;
      lastTemplatesSyncAt?: string | null;
      managedModeEnabled?: boolean;
      customerUnavailableMessage?: string | null;
    };
  };
}

export type ApprovedWhatsAppTemplate = WhatsAppTemplate & {
  id?: string;
  displayName?: string;
  friendlyName?: string;
  languageLabelHe?: string;
  categoryLabelHe?: string;
  statusLabelHe?: string;
  variableCount?: number;
  displaySecondary?: string;
  isTestTemplate?: boolean;
  testLabelHe?: string;
  wabaId?: string;
  catalogSource?: "managed" | "tenant" | string;
  automationSendable?: boolean;
  components?: unknown[];
};

export type AutomationAvailableSender = {
  senderMode: WhatsAppSenderMode;
  authorized: boolean;
  readyToSend: boolean;
  needsReconnect: boolean;
  showConnect: boolean;
  connectionId?: string;
  displayPhoneMasked?: string;
  code?: string;
  message?: string;
};

/** Approved Meta templates. Pass senderMode to resolve Managed vs private catalog. */
export async function listApprovedWhatsAppTemplates(
  businessId: string,
  opts?: {
    senderMode?: WhatsAppSenderMode | "auto";
    usableForAutomation?: boolean;
    managedConnectionId?: string;
  }
) {
  const usableForAutomation = Boolean(opts?.usableForAutomation);
  const senderMode =
    opts?.senderMode === "auto" ? "" : opts?.senderMode || "bizuply_managed";
  const { data } = await API.get("/whatsapp/templates/approved", {
    params: {
      businessId,
      ...(senderMode ? { senderMode } : {}),
      ...(opts?.managedConnectionId
        ? { managedConnectionId: opts.managedConnectionId }
        : {}),
      ...(usableForAutomation ? { usableForAutomation: true } : {}),
    },
  });
  return data as {
    success: boolean;
    senderMode?: WhatsAppSenderMode;
    preferredSenderMode?: WhatsAppSenderMode;
    usableForAutomation?: boolean;
    connected: boolean;
    readyToSend?: boolean;
    needsReconnect?: boolean;
    authorized?: boolean;
    showConnect?: boolean;
    connectionId?: string;
    availableSenders?: AutomationAvailableSender[];
    tenantConnected?: boolean;
    managedAllowed?: boolean;
    integrationId?: string;
    phoneNumberId?: string;
    wabaId?: string;
    displayPhoneNumber?: string;
    displayPhoneMasked?: string;
    lastTemplatesSyncAt?: string | null;
    templates: ApprovedWhatsAppTemplate[];
    duplicatePrecedence?: string;
    code?: string;
    message?: string;
    customerUnavailableMessage?: string;
    managedStatus?: {
      configured?: boolean;
      ready?: boolean;
      reason?: string;
      displayPhoneMasked?: string;
    };
  };
}

/** Refresh Automations picker templates for the active sender (Managed store or private Meta sync). */
export async function syncWhatsAppTemplatesForAutomation(
  businessId: string,
  opts?: { senderMode?: WhatsAppSenderMode; managedConnectionId?: string }
) {
  const senderMode = opts?.senderMode || "bizuply_managed";
  const { data } = await API.post("/whatsapp/templates/sync-for-automation", {
    businessId,
    senderMode,
    ...(opts?.managedConnectionId
      ? { managedConnectionId: opts.managedConnectionId }
      : {}),
  });
  return data as {
    success: boolean;
    usableForAutomation?: boolean;
    senderMode?: WhatsAppSenderMode;
    connected: boolean;
    readyToSend?: boolean;
    needsReconnect?: boolean;
    authorized?: boolean;
    showConnect?: boolean;
    displayPhoneNumber?: string;
    displayPhoneMasked?: string;
    message?: string;
    tenantConnected?: boolean;
    managedAllowed?: boolean;
    templates: ApprovedWhatsAppTemplate[];
    lastTemplatesSyncAt?: string | null;
    duplicatePrecedence?: string;
    sync?: {
      managed?: {
        synced?: number | null;
        totalFromMeta?: number | null;
        skipped?: boolean;
        refreshedFromStore?: boolean;
        reason?: string;
      };
      tenant?: {
        synced?: number | null;
        totalFromMeta?: number | null;
        skipped?: boolean;
        reason?: string;
      };
      managedSynced?: number | null;
      managedTotalFromMeta?: number | null;
      tenantSynced?: number | null;
      tenantTotalFromMeta?: number | null;
      errors?: Array<{ source?: string; code?: string; message?: string }>;
    };
    code?: string;
    customerUnavailableMessage?: string;
    managedStatus?: {
      configured?: boolean;
      ready?: boolean;
      reason?: string;
      displayPhoneMasked?: string;
    };
  };
}

export async function getWhatsAppEmbeddedSignupConfig(businessId: string) {
  const { data } = await API.get(
    "/whatsapp/embedded-signup/config",
    withBusiness(businessId)
  );
  return data as { success: boolean } & WhatsAppEmbeddedSignupConfig;
}

export async function completeWhatsAppEmbeddedSignup(
  businessId: string,
  payload: {
    code: string;
    phoneNumberId: string;
    wabaId: string;
    metaBusinessId?: string;
    metaEventType?: string;
    connectionPath?: "cloud_api" | "coexistence";
    isOnBizApp?: boolean;
    session?: Record<string, unknown>;
    pin?: string;
    confirmInvistimoAccountShare?: string;
    embeddedSignupConfigId?: string;
  }
) {
  const { data } = await API.post(
    "/whatsapp/embedded-signup/complete",
    { businessId, ...payload },
    payload.connectionPath === "coexistence" ? { timeout: 90000 } : undefined
  );
  return data as {
    success: boolean;
    staged?: boolean;
    liveUnchanged?: boolean;
    tokenReplaced?: boolean;
    pending?: WhatsAppPendingConnection | null;
    message?: string;
  } & WhatsAppConnection;
}

export async function requestWhatsAppCoexistenceImport(
  businessId: string,
  decision: WhatsAppCoexistenceDecision
) {
  // Two sequential Meta calls of up to 30 seconds each.
  const { data } = await API.post(
    "/whatsapp/coexistence/import",
    { businessId, ...decision },
    { timeout: 90000 }
  );
  return data as { success: boolean } & WhatsAppConnection;
}

export async function getWhatsAppCoexistenceProgress(businessId: string) {
  const { data } = await API.get(
    "/whatsapp/coexistence/progress",
    withBusiness(businessId)
  );
  return data as { success: boolean } & WhatsAppCoexistenceProgress;
}

export type WhatsAppPendingChecklist = {
  embeddedSignupCompleted?: boolean;
  tokenValid?: boolean;
  phoneWabaVerified?: boolean;
  registration?: {
    status?: string;
    registered?: boolean;
    required?: boolean;
    failed?: boolean;
  };
  webhook?: { subscribed?: boolean; failed?: boolean };
  templates?: { synced?: boolean; warning?: boolean; count?: number };
  validationReady?: boolean;
  validationFailed?: boolean;
  activationPerformed?: boolean;
};

export type WhatsAppPendingConnection = {
  id?: string;
  status?: string;
  phoneNumberId?: string;
  wabaId?: string;
  metaBusinessId?: string;
  displayPhoneNumber?: string;
  verifiedName?: string;
  wabaName?: string;
  webhookSubscribed?: boolean;
  phoneRegistered?: boolean;
  registrationStatus?: string;
  registrationRequired?: boolean;
  registrationPinRequired?: boolean;
  registrationPinLocked?: boolean;
  embeddedSignupEvent?: string;
  validation?: Record<string, unknown>;
  checklist?: WhatsAppPendingChecklist;
  templateSync?: {
    success?: boolean;
    templateCount?: number;
    templates?: Array<{ name?: string; language?: string; status?: string }>;
    error?: string;
  };
  lastError?: string;
};

export type WhatsAppStagingStatus = {
  success: boolean;
  live: {
    displayPhoneNumber?: string;
    phoneNumberId?: string;
    wabaId?: string;
    verifiedName?: string;
    wabaName?: string;
    status?: string;
  } | null;
  pending: WhatsAppPendingConnection | null;
  latestSnapshot?: {
    id?: string;
    displayPhoneNumber?: string;
    phoneNumberId?: string;
    createdAt?: string;
  } | null;
  templateImpact?: {
    atRiskAutomationCount?: number;
    automationImpact?: Array<{
      workflowName?: string;
      liveTemplateName?: string;
      wouldFailAfterCutover?: boolean;
    }>;
    hasBlockingIssues?: boolean;
  } | null;
  liveRemainsActiveUntilActivation?: boolean;
  activationPerformed?: boolean;
  operatorInventoryChecklist?: Array<{
    key: string;
    label: string;
    secret?: boolean;
  }>;
  invistimoDialogCutover?: {
    productionCutoverAllowed?: boolean;
    hostingMutationsLocked?: boolean;
    dialogMustStayConnected?: boolean;
    target?: { display?: string; digits?: string };
    live?: { targetNumberAttached?: boolean; wabaId?: string; phoneNumberId?: string };
  } | null;
};

export type InvistimoWhatsAppMetaInventory = {
  channelId?: string;
  wabaId?: string;
  phoneNumberId?: string;
  metaPortfolioId?: string;
  displayName?: string;
  phoneStatus?: string;
  qualityRating?: string;
  twoStepEnabled?: boolean | null;
  pinKnown?: boolean | null;
  templatesNote?: string;
  webhookUrl?: string;
  hostingType?: string;
  channelApiStatus?: string;
  billingStatus?: string;
  openRequests?: string;
  notes?: string;
  updatedAt?: string | null;
};

export type InvistimoWhatsAppMigrationStatus = {
  success: boolean;
  readOnly?: boolean;
  productionCutoverPerformed?: boolean;
  hostingMutationsLocked?: boolean;
  dialogMustStayConnected?: boolean;
  wabaId?: string;
  phoneNumberId?: string;
  inventory?: InvistimoWhatsAppMetaInventory;
  dryRun?: {
    liveSend?: boolean;
    dialogUntouched?: boolean;
    numberCollision?: {
      testNumberAttached?: boolean;
      dialogNumberAttached?: boolean;
      distinct?: boolean;
      liveDisplayPhone?: string;
      dialogDisplayPhone?: string;
    };
  };
  live?: WhatsAppStagingStatus["live"];
};

export type InvistimoPendingTemplatePreview = {
  name: string;
  language: string;
  category: string;
  status: string;
  preview: {
    header: string;
    body: string;
    footer: string;
    buttons: string[];
  };
};

export type InvistimoPendingTemplatePreviewReport = {
  success: boolean;
  readOnly: true;
  persisted: false;
  sendEnabled: false;
  editEnabled: false;
  activateEnabled: false;
  source: "pending_messaging_account";
  messagingAccountId: string;
  liveWabaId: string;
  phoneNumberId: string;
  accountName: string;
  approvedCount: number;
  templates: InvistimoPendingTemplatePreview[];
};

export type InvistimoCutoverReadinessCheck = {
  id: string;
  pass: boolean;
  detail: string;
  windowOnly?: boolean;
};

export type InvistimoCutoverReadiness = {
  success: boolean;
  messagingAccountId: string;
  liveWabaId: string;
  phoneNumberId: string;
  executeEnabled: false;
  sendEnabled: false;
  registerEnabled: false;
  webhookEnabled?: boolean;
  queuesPaused?: boolean;
  activatesOnBoot?: boolean;
  readyForWindow: boolean;
  readyToCutover: false;
  checks: InvistimoCutoverReadinessCheck[];
  windowOnly: Array<{ id: string; where: string; requiredInWindow: boolean }>;
};

export async function getInvistimoCutoverReadiness(businessId: string) {
  const { data } = await API.get("/whatsapp/invistimo-cutover-readiness", {
    params: { businessId },
  });
  return data as InvistimoCutoverReadiness;
}

export async function listInvistimoPendingTemplates(businessId: string) {
  const { data } = await API.get("/whatsapp/invistimo-pending-templates", {
    params: { businessId },
  });
  return data as InvistimoPendingTemplatePreviewReport;
}

export async function getInvistimoWhatsAppMigration(businessId: string) {
  const { data } = await API.get("/whatsapp/invistimo-migration", {
    params: { businessId },
  });
  return data as InvistimoWhatsAppMigrationStatus;
}

export async function saveInvistimoWhatsAppInventory(
  businessId: string,
  inventory: InvistimoWhatsAppMetaInventory
) {
  const { data } = await API.put("/whatsapp/invistimo-migration/inventory", {
    businessId,
    ...inventory,
  });
  return data as { success: boolean; inventory: InvistimoWhatsAppMetaInventory };
}

export async function runInvistimoWhatsAppDryRun(
  businessId: string,
  payload: { template?: string } = {}
) {
  const { data } = await API.post("/whatsapp/invistimo-migration/dry-run", {
    businessId,
    ...payload,
  });
  return data;
}

export async function runInvistimoTemplateMigrationDryRun(businessId: string) {
  const { data } = await API.post(
    "/whatsapp/invistimo-migration/templates/migrate-dry-run",
    { businessId }
  );
  return data as {
    success: boolean;
    mappedCount?: number;
    eligibleCount?: number;
    ineligibleCount?: number;
    allThirtyTwoMapped?: boolean;
    metaWritePerformed?: boolean;
    eligible?: Array<{ name: string; eligible: boolean }>;
    ineligible?: Array<{ name: string; reasons?: string[] }>;
  };
}

export async function getInvistimoShareReadiness(businessId: string) {
  const { data } = await API.get("/whatsapp/invistimo-migration/readiness", {
    params: { businessId },
  });
  return data as {
    success: boolean;
    productionCutoverAllowed?: boolean;
    checks?: Array<{ id: string; verdict: string; detail: string }>;
    summary?: { PASS?: string[]; BLOCKED?: string[]; NOT_VERIFIED?: string[] };
  };
}

export async function getWhatsAppStagingStatus(businessId: string) {
  const { data } = await API.get("/whatsapp/connection/staging", {
    params: { businessId },
  });
  return data as WhatsAppStagingStatus;
}

export async function validateWhatsAppStaging(businessId: string) {
  const { data } = await API.post("/whatsapp/connection/staging/validate", {
    businessId,
  });
  return data as {
    success: boolean;
    liveUnchanged?: boolean;
    pending?: WhatsAppPendingConnection;
    readyToActivate?: boolean;
  };
}

export async function registerPendingWhatsAppPhone(
  businessId: string,
  pin: string
) {
  const { data } = await API.post("/whatsapp/connection/staging/register", {
    businessId,
    pin,
  });
  return data as {
    success: boolean;
    registered?: boolean;
    liveUnchanged?: boolean;
    activated?: boolean;
    pending?: WhatsAppPendingConnection;
  };
}

export async function retryPendingWhatsAppWebhook(businessId: string) {
  const { data } = await API.post("/whatsapp/connection/staging/retry-webhook", {
    businessId,
  });
  return data as {
    success: boolean;
    webhookSubscribed?: boolean;
    liveUnchanged?: boolean;
    pending?: WhatsAppPendingConnection;
  };
}

export async function activateWhatsAppStaging(
  businessId: string,
  payload: {
    confirmLivePhone: string;
    confirmPendingPhone: string;
    confirmPhoneChange?: boolean;
    confirmSamePhone?: boolean;
    confirmTemplateImpact?: boolean;
  }
) {
  const { data } = await API.post("/whatsapp/connection/staging/activate", {
    businessId,
    confirmActivation: "ACTIVATE_PENDING_WHATSAPP",
    ...payload,
  });
  return data as { success: boolean; activated?: boolean };
}

export async function discardWhatsAppStaging(businessId: string) {
  const { data } = await API.delete("/whatsapp/connection/staging", {
    params: { businessId },
  });
  return data as { success: boolean; discarded?: boolean };
}

export async function registerWhatsAppPhone(
  businessId: string,
  pin: string
) {
  const { data } = await API.post("/whatsapp/connection/register", {
    businessId,
    pin,
  });
  return data as { success: boolean } & WhatsAppConnection;
}

export async function disconnectWhatsApp(businessId: string) {
  const { data } = await API.delete("/whatsapp/connection", {
    params: { businessId },
  });
  return data as { success: boolean } & WhatsAppConnection;
}

export async function listWhatsAppTemplates(
  businessId: string,
  options?: {
    approvedOnly?: boolean;
    includeArchived?: boolean;
    readyOnly?: boolean;
  }
) {
  const { data } = await API.get("/whatsapp/templates", {
    params: {
      businessId,
      ...(options?.approvedOnly ? { approvedOnly: "1" } : {}),
      ...(options?.includeArchived ? { includeArchived: "1" } : {}),
      ...(options?.readyOnly ? { readyOnly: "1" } : {}),
    },
  });
  return (data?.templates || []) as WhatsAppTemplate[];
}

export async function getWhatsAppTemplateVariableMappings(
  businessId: string,
  templateId: string
) {
  const { data } = await API.get(
    `/whatsapp/templates/${templateId}/variable-mappings`,
    withBusiness(businessId)
  );
  return data as {
    success: boolean;
    template: WhatsAppTemplate;
    mappings: WhatsAppVariableMapping[];
    catalog: WhatsAppMappingCatalog;
    variables: string[];
    mappingStatus: WhatsAppMappingStatus;
    autoMapping?: WhatsAppAutoMappingReport[];
  };
}

export async function saveWhatsAppTemplateVariableMappings(
  businessId: string,
  templateId: string,
  mappings: WhatsAppVariableMapping[]
) {
  const { data } = await API.put(
    `/whatsapp/templates/${templateId}/variable-mappings`,
    { businessId, mappings }
  );
  return data as {
    success: boolean;
    template: WhatsAppTemplate;
    mappings: WhatsAppVariableMapping[];
    catalog: WhatsAppMappingCatalog;
    variables: string[];
    mappingStatus: WhatsAppMappingStatus;
    autoMapping?: WhatsAppAutoMappingReport[];
  };
}

export type WhatsAppMappingAppointment = {
  id: string;
  date: string;
  time: string;
  serviceName?: string;
  clientName?: string;
  clientPhone?: string;
  status?: string;
  label: string;
};

export async function previewWhatsAppTemplateMappings(
  businessId: string,
  templateId: string,
  payload: {
    crmClientId?: string | null;
    leadId?: string | null;
    appointmentId?: string | null;
    phone?: string;
    name?: string;
    manualValues?: Record<string, string>;
    mappings?: WhatsAppVariableMapping[];
  }
) {
  const { data } = await API.post(
    `/whatsapp/templates/${templateId}/mapping-preview`,
    { businessId, ...payload }
  );
  return data as {
    success: boolean;
    resolved: Record<string, string>;
    missing: string[];
    previewBody: string;
    previewHeader: string;
    mappingStatus: WhatsAppMappingStatus;
    appointmentRequired?: boolean;
    selectAppointmentMessage?: string;
    timeZone?: string;
    appointmentId?: string | null;
    appointment?: { id: string; date: string; time: string } | null;
  };
}

export type WhatsAppSendPreviewState =
  | "not_needed"
  | "ready"
  | "select"
  | "none";

export async function previewWhatsAppComposeTemplate(
  businessId: string,
  templateId: string,
  payload: {
    crmClientId?: string | null;
    appointmentId?: string | null;
    phone?: string;
    name?: string;
    manualValues?: Record<string, string>;
  }
) {
  const { data } = await API.post(
    `/whatsapp/templates/${templateId}/send-preview`,
    { businessId, ...payload }
  );
  return data as {
    success: boolean;
    resolved: Record<string, string>;
    missing: string[];
    previewBody: string;
    previewHeader: string;
    mappingStatus: WhatsAppMappingStatus;
    appointmentId?: string | null;
    appointments: WhatsAppMappingAppointment[];
    appointmentState: WhatsAppSendPreviewState;
    selectAppointmentMessage?: string;
    timeZone?: string;
  };
}

export async function listWhatsAppMappingAppointments(
  businessId: string,
  opts?: { crmClientId?: string | null; phone?: string; limit?: number }
) {
  const { data } = await API.get("/whatsapp/mapping-appointments", {
    params: {
      businessId,
      crmClientId: opts?.crmClientId || undefined,
      phone: opts?.phone || undefined,
      limit: opts?.limit,
    },
  });
  return (data?.appointments || []) as WhatsAppMappingAppointment[];
}

export async function getWhatsAppAccountHealth(businessId: string) {
  const { data } = await API.get(
    "/whatsapp/account-health",
    withBusiness(businessId)
  );
  return data as WhatsAppAccountHealth;
}

export async function syncWhatsAppAccountHealth(businessId: string) {
  const { data } = await API.post("/whatsapp/account-health/sync", {
    businessId,
  });
  return data as WhatsAppAccountHealth & {
    templateSync?: { synced: number; totalFromMeta: number };
    profileSync?: { ok?: boolean; error?: string; code?: string };
  };
}

export type WhatsAppBusinessProfile = {
  displayName: string;
  nameStatus: string;
  nameStatusDisplay?: string;
  displayNameStatusRaw?: string;
  displayNameStatus?: string;
  phoneNumber: string;
  phoneNumberId: string;
  wabaId: string;
  about: string;
  address: string;
  description: string;
  email: string;
  profilePictureUrl: string;
  profilePicturePendingMetaSync?: boolean;
  websites: string[];
  vertical: string;
  syncedAt: string | null;
  lastMetaSyncAt?: string | null;
  source?: string;
  fieldErrors?: Record<string, string>;
  syncError?: string;
  editableFields: string[];
  readOnlyFields: string[];
};

export async function getWhatsAppBusinessProfile(
  businessId: string,
  opts?: { cached?: boolean }
) {
  const extra = opts?.cached ? { cached: 1 } : undefined;
  const { data } = await API.get(
    "/whatsapp/profile",
    withBusiness(businessId, extra)
  );
  return data as {
    success?: boolean;
    connection: WhatsAppConnection;
    profile: WhatsAppBusinessProfile;
    fieldErrors?: Record<string, string>;
    syncError?: string;
  };
}

/** Internal/admin re-fetch. Customer profile UI should Save, not call this. */
export async function syncWhatsAppBusinessProfile(businessId: string) {
  const { data } = await API.post("/whatsapp/profile/sync", { businessId });
  return data as {
    success?: boolean;
    ok?: boolean;
    connection?: WhatsAppConnection;
    profile: WhatsAppBusinessProfile;
    fieldErrors?: Record<string, string>;
    syncError?: string;
  };
}

export async function updateWhatsAppBusinessProfile(
  businessId: string,
  payload: Partial<{
    about: string;
    address: string;
    description: string;
    email: string;
    vertical: string;
    websites: string[];
  }>
) {
  const { data } = await API.put("/whatsapp/profile", {
    businessId,
    ...payload,
  });
  return data as {
    success?: boolean;
    ok?: boolean;
    connection?: WhatsAppConnection;
    profile: WhatsAppBusinessProfile;
    pictureSync?: {
      ok?: boolean;
      skipped?: boolean;
      pendingMeta?: boolean;
      error?: string;
      code?: string;
    };
    fieldErrors?: Record<string, string>;
    fieldErrorDetails?: Record<string, unknown>;
    syncError?: string;
  };
}

export async function uploadWhatsAppBusinessProfilePicture(
  businessId: string,
  file: File
) {
  const form = new FormData();
  form.append("businessId", businessId);
  form.append("file", file);
  const { data } = await API.post("/whatsapp/profile/picture", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data as {
    success?: boolean;
    ok?: boolean;
    connection?: WhatsAppConnection;
    profile: WhatsAppBusinessProfile;
    pictureSync?: {
      ok?: boolean;
      skipped?: boolean;
      pendingMeta?: boolean;
      error?: string;
      code?: string;
    };
  };
}

export type WhatsAppHubActivityEvent = {
  id: string;
  type: string;
  at: string;
  title: string;
  detail?: string;
  meta?: Record<string, unknown>;
};

export async function getWhatsAppHubActivity(
  businessId: string,
  opts?: { limit?: number }
) {
  const { data } = await API.get(
    "/whatsapp/activity",
    withBusiness(businessId, { limit: opts?.limit })
  );
  return data as { success?: boolean; events: WhatsAppHubActivityEvent[] };
}

export async function syncWhatsAppTemplates(businessId: string) {
  const { data } = await API.post("/whatsapp/templates/sync", { businessId });
  return data as {
    success: boolean;
    synced: number;
    totalFromMeta: number;
    lastTemplatesSyncAt?: string | null;
    templates: WhatsAppTemplate[];
    rawStatuses?: Array<{
      name: string;
      language: string;
      id: string;
      status: string;
      qualityScore?: string;
      labelHe?: string;
    }>;
    messagingLimit?: string;
  };
}

export async function createWhatsAppTemplate(
  businessId: string,
  payload: Partial<WhatsAppTemplate>
) {
  const { data } = await API.post("/whatsapp/templates", {
    businessId,
    ...payload,
  });
  return data?.template as WhatsAppTemplate;
}

export type WhatsAppTemplateSubmitPayload = {
  name: string;
  metaTemplateName?: string;
  language: string;
  metaCategory: "MARKETING" | "UTILITY" | "AUTHENTICATION";
  category?: WhatsAppTemplate["category"];
  variableType?: "number" | "name";
  headerType?: WhatsAppHeaderType;
  headerText?: string;
  headerMediaUrl?: string;
  headerMediaHandle?: string;
  headerMediaFileName?: string;
  headerMediaMime?: string;
  headerMediaBytes?: number;
  body: string;
  footer?: string;
  exampleValues?: Record<string, string>;
  buttons?: WhatsAppTemplateButton[];
  templateId?: string;
};

export async function uploadWhatsAppTemplateMedia(
  businessId: string,
  headerType: "image" | "video" | "document",
  file: File
) {
  const form = new FormData();
  form.append("businessId", businessId);
  form.append("headerType", headerType);
  form.append("file", file);
  const { data } = await API.post("/whatsapp/templates/media", form);
  return data as {
    success: boolean;
    headerType: "image" | "video" | "document";
    headerMediaHandle: string;
    headerMediaUrl: string;
    headerMediaFileName: string;
    headerMediaMime: string;
    headerMediaBytes: number;
  };
}

export async function duplicateWhatsAppTemplate(businessId: string, id: string) {
  const { data } = await API.post(`/whatsapp/templates/${id}/duplicate`, {
    businessId,
  });
  return data?.template as WhatsAppTemplate;
}

export async function refreshWhatsAppTemplate(businessId: string, id: string) {
  const { data } = await API.post(`/whatsapp/templates/${id}/refresh`, {
    businessId,
  });
  return data as {
    success: boolean;
    refreshed: boolean;
    skipped?: boolean;
    reason?: string;
    retryAfterMs?: number;
    template: WhatsAppTemplate;
  };
}

export async function saveWhatsAppTemplateDraft(
  businessId: string,
  payload: WhatsAppTemplateSubmitPayload
) {
  const { data } = await API.post("/whatsapp/templates/draft", {
    businessId,
    ...payload,
  });
  return data?.template as WhatsAppTemplate;
}

export async function submitWhatsAppTemplateToMeta(
  businessId: string,
  payload: WhatsAppTemplateSubmitPayload
) {
  const { data } = await API.post("/whatsapp/templates/submit", {
    businessId,
    ...payload,
  });
  return data as {
    success: boolean;
    demoSafe?: boolean;
    template: WhatsAppTemplate;
    meta: { id: string; status: string; category: string };
  };
}

export async function updateWhatsAppTemplate(
  businessId: string,
  id: string,
  payload: Partial<WhatsAppTemplate>
) {
  const { data } = await API.put(`/whatsapp/templates/${id}`, {
    businessId,
    ...payload,
  });
  return data?.template as WhatsAppTemplate;
}

export async function deleteWhatsAppTemplate(businessId: string, id: string) {
  const { data } = await API.delete(`/whatsapp/templates/${id}`, {
    params: { businessId },
  });
  return data;
}

export async function listWhatsAppRecipients(businessId: string, q = "") {
  const { data } = await API.get("/whatsapp/recipients", {
    params: { businessId, q },
  });
  return (data?.recipients || []) as WhatsAppRecipient[];
}

export async function listWhatsAppLists(businessId: string) {
  const { data } = await API.get("/whatsapp/lists", withBusiness(businessId));
  return (data?.lists || []) as WhatsAppMailingList[];
}

export async function createWhatsAppList(
  businessId: string,
  payload: { name: string; description?: string; purpose?: string }
) {
  const { data } = await API.post("/whatsapp/lists", {
    businessId,
    ...payload,
  });
  return data?.list as WhatsAppMailingList;
}

export async function updateWhatsAppList(
  businessId: string,
  id: string,
  payload: Partial<WhatsAppMailingList>
) {
  const { data } = await API.put(`/whatsapp/lists/${id}`, {
    businessId,
    ...payload,
  });
  return data?.list as WhatsAppMailingList;
}

export async function deleteWhatsAppList(businessId: string, id: string) {
  const { data } = await API.delete(`/whatsapp/lists/${id}`, {
    params: { businessId },
  });
  return data;
}

export async function addWhatsAppListMembers(
  businessId: string,
  listId: string,
  payload: { clientIds?: string[]; members?: WhatsAppListMember[] }
) {
  const { data } = await API.post(`/whatsapp/lists/${listId}/members`, {
    businessId,
    ...payload,
  });
  return data?.list as WhatsAppMailingList;
}

export async function removeWhatsAppListMember(
  businessId: string,
  listId: string,
  memberId: string
) {
  const { data } = await API.delete(
    `/whatsapp/lists/${listId}/members/${memberId}`,
    { params: { businessId } }
  );
  return data?.list as WhatsAppMailingList;
}

export type WhatsAppAppointmentStrategy =
  | "next_upcoming"
  | "per_client"
  | "skip_missing";

export type WhatsAppCampaignPreviewRow = {
  recipientId: string | null;
  crmClientId: string | null;
  name: string;
  phone: string;
  appointmentId: string | null;
  appointmentLabel: string;
  appointments: WhatsAppMappingAppointment[];
  resolved: Record<string, string>;
  missing: string[];
  previewBody: string;
  validationStatus: string;
  validationLabel: string;
  ready: boolean;
};

export async function previewWhatsAppCampaign(
  businessId: string,
  payload: {
    templateId: string;
    audienceType: "selected_clients" | "mailing_list" | "manual";
    clientIds?: string[];
    mailingListId?: string;
    manualRecipients?: Array<{ name?: string; phone: string }>;
    variables?: Record<string, string>;
    appointmentId?: string | null;
    appointmentStrategy?: WhatsAppAppointmentStrategy;
    recipientAppointments?: Record<string, string>;
  }
) {
  const { data } = await API.post("/whatsapp/campaigns/preview", {
    businessId,
    ...payload,
  });
  return data as {
    success: boolean;
    rows: WhatsAppCampaignPreviewRow[];
    variableKeys: string[];
    needsAppointment: boolean;
    strategy: WhatsAppAppointmentStrategy;
    readyCount: number;
    missingCount: number;
    templateId: string;
    templateName: string;
    mappingStatus: WhatsAppMappingStatus;
  };
}

export async function sendWhatsAppCampaign(
  businessId: string,
  payload: {
    name?: string;
    templateId?: string;
    audienceType: "selected_clients" | "mailing_list" | "manual";
    clientIds?: string[];
    mailingListId?: string;
    manualRecipients?: Array<{ name?: string; phone: string }>;
    variables?: Record<string, string>;
    appointmentId?: string | null;
    appointmentStrategy?: WhatsAppAppointmentStrategy;
    recipientAppointments?: Record<string, string>;
    consentConfirmed: boolean;
  }
) {
  const { data } = await API.post("/whatsapp/campaigns/send", {
    businessId,
    ...payload,
  });
  return data?.campaign as WhatsAppCampaign;
}

export async function listWhatsAppCampaigns(businessId: string) {
  const { data } = await API.get(
    "/whatsapp/campaigns",
    withBusiness(businessId)
  );
  return (data?.campaigns || []) as WhatsAppCampaign[];
}

export async function listWhatsAppAutomations(businessId: string) {
  const { data } = await API.get(
    "/whatsapp/automations",
    withBusiness(businessId)
  );
  return (data?.automations || []) as WhatsAppAutomation[];
}

export async function createWhatsAppAutomation(
  businessId: string,
  payload: {
    name: string;
    trigger: WhatsAppAutomationTrigger;
    templateId: string;
    hoursBefore?: number;
    delayMinutes?: number;
    delayHours?: number;
    delayDays?: number;
    enabled?: boolean;
  }
) {
  const { data } = await API.post("/whatsapp/automations", {
    businessId,
    ...payload,
  });
  return data?.automation as WhatsAppAutomation;
}

export async function updateWhatsAppAutomation(
  businessId: string,
  id: string,
  payload: Partial<{
    name: string;
    enabled: boolean;
    templateId: string;
    hoursBefore: number;
    delayMinutes: number;
    delayHours: number;
    delayDays: number;
  }>
) {
  const { data } = await API.patch(`/whatsapp/automations/${id}`, {
    businessId,
    ...payload,
  });
  return data?.automation as WhatsAppAutomation;
}

export async function deleteWhatsAppAutomation(
  businessId: string,
  id: string
) {
  const { data } = await API.delete(`/whatsapp/automations/${id}`, {
    params: { businessId },
  });
  return data;
}

export async function listWhatsAppLogs(businessId: string, limit = 50) {
  const { data } = await API.get("/whatsapp/logs", {
    params: { businessId, limit },
  });
  return (data?.logs || []) as WhatsAppMessageLog[];
}

export async function clearWhatsAppSendHistory(businessId: string) {
  const { data } = await API.delete("/whatsapp/history", {
    params: { businessId },
  });
  return data as {
    success: boolean;
    deletedLogs: number;
    deletedCampaigns: number;
  };
}

export async function listWhatsAppConversations(businessId: string) {
  const { data } = await API.get("/whatsapp/conversations", {
    params: { businessId },
  });
  return (data?.conversations || []) as WhatsAppConversation[];
}

export async function getWhatsAppAgentUnreadCount(businessId: string) {
  const { data } = await API.get("/whatsapp/conversations/unread-count", {
    params: { businessId },
  });
  return Number(data?.agentUnread || 0);
}

export async function markWhatsAppConversationRead(
  businessId: string,
  phone: string
) {
  const { data } = await API.post(
    `/whatsapp/conversations/${encodeURIComponent(phone)}/read`,
    { businessId }
  );
  return data?.desk as Pick<WhatsAppConversation, "phone" | "agentReadAt" | "agentUnreadCount">;
}

export async function listWhatsAppConversationMessages(
  businessId: string,
  phone: string
) {
  const { data } = await API.get(
    `/whatsapp/conversations/${encodeURIComponent(phone)}`,
    { params: { businessId } }
  );
  return (data?.messages || []) as WhatsAppMessageLog[];
}

export async function clearWhatsAppConversation(
  businessId: string,
  phone: string
) {
  const { data } = await API.delete(
    `/whatsapp/conversations/${encodeURIComponent(phone)}`,
    { params: { businessId } }
  );
  return data as { success: boolean; phone: string; deletedCount: number };
}

export async function saveWhatsAppConversationDesk(
  businessId: string,
  phone: string,
  payload: {
    assignedToUserId?: string | null;
    tags?: string[];
    note?: string;
  }
) {
  const { data } = await API.patch(
    `/whatsapp/conversations/${encodeURIComponent(phone)}/desk`,
    { businessId, ...payload }
  );
  return data?.desk as Pick<
    WhatsAppConversation,
    "phone" | "assignedToUserId" | "assignedToName" | "tags" | "note"
  >;
}

export async function listWhatsAppQuickReplies(businessId: string) {
  const { data } = await API.get("/whatsapp/quick-replies", {
    params: { businessId },
  });
  return (data?.replies || []) as WhatsAppQuickReply[];
}

export async function createWhatsAppQuickReply(
  businessId: string,
  payload: { title: string; body: string }
) {
  const { data } = await API.post("/whatsapp/quick-replies", {
    businessId,
    ...payload,
  });
  return data?.reply as WhatsAppQuickReply;
}

export async function deleteWhatsAppQuickReply(businessId: string, id: string) {
  const { data } = await API.delete(
    `/whatsapp/quick-replies/${encodeURIComponent(id)}`,
    { params: { businessId } }
  );
  return data as { success: boolean; deleted: boolean };
}

export async function replyWhatsAppConversation(
  businessId: string,
  phone: string,
  payload: { body: string; leadId?: string }
) {
  const { data } = await API.post(
    `/whatsapp/conversations/${encodeURIComponent(phone)}/reply`,
    { businessId, ...payload }
  );
  return data as {
    success: boolean;
    log: WhatsAppMessageLog;
    followUp?: WhatsAppMessageLog | null;
    providerMessageId?: string;
    demoSafe?: boolean;
    dryRun?: boolean;
    liveDispatch?: boolean;
  };
}

export async function listLeadWhatsAppMessages(
  businessId: string,
  leadId: string
) {
  const { data } = await API.get(`/whatsapp/leads/${leadId}/messages`, {
    params: { businessId },
  });
  return (data?.messages || []) as WhatsAppMessageLog[];
}

export async function sendWhatsAppTest(
  businessId: string,
  payload: {
    phone: string;
    name?: string;
    templateId: string;
    variables?: Record<string, string>;
    consentConfirmed: boolean;
  }
) {
  const { data } = await API.post("/whatsapp/send-test", {
    businessId,
    ...payload,
  });
  return data;
}

/* ---- External Bizuply WhatsApp API Settings ---- */

export type WhatsAppExternalApiKeySummary = {
  id: string;
  name: string;
  maskedKey: string;
  keyPrefix: string;
  scopes: string[];
  lastUsedAt?: string | null;
  createdAt?: string | null;
  status: "active" | "revoked" | "expired" | string;
};

export type WhatsAppExternalWebhookSettings = {
  url: string;
  secretPrefix?: string;
  maskedSecret?: string;
  webhookSecret?: string;
  enabled: boolean;
  status: string;
  lastDeliveryAt?: string | null;
  lastDeliveryStatus?: string;
  lastDeliveryHttpStatus?: number | null;
  lastDeliveryDurationMs?: number | null;
  lastDeliveryError?: string;
  consecutiveFailures?: number;
  events?: string[];
};

export type WhatsAppExternalApiSettings = {
  apiBaseUrl: string;
  docsUrl?: string;
  openApiUrl?: string;
  apiKey: WhatsAppExternalApiKeySummary | null;
  keys: WhatsAppExternalApiKeySummary[];
  webhook: WhatsAppExternalWebhookSettings;
  status: string;
  rateLimit?: {
    limit: number;
    windowMs: number;
    backend: string;
  };
  subscriptionAccess?: WhatsAppApiSubscriptionAccess;
};

export type WhatsAppApiSubscriptionAccess = {
  gateEnabled: boolean;
  selfServe?: boolean;
  allowed: boolean;
  via: "subscription" | "plan" | null;
  reason: string;
  subscription: {
    status: string;
    active: boolean;
    currentPeriodEnd?: string | null;
    cancelAtPeriodEnd?: boolean;
    graceEndsAt?: string | null;
  } | null;
};

export async function getWhatsAppApiSubscriptionStatus(businessId: string) {
  const { data } = await API.get("/whatsapp-api/status", { params: { businessId } });
  return data as WhatsAppApiSubscriptionAccess & { success: boolean };
}

export async function startWhatsAppApiCheckout(businessId: string) {
  const { data } = await API.post("/whatsapp-api/checkout", { businessId });
  return data as { success: boolean; url: string };
}

export async function getWhatsAppExternalApiSettings(businessId: string) {
  const { data } = await API.get("/whatsapp/api-settings", {
    params: { businessId },
  });
  return data as WhatsAppExternalApiSettings & { success: boolean };
}

export async function createWhatsAppExternalApiKey(
  businessId: string,
  name = "Default"
) {
  const { data } = await API.post("/whatsapp/api-settings/api-keys", {
    businessId,
    name,
  });
  return data as {
    success: boolean;
    id: string;
    apiKey: string;
    maskedKey: string;
    keyPrefix: string;
    name: string;
    scopes: string[];
  };
}

export async function regenerateWhatsAppExternalApiKey(
  businessId: string,
  apiKeyId?: string
) {
  const { data } = await API.post(
    "/whatsapp/api-settings/api-keys/regenerate",
    { businessId, apiKeyId }
  );
  return data as {
    success: boolean;
    id: string;
    apiKey: string;
    maskedKey: string;
    keyPrefix: string;
  };
}

export async function revokeWhatsAppExternalApiKey(
  businessId: string,
  apiKeyId: string
) {
  const { data } = await API.post(
    `/whatsapp/api-settings/api-keys/${apiKeyId}/revoke`,
    { businessId }
  );
  return data;
}

export async function updateWhatsAppExternalWebhookUrl(
  businessId: string,
  url: string
) {
  const { data } = await API.put("/whatsapp/api-settings/webhook", {
    businessId,
    url,
  });
  return data as { success: boolean; webhook: WhatsAppExternalWebhookSettings };
}

export async function regenerateWhatsAppExternalWebhookSecret(
  businessId: string
) {
  const { data } = await API.post(
    "/whatsapp/api-settings/webhook/regenerate-secret",
    { businessId }
  );
  return data as { success: boolean; webhook: WhatsAppExternalWebhookSettings };
}

export async function revealWhatsAppExternalWebhookSecret(businessId: string) {
  const { data } = await API.post(
    "/whatsapp/api-settings/webhook/reveal-secret",
    { businessId }
  );
  return data as { success: boolean; webhook: WhatsAppExternalWebhookSettings };
}

export async function testWhatsAppExternalWebhook(businessId: string) {
  const { data } = await API.post("/whatsapp/api-settings/webhook/test", {
    businessId,
  });
  return data as {
    success: boolean;
    deliveryId?: string;
    status?: string;
    statusCode?: number | null;
    durationMs?: number | null;
    error?: string;
  };
}

export type WhatsAppChannelSettings = {
  success: boolean;
  demoSafe?: boolean;
  direction: "meta_to_bizuply";
  platformType: string;
  connection: {
    connected: boolean;
    status: string;
    readiness?: string;
    phoneNumber: string;
    phoneNumberId: string;
    wabaId: string;
    wabaName: string;
    displayName: string;
    displayNameStatus: string;
    messagingLimit: string;
    qualityRating: string;
    webhookSubscribed: boolean;
  };
  timezoneId: string;
  webhook: {
    url: string;
    path: string;
    verifyTokenConfigured: boolean;
    verifyTokenStatus: string;
    verificationStatus: string;
    subscribed: boolean;
    health: string;
    lastEventType: string;
    lastEventError: string;
    lastEventAt: string | null;
    lastEventWamid: string;
    lastEventStatus: string;
    lastInternalTestAt: string | null;
    lastInternalTestOk: boolean | null;
  };
};

export async function getWhatsAppChannelSettings(businessId: string) {
  const { data } = await API.get("/whatsapp/channel-settings", {
    params: { businessId },
  });
  return data as WhatsAppChannelSettings;
}

export async function refreshWhatsAppChannelSettings(businessId: string) {
  const { data } = await API.post("/whatsapp/channel-settings/refresh", {
    businessId,
  });
  return data as WhatsAppChannelSettings;
}

export async function testWhatsAppChannelWebhook(businessId: string) {
  const { data } = await API.post("/whatsapp/channel-settings/test-webhook", {
    businessId,
  });
  return data as {
    success: boolean;
    kind?: string;
    verification?: string;
    challengeEchoed?: boolean;
    webhookUrl?: string;
    note?: string;
  };
}

export type InvistimoWhatsAppAgent = {
  id: string;
  userId?: string | null;
  name: string;
  email: string;
  role: "owner" | "manager" | "agent" | "viewer" | string;
  permissions: string[];
  status: "invited" | "active" | "disabled" | string;
  source?: string;
  locked?: boolean;
};

export async function getInvistimoWhatsAppHub(businessId: string) {
  const { data } = await API.get("/whatsapp/invistimo-ops/hub", {
    params: { businessId },
  });
  return data as {
    success: boolean;
    extraModulesVisible?: boolean;
    otherTenantsUnchanged?: boolean;
    liveDispatch?: boolean;
    login?: {
      accountEmail?: string;
      hubUrl?: string;
      loginPath?: string;
      noNewTenant?: boolean;
    };
    modules?: Array<{ id: string; path: string; invistimoOnly?: boolean }>;
  };
}

export async function listInvistimoWhatsAppContacts(
  businessId: string,
  q = ""
) {
  const { data } = await API.get("/whatsapp/invistimo-ops/contacts", {
    params: { businessId, q },
  });
  return data as {
    guests: WhatsAppRecipient[];
    lists: Array<{
      id: string;
      name: string;
      purpose?: string;
      memberCount?: number;
    }>;
  };
}

export async function listInvistimoWhatsAppAgents(businessId: string) {
  const { data } = await API.get("/whatsapp/invistimo-ops/agents", {
    params: { businessId },
  });
  return (data?.agents || []) as InvistimoWhatsAppAgent[];
}

export async function saveInvistimoWhatsAppAgent(
  businessId: string,
  payload: {
    name: string;
    email: string;
    role?: string;
    permissions?: string[];
    status?: string;
  }
) {
  const { data } = await API.post("/whatsapp/invistimo-ops/agents", {
    businessId,
    ...payload,
  });
  return data?.agent as InvistimoWhatsAppAgent;
}

export async function updateInvistimoWhatsAppAgent(
  businessId: string,
  id: string,
  payload: Partial<{
    name: string;
    email: string;
    role: string;
    permissions: string[];
    status: string;
  }>
) {
  const { data } = await API.patch(`/whatsapp/invistimo-ops/agents/${id}`, {
    businessId,
    ...payload,
  });
  return data?.agent as InvistimoWhatsAppAgent;
}

export async function listInvistimoScheduledMessages(businessId: string) {
  const { data } = await API.get("/whatsapp/invistimo-ops/scheduled", {
    params: { businessId },
  });
  return (data?.campaigns || []) as WhatsAppCampaign[];
}

export async function createInvistimoScheduledMessage(
  businessId: string,
  payload: {
    name?: string;
    templateId: string;
    scheduledAt: string;
    audienceType: "selected_clients" | "mailing_list" | "manual";
    mailingListId?: string | null;
    clientIds?: string[];
    manualRecipients?: Array<{ name?: string; phone: string }>;
    consentConfirmed: boolean;
  }
) {
  const { data } = await API.post("/whatsapp/invistimo-ops/scheduled", {
    businessId,
    ...payload,
  });
  return data;
}

export async function cancelInvistimoScheduledMessage(
  businessId: string,
  id: string
) {
  const { data } = await API.post(
    `/whatsapp/invistimo-ops/scheduled/${id}/cancel`,
    { businessId }
  );
  return data;
}
