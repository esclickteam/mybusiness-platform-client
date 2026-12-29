import React, { useCallback, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getTextDirection } from "../../../../i18n/localeUtils";
import { toast } from "react-toastify";
import {
  CheckCircle2,
  Loader2,
  PhoneCall,
  PlugZap,
  RefreshCw,
  ShieldAlert,
  Unplug,
} from "lucide-react";
import {
  activateWhatsAppStaging,
  completeWhatsAppEmbeddedSignup,
  requestWhatsAppCoexistenceImport,
  consumeWhatsAppVoiceOtp,
  discardWhatsAppStaging,
  getWhatsAppVoiceVerificationStatus,
  disconnectWhatsApp,
  getWhatsAppEmbeddedSignupConfig,
  getWhatsAppStagingStatus,
  getWhatsAppStatus,
  listWhatsAppTemplates,
  registerPendingWhatsAppPhone,
  registerWhatsAppPhone,
  requestWhatsAppVoiceVerificationCode,
  retryPendingWhatsAppWebhook,
  sendWhatsAppTest,
  startWhatsAppVoiceVerification,
  submitWhatsAppVoiceVerificationCode,
  validateWhatsAppStaging,
  getInvistimoWhatsAppMigration,
  saveInvistimoWhatsAppInventory,
  runInvistimoWhatsAppDryRun,
  type WhatsAppConnection,
  type WhatsAppStagingStatus,
  type WhatsAppTemplate,
  type WhatsAppVoiceVerificationSession,
  type InvistimoWhatsAppMetaInventory,
  type InvistimoWhatsAppMigrationStatus,
} from "../../../../api/whatsappApi";
import { registrationFailureMessage } from "./whatsappStatusUx";
import { useAuth } from "../../../../context/AuthContext";
import { useWhatsAppVisualQaOverride } from "../../../dev/whatsappVisualQaContext";
import { loadFacebookSdk } from "../../../../utils/loadFacebookSdk";
import { getApiErrorMessage } from "../../../../utils/apiErrorMessage";
import {
  shouldAbortEmbeddedSignupForVoiceError,
  voiceVerificationErrorCode,
} from "./embeddedSignupVoiceGate";
import {
  extractEmbeddedSignupEnteredPhone,
  normalizeEnteredSignupPhone,
} from "./embeddedSignupEnteredPhone";
import {
  extractEmbeddedSignupSessionAssets,
  embeddedSignupAssetsLogFields,
  resolveSignupTarget,
} from "./embeddedSignupSessionAssets";
import {
  buildCloudApiEmbeddedSignupExtras,
  buildCoexistenceEmbeddedSignupExtras,
  type WhatsAppConnectionPath,
} from "./embeddedSignupCoexistence";
import { resolveEmbeddedSignupMetaApp } from "./embeddedSignupMetaApp";
import WhatsAppCoexistencePathPicker from "./WhatsAppCoexistencePathPicker";
import WhatsAppCoexistenceImportCard from "./WhatsAppCoexistenceImportCard";
import {
  btnPrimary,
  btnSecondary,
  cardBase,
  inputBase,
} from "../../../../styles/bizuplyUi";
import { isInvistimoAdminBusiness } from "../../../../utils/invistimoAdmin";
import WhatsAppInvistimoSharePanel from "./WhatsAppInvistimoSharePanel";
import InvistimoCutoverReadinessPanel from "./InvistimoCutoverReadinessPanel";
import { isInvistimoShareTenant } from "./invistimoAccountSharePolicy";
import WhatsAppExtraNumberCard from "./portal/WhatsAppExtraNumberCard";

type OutletCtx = { businessId: string | null };

type SessionAssets = {
  phoneNumberId: string;
  wabaId: string;
  metaBusinessId?: string;
  event?: string;
  isOnBizApp?: boolean;
  messagingAccountIds?: string[];
};

function voiceSessionStatusLabel(
  session: WhatsAppVoiceVerificationSession | null,
  t: (key: string) => string
): string {
  if (!session) return "";
  switch (session.status) {
    case "waiting_for_call":
      return t("whatsapp.settings.voiceWaitingCall");
    case "call_received":
      return t("whatsapp.settings.voiceCallReceived");
    case "answered":
      return t("whatsapp.settings.voiceCallAnswered");
    case "capturing":
      return t("whatsapp.settings.voiceCapturing");
    case "otp_captured":
      if (session.metaVerifyStatus === "verified") {
        return t("whatsapp.settings.voiceSubmittedOk");
      }
      if (session.metaVerifyStatus === "failed") {
        return t("whatsapp.settings.voiceAutoFailed");
      }
      if (session.metaVerifyStatus === "submitted") {
        return t("whatsapp.settings.voiceSubmitting");
      }
      if (session.metaVerifyStatus === "skipped_missing_credentials") {
        return t("whatsapp.settings.voiceCapturedNeedCreds");
      }
      return t("whatsapp.settings.voiceCaptured");
    case "ambiguous":
      return t("whatsapp.settings.voiceAmbiguous");
    case "failed":
      return t("whatsapp.settings.voiceFailed");
    case "expired":
      return t("whatsapp.settings.voiceExpired");
    case "consumed":
      return session.metaVerifyStatus === "verified"
        ? t("whatsapp.settings.voiceComplete")
        : t("whatsapp.settings.voiceUsed");
    default: {
      const status: string = session.status;
      return status.replace(/_/g, " ");
    }
  }
}

function readinessTone(connection: WhatsAppConnection | null) {
  if (!connection?.connected) {
    return {
      box: "border-amber-200 bg-amber-50/70",
      icon: "text-amber-600",
      title: "text-amber-900",
    };
  }
  if (connection.readyToSend) {
    return {
      box: "border-emerald-200 bg-emerald-50/70",
      icon: "text-emerald-600",
      title: "text-emerald-800",
    };
  }
  if (connection.registrationStatus === "failed") {
    return {
      box: "border-rose-200 bg-rose-50/70",
      icon: "text-rose-600",
      title: "text-rose-800",
    };
  }
  return {
    box: "border-amber-200 bg-amber-50/70",
    icon: "text-amber-600",
    title: "text-amber-900",
  };
}

export default function WhatsAppSettingsTab() {
  const { t, i18n } = useTranslation();
  const { user: authUser } = useAuth() as { user?: { subscriptionPlan?: string } | null };
  const isStandaloneApiAccount = authUser?.subscriptionPlan === "whatsapp_api";
  const visualQa = useWhatsAppVisualQaOverride();
  const outlet = useOutletContext<OutletCtx | undefined>();
  const businessId = visualQa?.connection ? "visual-qa-biz" : outlet?.businessId;
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [startingVoiceVerification, setStartingVoiceVerification] =
    useState(false);
  const [voiceSession, setVoiceSession] =
    useState<WhatsAppVoiceVerificationSession | null>(null);
  const [testing, setTesting] = useState(false);
  const [connection, setConnection] = useState<WhatsAppConnection | null>(null);
  const [staging, setStaging] = useState<WhatsAppStagingStatus | null>(null);
  const [stagingBusy, setStagingBusy] = useState(false);
  const [invistimoMigration, setInvistimoMigration] =
    useState<InvistimoWhatsAppMigrationStatus | null>(null);
  const [inventoryDraft, setInventoryDraft] =
    useState<InvistimoWhatsAppMetaInventory>({});
  const [inventoryBusy, setInventoryBusy] = useState(false);
  const [dryRunBusy, setDryRunBusy] = useState(false);
  const [dryRunResult, setDryRunResult] = useState<string>("");
  const [pendingRegisterPin, setPendingRegisterPin] = useState("");
  const [approvedTemplates, setApprovedTemplates] = useState<WhatsAppTemplate[]>(
    []
  );
  const [testPhone, setTestPhone] = useState("");
  const [connectionPath, setConnectionPath] =
    useState<WhatsAppConnectionPath>("coexistence");
  const [enteredSignupPhone, setEnteredSignupPhone] = useState("");
  const enteredSignupPhoneRef = useRef("");
  enteredSignupPhoneRef.current = enteredSignupPhone;
  const [testTemplateId, setTestTemplateId] = useState("");
  const [testConsent, setTestConsent] = useState(false);
  const [registerPin, setRegisterPin] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionInfo, setActionInfo] = useState("");
  const sessionRef = useRef<SessionAssets | null>(null);

  const keepEmbeddedSignupVoiceSession = useCallback(async () => {
    if (!businessId) return null;
    const entered = normalizeEnteredSignupPhone(enteredSignupPhoneRef.current);
    if (!entered) {
      const err = new Error("ENTERED_PHONE_REQUIRED");
      (err as Error & { code: string }).code = "ENTERED_PHONE_REQUIRED";
      throw err;
    }
    const result = await startWhatsAppVoiceVerification(businessId, {
      source: "embedded_signup",
      telnyxDid: entered.e164,
      metaDisplayPhoneNumber: entered.e164,
      wabaId: sessionRef.current?.wabaId,
      phoneNumberId: sessionRef.current?.phoneNumberId,
      metaBusinessId: sessionRef.current?.metaBusinessId,
    });
    setVoiceSession(result.session);
    return result;
  }, [businessId]);

  const load = async () => {
    if (!businessId) return;
    setLoading(true);
    try {
      const [status, stagingStatus, migration] = await Promise.all([
        getWhatsAppStatus(businessId, { enrichPayment: true }),
        getWhatsAppStagingStatus(businessId).catch(() => null),
        isInvistimoAdminBusiness(businessId)
          ? getInvistimoWhatsAppMigration(businessId).catch(() => null)
          : Promise.resolve(null),
      ]);
      setConnection(status);
      setStaging(stagingStatus);
      setInvistimoMigration(migration);
      if (migration?.inventory) {
        setInventoryDraft(migration.inventory);
      }
      if (status.connected) {
        const templates = await listWhatsAppTemplates(businessId, {
          approvedOnly: true,
        });
        setApprovedTemplates(templates);
        if (templates[0]?._id) setTestTemplateId(templates[0]._id);
      } else {
        setApprovedTemplates([]);
        setTestTemplateId("");
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.error || t("whatsapp.errors.loadSettings")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (connection?.embeddedSignup?.coexistenceEnabled) {
      setConnectionPath("coexistence");
    }
  }, [connection?.embeddedSignup?.coexistenceEnabled]);

  useEffect(() => {
    if (visualQa?.connection) {
      setConnection(visualQa.connection);
      setLoading(false);
      return;
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessId, visualQa]);

  useEffect(() => {
    if (!businessId || visualQa?.connection) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const poll = async () => {
      try {
        const result = await getWhatsAppVoiceVerificationStatus(businessId);
        if (cancelled) return;
        setVoiceSession(result.session);
        const status = result.session?.status;
        const metaStatus = result.session?.metaVerifyStatus;
        const keepPolling =
          result.session &&
          (["waiting_for_call", "call_received", "answered", "capturing"].includes(
            status || ""
          ) ||
            (status === "otp_captured" &&
              ["pending", "submitted", ""].includes(metaStatus || "")));
        if (keepPolling) {
          timer = setTimeout(poll, 2500);
        }
      } catch {
        // The main settings load reports connectivity errors.
      }
    };
    void poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [businessId, voiceSession?.status, voiceSession?.metaVerifyStatus]);

  useEffect(() => {
    if (!businessId || !voiceSession?.sessionId) return;
    if (voiceSession.metaVerifyStatus !== "verified") return;
    if (voiceSession.status === "consumed") return;
    let cancelled = false;
    void (async () => {
      try {
        const result = await consumeWhatsAppVoiceOtp(
          businessId,
          voiceSession.sessionId
        );
        if (!cancelled && result.session) {
          setVoiceSession(result.session);
        }
      } catch {
        // Already consumed server-side after auto-verify is fine.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    businessId,
    voiceSession?.sessionId,
    voiceSession?.metaVerifyStatus,
    voiceSession?.status,
  ]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (
        event.origin !== "https://www.facebook.com" &&
        event.origin !== "https://web.facebook.com"
      ) {
        return;
      }

      try {
        const data =
          typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (data?.type !== "WA_EMBEDDED_SIGNUP") return;

        const assets = extractEmbeddedSignupSessionAssets(data);
        console.info(
          "[whatsapp] Embedded Signup session event",
          embeddedSignupAssetsLogFields(
            assets,
            typeof data?.event === "string" ? data.event : undefined
          )
        );
        if (assets?.phoneNumberId && assets?.wabaId) {
          sessionRef.current = {
            phoneNumberId: assets.phoneNumberId,
            wabaId: assets.wabaId,
            metaBusinessId: assets.metaBusinessId,
            event: assets.event,
            isOnBizApp: assets.isOnBizApp,
            messagingAccountIds: assets.messagingAccountIds,
          };
        } else if (
          typeof data?.event === "string" &&
          data.event === "FINISH_OBO_MIGRATION"
        ) {
          // Fail closed: do not keep partial/malformed migration assets.
          sessionRef.current = null;
          console.warn(
            "[whatsapp] Malformed FINISH_OBO_MIGRATION ignored (fail closed)"
          );
        }

        const eventPhone = extractEmbeddedSignupEnteredPhone(data);
        if (eventPhone) {
          enteredSignupPhoneRef.current = eventPhone;
          setEnteredSignupPhone(eventPhone);
        }

        // Meta voice OTP happens inside the popup before FINISH and does not
        // return E.164. Keep the session for the number the user entered here.
        if (businessId && data.event !== "CANCEL") {
          void keepEmbeddedSignupVoiceSession().catch(() => {});
        }
      } catch {
        // Ignore non-JSON postMessages from the popup.
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [businessId, keepEmbeddedSignupVoiceSession]);

  const handleConnect = async (path: WhatsAppConnectionPath = connectionPath) => {
    setActionError("");
    setActionInfo(t("whatsapp.settings.connecting"));
    console.info("[whatsapp] Connect clicked", { businessId });

    if (!businessId) {
      const msg = t("whatsapp.settings.missingBusiness");
      setActionError(msg);
      setActionInfo("");
      toast.error(msg);
      return;
    }

    if (isInvistimoShareTenant(businessId)) {
      const msg = t("whatsapp.settings.invistimoShareGenericConnectBlocked");
      setActionError(msg);
      setActionInfo("");
      toast.error(msg);
      return;
    }

    if (connection?.canConnectOwnNumber === false || connection?.isPlatformManagedConnection) {
      const msg = t("whatsapp.settings.managedHostNoConnectOwn");
      setActionError(msg);
      setActionInfo("");
      toast.error(msg);
      return;
    }

    const entered = normalizeEnteredSignupPhone(enteredSignupPhone);
    if (entered) {
      enteredSignupPhoneRef.current = entered.e164;
      setEnteredSignupPhone(entered.e164);
    }

    let voiceKeepAlive: number | undefined;
    try {
      setConnecting(true);

      const signup = await getWhatsAppEmbeddedSignupConfig(businessId);
      console.info("[whatsapp] Embedded Signup config", {
        ready: signup.ready,
        hasAppId: Boolean(signup.appId),
        hasConfigId: Boolean(signup.configId),
        encryptionReady: signup.encryptionReady,
        graphVersion: signup.graphVersion,
      });

      const metaApp = resolveEmbeddedSignupMetaApp(signup, path);
      if (!metaApp.appId) {
        throw new Error(t("whatsapp.settings.configMissing"));
      }
      if (!metaApp.configId) {
        throw new Error(t("whatsapp.settings.configMissing"));
      }
      if (!signup.encryptionReady) {
        throw new Error(t("whatsapp.settings.encryptionMissing"));
      }
      if (!signup.ready) {
        throw new Error(t("whatsapp.settings.configMissing"));
      }
      if (path === "coexistence" && !signup.coexistenceEnabled) {
        throw new Error(t("whatsapp.settings.coexistence.disabled"));
      }

      // Voice OTP is only for regular Cloud API onboarding. Coexistence verifies
      // inside the WhatsApp Business app and must not start a Telnyx session.
      if (path !== "coexistence") {
        try {
          setActionInfo(t("whatsapp.settings.voicePreparing"));
          const voice = await keepEmbeddedSignupVoiceSession();
          console.info("[whatsapp] Voice verification session ready", {
            sessionId: voice?.session?.sessionId,
            created: voice?.created,
            status: voice?.session?.status,
            telnyxDid: voice?.session?.telnyxDid,
          });
          voiceKeepAlive = window.setInterval(() => {
            void keepEmbeddedSignupVoiceSession().catch(() => {});
          }, 20000);
        } catch (voiceError: any) {
          const code = voiceVerificationErrorCode(voiceError);
          console.warn("[whatsapp] Voice session start before ES failed", {
            code,
            message: voiceError?.response?.data?.error || voiceError?.message,
          });
          if (
            shouldAbortEmbeddedSignupForVoiceError(code) &&
            code !== "ENTERED_PHONE_REQUIRED"
          ) {
            const msg = t("whatsapp.settings.verificationDidMissing");
            setActionError(msg);
            setActionInfo("");
            toast.error(msg);
            return;
          }
          voiceKeepAlive = window.setInterval(() => {
            void keepEmbeddedSignupVoiceSession().catch(() => {});
          }, 20000);
          if (code !== "ENTERED_PHONE_REQUIRED") {
            toast.warning(
              getApiErrorMessage(
                voiceError,
                t("whatsapp.settings.voicePrepareWarn")
              )
            );
          }
        }
      }

      setActionInfo(t("whatsapp.settings.connecting"));
      sessionRef.current = null;
      const FB = await loadFacebookSdk(
        metaApp.appId,
        signup.graphVersion || "v21.0"
      );
      console.info("[whatsapp] Facebook SDK ready");

      setActionInfo(t("whatsapp.settings.openingMeta"));
      await new Promise<void>((resolve, reject) => {
        let settled = false;
        const settleReject = (error: Error) => {
          if (settled) return;
          settled = true;
          reject(error);
        };
        const settleResolve = () => {
          if (settled) return;
          settled = true;
          resolve();
        };

        try {
          FB.login(
            (response) => {
              console.info("[whatsapp] FB.login response", {
                hasCode: Boolean(response?.authResponse?.code),
                status: response?.status,
              });

              void (async () => {
                try {
                  const code = response?.authResponse?.code;
                  if (!code) {
                    settleReject(
                      new Error(t("whatsapp.settings.connectCancelled"))
                    );
                    return;
                  }

                  setActionInfo(t("whatsapp.settings.completingConnection"));
                  const started = Date.now();
                  while (Date.now() - started < 8000) {
                    if (sessionRef.current?.phoneNumberId && sessionRef.current?.wabaId) break;
                    await new Promise((r) => setTimeout(r, 200));
                  }
                  const assets = sessionRef.current;
                  const target = resolveSignupTarget({
                    sessionPhoneNumberId: assets?.phoneNumberId,
                    sessionWabaId: assets?.wabaId,
                    existingPhoneNumberId: connection?.phoneNumberId,
                    existingWabaId: connection?.wabaId,
                  });
                  if (!target) {
                    console.warn("[whatsapp] authorization code was not sent", {
                      hasSessionPhone: Boolean(assets?.phoneNumberId),
                      hasSessionWaba: Boolean(assets?.wabaId),
                      hasExistingPhone: Boolean(connection?.phoneNumberId),
                      hasExistingWaba: Boolean(connection?.wabaId),
                    });
                    settleReject(
                      new Error(t("whatsapp.settings.missingSessionAssets"))
                    );
                    return;
                  }
                  console.info("[whatsapp] sending authorization code to server", {
                    phoneSuffix: target.phoneNumberId.slice(-4),
                    wabaSuffix: target.wabaId.slice(-4),
                    configSuffix: metaApp.configId.slice(-4),
                    usedExistingIds: target.usedExisting,
                  });

                  const status = await completeWhatsAppEmbeddedSignup(
                    businessId,
                    {
                      code,
                      phoneNumberId: target.phoneNumberId,
                      wabaId: target.wabaId,
                      metaBusinessId: assets?.metaBusinessId,
                      metaEventType: assets?.event,
                      connectionPath: path,
                      isOnBizApp: Boolean(assets?.isOnBizApp),
                      embeddedSignupConfigId: metaApp.configId,
                      session: {
                        phone_number_id: target.phoneNumberId,
                        waba_id: target.wabaId,
                        messaging_account_ids: assets?.messagingAccountIds,
                        is_on_biz_app: Boolean(assets?.isOnBizApp),
                        event: assets?.event,
                      },
                    }
                  );

                  if (status.liveUnchanged && status.readyToSend && status.tokenSendable !== false) {
                    setActionInfo("");
                    toast.info(status.message || t("whatsapp.settings.connectedSuccess"));
                    await load();
                    settleResolve();
                    return;
                  }

                  if (status.staged || status.liveUnchanged) {
                    settleReject(
                      new Error(
                        status.message ||
                          t("whatsapp.settings.connectFailed")
                      )
                    );
                    return;
                  }

                  if (!status.connected || status.tokenSendable === false) {
                    settleReject(
                      new Error(
                        status.lastError || t("whatsapp.settings.connectFailed")
                      )
                    );
                    return;
                  }

                  setConnection(status);
                  setRegisterPin("");
                  setActionInfo("");
                  if (status.readyToSend && status.tokenReplaced !== false) {
                    toast.success(t("whatsapp.settings.connectedSuccess"));
                  } else if (!status.readyToSend) {
                    toast.info(t("whatsapp.settings.registrationRequiredToast"));
                  } else {
                    toast.success(t("whatsapp.settings.connectedSuccess"));
                  }
                  await load();
                  if (!status.readyToSend) {
                    document
                      .getElementById("whatsapp-complete-registration")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                  settleResolve();
                } catch (error: any) {
                  settleReject(
                    error instanceof Error
                      ? error
                      : new Error(
                          error?.response?.data?.error ||
                            error?.message ||
                            t("whatsapp.errors.connectFailed")
                        )
                  );
                }
              })();
            },
            {
              config_id: metaApp.configId,
              response_type: "code",
              override_default_response_type: true,
              extras:
                path === "coexistence"
                  ? buildCoexistenceEmbeddedSignupExtras(entered?.e164)
                  : buildCloudApiEmbeddedSignupExtras(entered?.e164),
            }
          );
        } catch (error: any) {
          settleReject(
            error instanceof Error
              ? error
              : new Error(error?.message || t("whatsapp.errors.connectFailed"))
          );
        }
      });
    } catch (error: any) {
      const msg = getApiErrorMessage(
        error,
        t("whatsapp.errors.connectFailed")
      );
      console.error("[whatsapp] Connect failed", error);
      setActionError(msg);
      setActionInfo("");
      toast.error(msg);
    } finally {
      if (voiceKeepAlive) {
        window.clearInterval(voiceKeepAlive);
      }
      setConnecting(false);
    }
  };

  const handleRegister = async () => {
    if (!businessId) return;
    const pin = registerPin.replace(/\D/g, "").slice(0, 6);
    if (!/^\d{6}$/.test(pin)) {
      toast.error(t("whatsapp.settings.pinRequired"));
      return;
    }
    try {
      setRegistering(true);
      setActionError("");
      const status = await registerWhatsAppPhone(businessId, pin);
      setRegisterPin("");
      setConnection(status);
      if (status.readyToSend) {
        toast.success(t("whatsapp.settings.registrationSuccess"));
      } else {
        toast.error(registrationFailureMessage(status.registrationErrorCode, t));
      }
      await load();
    } catch (error: any) {
      const msg = registrationFailureMessage(
        error?.response?.data?.code,
        t
      );
      setActionError(msg);
      toast.error(msg);
      await load();
    } finally {
      setRegistering(false);
    }
  };

  const handleStartVoiceVerification = async () => {
    if (!businessId) return;
    const entered = normalizeEnteredSignupPhone(enteredSignupPhone);
    if (!entered) {
      toast.error(t("whatsapp.settings.enteredPhoneRequired"));
      return;
    }
    try {
      setStartingVoiceVerification(true);
      const result = await startWhatsAppVoiceVerification(businessId, {
        source: "manual",
        telnyxDid: entered.e164,
        metaDisplayPhoneNumber: entered.e164,
      });
      setVoiceSession(result.session);
      try {
        await requestWhatsAppVoiceVerificationCode(businessId);
        toast.info(t("whatsapp.settings.voiceReadyCall"));
      } catch {
        toast.info(t("whatsapp.settings.voiceReadyRequest"));
      }
    } catch (error: any) {
      toast.error(
        getApiErrorMessage(error, t("whatsapp.settings.voiceStartFailed"))
      );
    } finally {
      setStartingVoiceVerification(false);
    }
  };

  const handleCopyVoiceOtp = async () => {
    if (!businessId || !voiceSession?.otpCode || !voiceSession.sessionId) return;
    try {
      await navigator.clipboard.writeText(voiceSession.otpCode);
      toast.success(t("whatsapp.settings.voiceCopied"));
      try {
        const result = await consumeWhatsAppVoiceOtp(
          businessId,
          voiceSession.sessionId
        );
        setVoiceSession(result.session);
      } catch {
        // Keep showing code if consume races with auto-verify.
      }
    } catch {
      toast.error(t("whatsapp.settings.voiceCopyFailed"));
    }
  };

  const handleRetryMetaVerify = async () => {
    if (!businessId || !voiceSession?.sessionId) return;
    try {
      const result = await submitWhatsAppVoiceVerificationCode(
        businessId,
        voiceSession.sessionId
      );
      if (result.session) setVoiceSession(result.session);
      toast.success(t("whatsapp.settings.voiceCodeSubmitted"));
    } catch (error: any) {
      toast.error(
        getApiErrorMessage(error, t("whatsapp.settings.voiceCodeSubmitFailed"))
      );
      try {
        const status = await getWhatsAppVoiceVerificationStatus(businessId);
        setVoiceSession(status.session);
      } catch {
        // ignore refresh failure
      }
    }
  };

  const handleDisconnect = async () => {
    if (!businessId) return;
    if (connection?.canDisconnect === false || connection?.isPlatformManagedConnection) {
      toast.error(t("whatsapp.settings.managedHostNoDisconnect"));
      return;
    }
    if (!window.confirm(t("whatsapp.settings.confirmDisconnect"))) return;
    try {
      setSaving(true);
      const status = await disconnectWhatsApp(businessId);
      setConnection(status);
      setApprovedTemplates([]);
      setRegisterPin("");
      toast.success(t("whatsapp.settings.disconnected"));
    } catch (error: any) {
      const code = error?.response?.data?.code;
      toast.error(
        code === "PLATFORM_MANAGED_CONNECTION_PROTECTED"
          ? t("whatsapp.settings.managedHostNoDisconnect")
          : error?.response?.data?.error || t("whatsapp.errors.disconnect")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!businessId || !testPhone.trim()) {
      toast.error(t("whatsapp.settings.testPhoneRequired"));
      return;
    }
    if (!testTemplateId) {
      toast.error(t("whatsapp.settings.testTemplateRequired"));
      return;
    }
    if (!testConsent) {
      toast.error(t("whatsapp.settings.consentRequired"));
      return;
    }
    if (!connection?.readyToSend) {
      toast.error(t("whatsapp.settings.registrationRequired"));
      return;
    }
    if (
      isInvistimoAdminBusiness(businessId) &&
      staging?.invistimoDialogCutover?.hostingMutationsLocked
    ) {
      toast.error(t("whatsapp.settings.invistimoDialogCutoverLocked"));
      return;
    }
    try {
      setTesting(true);
      const result = await sendWhatsAppTest(businessId, {
        phone: testPhone.trim(),
        name: t("whatsapp.settings.testName"),
        templateId: testTemplateId,
        consentConfirmed: true,
        variables: { "1": t("whatsapp.settings.testName") },
      });
      toast.success(
        t("whatsapp.settings.testSent", {
          id: result?.providerMessageId || "",
        })
      );
    } catch (error: any) {
      toast.error(
        error?.response?.data?.error || t("whatsapp.errors.testFailed")
      );
    } finally {
      setTesting(false);
    }
  };

  const handleValidateStaging = async () => {
    if (!businessId) return;
    try {
      setStagingBusy(true);
      const result = await validateWhatsAppStaging(businessId);
      setStaging((prev) =>
        prev
          ? {
              ...prev,
              pending: result.pending || prev.pending,
            }
          : prev
      );
      if (result.readyToActivate || result.success) {
        toast.success(t("whatsapp.settings.stagingValidateSuccess"));
        await load();
      } else {
        toast.error(t("whatsapp.settings.stagingValidateFailed"));
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.error ||
          t("whatsapp.settings.stagingValidateFailed")
      );
    } finally {
      setStagingBusy(false);
    }
  };

  const handleRegisterPendingPin = async () => {
    if (!businessId) return;
    const pin = pendingRegisterPin.replace(/\D/g, "").slice(0, 6);
    if (pin.length !== 6) {
      toast.error(t("whatsapp.settings.pinRequired"));
      return;
    }
    try {
      setStagingBusy(true);
      await registerPendingWhatsAppPhone(businessId, pin);
      setPendingRegisterPin("");
      toast.success(t("whatsapp.settings.stagingRegisterSuccess"));
      await load();
    } catch (error: any) {
      setPendingRegisterPin("");
      toast.error(
        error?.response?.data?.error ||
          t("whatsapp.settings.stagingRegisterFailed")
      );
      await load();
    } finally {
      setStagingBusy(false);
    }
  };

  const handleRetryPendingWebhook = async () => {
    if (!businessId) return;
    try {
      setStagingBusy(true);
      await retryPendingWhatsAppWebhook(businessId);
      toast.success(t("whatsapp.settings.stagingWebhookRetrySuccess"));
      await load();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.error ||
          t("whatsapp.settings.stagingWebhookRetryFailed")
      );
    } finally {
      setStagingBusy(false);
    }
  };

  const handleActivateStaging = async () => {
    if (!businessId || !staging?.pending) return;
    if (staging.invistimoDialogCutover?.hostingMutationsLocked) {
      toast.error(t("whatsapp.settings.invistimoDialogCutoverLocked"));
      return;
    }
    const pendingPhone = staging.pending.displayPhoneNumber || "";
    const livePhone =
      staging.live?.displayPhoneNumber || connection?.displayPhoneNumber || "";
    if (
      !window.confirm(t("whatsapp.settings.stagingActivateConfirm"))
    ) {
      return;
    }
    const typed = window.prompt(
      t("whatsapp.settings.stagingActivatePhonePrompt"),
      ""
    );
    const typedDigits = String(typed || "").replace(/\D/g, "");
    const pendingDigits = String(pendingPhone || "").replace(/\D/g, "");
    if (!typedDigits || typedDigits !== pendingDigits) {
      toast.error(t("whatsapp.settings.stagingActivateBlocked"));
      return;
    }
    const liveDigits = String(livePhone || "").replace(/\D/g, "");
    const samePhone =
      liveDigits &&
      pendingDigits &&
      (liveDigits === pendingDigits ||
        (liveDigits.length >= 10 &&
          pendingDigits.length >= 10 &&
          liveDigits.slice(-10) === pendingDigits.slice(-10)));
    const atRisk = Number(staging.templateImpact?.atRiskAutomationCount || 0);
    try {
      setStagingBusy(true);
      await activateWhatsAppStaging(businessId, {
        confirmLivePhone: livePhone,
        confirmPendingPhone: pendingPhone,
        confirmPhoneChange: !samePhone,
        confirmSamePhone: Boolean(samePhone),
        confirmTemplateImpact: atRisk > 0,
      });
      toast.success(t("whatsapp.settings.stagingActivateSuccess"));
      await load();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.error ||
          t("whatsapp.settings.stagingActivateBlocked")
      );
    } finally {
      setStagingBusy(false);
    }
  };

  const handleSaveInventory = async () => {
    if (!businessId || !isInvistimoAdminBusiness(businessId)) return;
    try {
      setInventoryBusy(true);
      const saved = await saveInvistimoWhatsAppInventory(businessId, {
        wabaId: inventoryDraft.wabaId,
        phoneNumberId: inventoryDraft.phoneNumberId,
        metaPortfolioId: inventoryDraft.metaPortfolioId,
        displayName: inventoryDraft.displayName,
        phoneStatus: inventoryDraft.phoneStatus,
        pinKnown: inventoryDraft.pinKnown,
        twoStepEnabled: inventoryDraft.twoStepEnabled,
        notes: inventoryDraft.notes,
      });
      setInventoryDraft(saved.inventory || inventoryDraft);
      toast.success(t("whatsapp.settings.invistimoInventorySaved"));
    } catch (error: any) {
      toast.error(
        error?.response?.data?.error ||
          t("whatsapp.settings.invistimoInventoryFailed")
      );
    } finally {
      setInventoryBusy(false);
    }
  };

  const handleInvistimoDryRun = async () => {
    if (!businessId || !isInvistimoAdminBusiness(businessId)) return;
    try {
      setDryRunBusy(true);
      const result = await runInvistimoWhatsAppDryRun(businessId, {});
      const collision = result?.numberCollision || {};
      setDryRunResult(
        [
          result?.dialogUntouched ? "Dialog untouched" : "Dialog risk",
          result?.liveSend ? "LIVE SEND" : "no live send",
          collision.distinct ? "numbers distinct" : "numbers overlap",
          `live ${collision.liveDisplayPhone || "—"}`,
          `dialog ${collision.dialogDisplayPhone || "—"}`,
        ].join(" · ")
      );
      toast.success(t("whatsapp.settings.invistimoDryRunSuccess"));
    } catch (error: any) {
      toast.error(
        error?.response?.data?.error ||
          t("whatsapp.settings.invistimoDryRunFailed")
      );
    } finally {
      setDryRunBusy(false);
    }
  };

  const handleDiscardStaging = async () => {
    if (!businessId) return;
    if (!window.confirm(t("whatsapp.settings.stagingDiscardConfirm"))) {
      return;
    }
    try {
      setStagingBusy(true);
      await discardWhatsAppStaging(businessId);
      toast.success(t("whatsapp.settings.stagingDiscardSuccess"));
      await load();
    } catch (error: any) {
      toast.error(error?.response?.data?.error || t("whatsapp.errors.loadSettings"));
    } finally {
      setStagingBusy(false);
    }
  };

  if (loading) {
    return (
      <div className={`${cardBase} flex items-center justify-center gap-2 p-10`}>
        <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
        <span className="text-sm font-semibold text-slate-600">
          {t("whatsapp.loading")}
        </span>
      </div>
    );
  }

  const tokenExpired =
    connection?.readiness === "token_expired" ||
    (Boolean(connection?.phoneNumberId) && connection?.tokenSendable === false);
  const linked = Boolean(connection?.connected) || tokenExpired;
  const isPlatformManaged = Boolean(connection?.isPlatformManagedConnection);
  const canDisconnect = connection?.canDisconnect !== false && !isPlatformManaged;
  const canConnectOwn =
    connection?.canConnectOwnNumber !== false &&
    !isPlatformManaged &&
    !isInvistimoShareTenant(businessId);
  const usingManagedWithoutPrivate =
    Boolean(connection?.usingManagedWithoutPrivate) && !isStandaloneApiAccount;
  const readyToSend = Boolean(connection?.readyToSend);
  const coexistenceEnabled = Boolean(
    connection?.embeddedSignup?.coexistenceEnabled
  );
  const coexistenceActive = Boolean(connection?.coexistence?.enabled);
  const needsRegistration = Boolean(
    linked &&
      !isPlatformManaged &&
      !readyToSend &&
      !coexistenceActive &&
      connection?.registrationStatus !== "registered"
  );
  const tone = readinessTone(connection);
  const statusTitle = tokenExpired
    ? t("whatsapp.settings.tokenExpiredTitle")
    : readyToSend
    ? t("whatsapp.settings.readyToSend")
    : connection?.registrationStatus === "failed"
      ? t("whatsapp.settings.registrationFailed")
      : needsRegistration
        ? t("whatsapp.settings.completeConnectionTitle")
        : linked
          ? t("whatsapp.hub.connected")
          : t("whatsapp.settings.disconnectedStatus");
  const statusHint = tokenExpired
    ? t("whatsapp.settings.tokenExpiredHint")
    : readyToSend
    ? t("whatsapp.settings.connectedHint")
    : connection?.registrationStatus === "failed"
      ? t("whatsapp.settings.registrationFailedHint")
      : needsRegistration
        ? t("whatsapp.settings.registrationRequiredHint")
        : linked
          ? t("whatsapp.settings.connectedHint")
          : t("whatsapp.settings.disconnectedHint");

  return (
    <div className="space-y-4" dir={getTextDirection(i18n.language)}>
    <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
      <section
        id="whatsapp-connection-settings"
        className={`${cardBase} p-4 sm:p-5`}
      >
        <h2 className="text-lg font-black text-slate-900">
          {t("whatsapp.settings.title")}
        </h2>
        <p className="mt-1 text-sm font-medium text-slate-500">
          {t("whatsapp.settings.subtitle")}
        </p>
        {isStandaloneApiAccount && businessId ? (
          <div className="mt-4">
            <WhatsAppExtraNumberCard businessId={businessId} connected={Boolean(linked)} />
          </div>
        ) : null}

        {/*
          INVISTIMO account-share must be visible while Bizuply still shows
          disconnected (360dialog remains the live sender). Do not gate this
          panel on connection.connected — that hid Stage 1 in production.
        */}
        {isInvistimoAdminBusiness(businessId) ? (
          <div className="mt-5">
            <WhatsAppInvistimoSharePanel businessId={businessId} />
            <div className="mt-4">
              <InvistimoCutoverReadinessPanel businessId={businessId} />
            </div>
          </div>
        ) : null}

        {!linked ? (
          <div className="mt-6 space-y-4">
            {usingManagedWithoutPrivate ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm font-medium text-emerald-900">
                <p className="font-black">
                  {t("whatsapp.settings.usingManagedTitle")}
                </p>
                <p className="mt-1 text-emerald-800">
                  {t("whatsapp.settings.usingManagedBody")}
                </p>
              </div>
            ) : isStandaloneApiAccount ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm font-medium text-emerald-900">
                <p className="font-black">
                  {t("whatsapp.settings.apiProductTitle")}
                </p>
                <p className="mt-1 text-emerald-800">
                  {t("whatsapp.settings.apiProductBody")}
                </p>
              </div>
            ) : null}
            <p className="text-sm font-medium text-slate-600">
              {usingManagedWithoutPrivate
                ? t("whatsapp.settings.connectOwnIntro")
                : t("whatsapp.settings.connectIntro")}
            </p>
            <ol className="grid gap-2 sm:grid-cols-3" aria-label={t("whatsapp.settings.wizardLabel")}>
              {[
                t("whatsapp.settings.wizardChoose"),
                t("whatsapp.settings.wizardMeta"),
                t("whatsapp.settings.wizardRegister"),
              ].map((label, index) => (
                <li
                  key={label}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                    index === 0
                      ? "border-[#c7d2fe] bg-[#eef2ff] text-[#1e3a8a]"
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  <span className="me-1">{index + 1}.</span>
                  {label}
                </li>
              ))}
            </ol>
            {canConnectOwn && coexistenceEnabled ? (
              <WhatsAppCoexistencePathPicker
                path={connectionPath}
                disabled={connecting}
                onChange={setConnectionPath}
                copy={{
                  cloudTitle: t("whatsapp.settings.coexistence.cloudTitle"),
                  cloudBody: t("whatsapp.settings.coexistence.cloudBody"),
                  appTitle: t("whatsapp.settings.coexistence.appTitle"),
                  appBody: t("whatsapp.settings.coexistence.appBody"),
                  limitsTitle: t("whatsapp.settings.coexistence.limitsTitle"),
                  limits: [
                    t("whatsapp.settings.coexistence.limitThroughput"),
                    t("whatsapp.settings.coexistence.limitHistory"),
                    t("whatsapp.settings.coexistence.limitGroups"),
                    t("whatsapp.settings.coexistence.limitBroadcasts"),
                    t("whatsapp.settings.coexistence.limitWindow"),
                    t("whatsapp.settings.coexistence.limitLinked"),
                    t("whatsapp.settings.coexistence.limitPrice"),
                  ],
                }}
              />
            ) : null}
            {canConnectOwn ? (
              <button
                type="button"
                className={btnPrimary}
                disabled={connecting}
                onClick={() => {
                  void handleConnect(
                    coexistenceEnabled ? connectionPath : "cloud_api"
                  );
                }}
              >
                {connecting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <PlugZap className="h-4 w-4" />
                )}
                {connecting
                  ? t("whatsapp.settings.connecting")
                  : coexistenceEnabled && connectionPath === "coexistence"
                    ? t("whatsapp.settings.coexistence.connectCta")
                    : usingManagedWithoutPrivate
                      ? t("whatsapp.settings.connectOwnCta")
                      : t("whatsapp.settings.connectCta")}
              </button>
            ) : (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                {isInvistimoShareTenant(businessId)
                  ? t("whatsapp.settings.invistimoShareGenericConnectBlocked")
                  : t("whatsapp.settings.managedHostNoConnectOwn")}
              </p>
            )}
            {actionInfo && (
              <p className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800">
                {actionInfo}
              </p>
            )}
            {actionError && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {actionError}
              </p>
            )}
            {!connection?.embeddedSignup?.ready && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                {t("whatsapp.settings.configMissing")}
              </p>
            )}
            {connection?.embeddedSignup?.ready &&
              !connection?.embeddedSignup?.encryptionReady && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                  {t("whatsapp.settings.encryptionMissing")}
                </p>
              )}
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {linked && !isPlatformManaged ? (
              <ol className="grid gap-2 sm:grid-cols-3">
                {[
                  {
                    key: "meta",
                    label: t("whatsapp.settings.registrationStepsMeta"),
                    done: true,
                  },
                  {
                    key: "register",
                    label: t("whatsapp.settings.registrationStepsRegister"),
                    done: !needsRegistration,
                  },
                  {
                    key: "ready",
                    label: t("whatsapp.settings.registrationStepsReady"),
                    done: readyToSend,
                  },
                ].map((step, index) => (
                  <li
                    key={step.key}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                      step.done
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-amber-200 bg-amber-50 text-amber-900"
                    }`}
                  >
                    <span className="me-1">{index + 1}.</span>
                    {step.label}
                  </li>
                ))}
              </ol>
            ) : null}
            {isPlatformManaged ? (
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-medium text-sky-950">
                <p className="font-black">
                  {t("whatsapp.settings.managedHostTitle")}
                </p>
                <p className="mt-1 text-sky-900">
                  {t("whatsapp.settings.managedHostBody")}
                </p>
              </div>
            ) : null}
            <div className={`rounded-xl border px-4 py-3 ${tone.box}`}>
              <div className="flex items-center gap-2">
                {readyToSend ? (
                  <CheckCircle2 className={`h-5 w-5 ${tone.icon}`} />
                ) : (
                  <ShieldAlert className={`h-5 w-5 ${tone.icon}`} />
                )}
                <p className={`text-sm font-black ${tone.title}`}>
                  {statusTitle}
                </p>
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="font-semibold text-slate-500">
                    {t("whatsapp.settings.accountName")}
                  </dt>
                  <dd className="font-bold text-slate-900">
                    {connection?.verifiedName ||
                      connection?.wabaName ||
                      "—"}
                  </dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="font-semibold text-slate-500">
                    {t("whatsapp.settings.displayPhone")}
                  </dt>
                  <dd className="font-bold text-slate-900" dir="ltr">
                    {connection?.displayPhoneNumber || "—"}
                  </dd>
                </div>
                {connection?.phonePlatformStatus ? (
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="font-semibold text-slate-500">
                      {t("whatsapp.settings.phoneStatus")}
                    </dt>
                    <dd className="font-bold text-slate-900" dir="ltr">
                      {connection.phonePlatformStatus}
                    </dd>
                  </div>
                ) : null}
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="font-semibold text-slate-500">
                    {t("whatsapp.settings.connectedAt")}
                  </dt>
                  <dd className="font-bold text-slate-900">
                    {connection?.connectedAt
                      ? new Date(connection.connectedAt).toLocaleString()
                      : "—"}
                  </dd>
                </div>
              </dl>
            </div>
            {coexistenceActive ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950">
                  <p className="font-black">
                    {t("whatsapp.settings.coexistence.connectedTitle")}
                  </p>
                  <p className="mt-1 text-xs font-medium">
                    {t("whatsapp.settings.coexistence.connectedBody")}
                  </p>
                  <p className="mt-2 text-xs font-semibold" dir="ltr">
                    {t("whatsapp.settings.coexistence.syncContacts")}:{" "}
                    {connection?.coexistence?.contactsSyncStatus || "—"}
                    {" · "}
                    {t("whatsapp.settings.coexistence.syncHistory")}:{" "}
                    {connection?.coexistence?.historySyncStatus || "—"}
                    {typeof connection?.coexistence?.historyProgress === "number"
                      ? ` · ${connection.coexistence.historyProgress}%`
                      : ""}
                  </p>
                  {connection?.coexistence?.contactsSyncError ||
                  connection?.coexistence?.historySyncError ? (
                    <div className="mt-2 space-y-1 text-xs font-semibold text-rose-700">
                      {connection.coexistence.contactsSyncError ? (
                        <p>
                          {t("whatsapp.settings.coexistence.syncContacts")}:{" "}
                          {connection.coexistence.contactsSyncError}
                        </p>
                      ) : null}
                      {connection.coexistence.historySyncError ? (
                        <p>
                          {t("whatsapp.settings.coexistence.syncHistory")}:{" "}
                          {connection.coexistence.historySyncError}
                        </p>
                      ) : null}
                      {Number(connection.coexistence.contactsGraphCode) === 135000 ||
                      Number(connection.coexistence.historyGraphCode) === 135000 ||
                      /\b135000\b/.test(
                        `${connection.coexistence.contactsSyncError || ""} ${
                          connection.coexistence.historySyncError || ""
                        }`
                      ) ? (
                        <p className="font-medium">
                          {t("whatsapp.settings.coexistence.syncRefused")}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
                {connection?.coexistence?.importAvailable ? (
                  <WhatsAppCoexistenceImportCard
                    contactsStatus={connection.coexistence.contactsSyncStatus}
                    historyStatus={connection.coexistence.historySyncStatus}
                    copy={{
                      title: t("whatsapp.settings.coexistence.importTitle"),
                      body: t("whatsapp.settings.coexistence.importBody"),
                      contacts: t("whatsapp.settings.coexistence.importContacts"),
                      history: t("whatsapp.settings.coexistence.importHistory"),
                      approve: t("whatsapp.settings.coexistence.importApprove"),
                      decline: t("whatsapp.settings.coexistence.importDecline"),
                      note: t("whatsapp.settings.coexistence.importNote"),
                      busy: t("whatsapp.settings.coexistence.importBusy"),
                    }}
                    onSubmit={async (choice) => {
                      if (!businessId) return;
                      const status = await requestWhatsAppCoexistenceImport(
                        businessId,
                        choice
                      );
                      setConnection(status);
                    }}
                  />
                ) : null}
              </div>
            ) : null}

            {needsRegistration ? (
              <div
                id="whatsapp-complete-registration"
                className="rounded-xl border border-amber-200 bg-white px-4 py-3"
              >
                <p className="text-sm font-black text-slate-900">
                  {t("whatsapp.settings.completeConnectionTitle")}
                </p>
                <label className="mt-2 block text-sm font-black text-slate-900">
                  {t("whatsapp.settings.completeRegistrationTitle")}
                </label>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {t("whatsapp.settings.completeRegistrationHint")}
                </p>
                {String(connection?.codeVerificationStatus || "").toUpperCase() ===
                "EXPIRED" ? (
                  <p className="mt-2 text-xs font-semibold text-amber-800">
                    {t("whatsapp.settings.ownershipExpiredHint")}
                  </p>
                ) : null}
                <input
                  className={`${inputBase} mt-3 tracking-[0.35em]`}
                  type="password"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={registerPin}
                  onChange={(e) =>
                    setRegisterPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="••••••"
                  dir="ltr"
                  aria-label={t("whatsapp.settings.completeRegistrationTitle")}
                />
                <button
                  type="button"
                  className={`${btnPrimary} mt-3`}
                  disabled={registering || registerPin.replace(/\D/g, "").length !== 6}
                  onClick={() => {
                    void handleRegister();
                  }}
                >
                  {registering ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldAlert className="h-4 w-4" />
                  )}
                  {registering
                    ? t("whatsapp.settings.registering")
                    : t("whatsapp.settings.completeRegistrationCta")}
                </button>
              </div>
            ) : null}

            {needsRegistration &&
            String(connection?.codeVerificationStatus || "").toUpperCase() !==
              "VERIFIED" ? (
              <div className="rounded-xl border border-sky-200 bg-sky-50/60 px-4 py-3">
                <div className="flex items-center gap-2">
                  <PhoneCall className="h-4 w-4 text-sky-700" />
                  <p className="text-sm font-black text-slate-900">
                    {t("whatsapp.settings.voiceTitle")}
                  </p>
                </div>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  {t("whatsapp.settings.voiceHint")}
                </p>
                {voiceSession?.otpAvailable && voiceSession.otpCode ? (
                  <div className="mt-3 space-y-2">
                    <button
                      type="button"
                      className="w-full rounded-lg bg-white px-3 py-2 text-center font-mono text-2xl font-black tracking-[0.3em] text-slate-900"
                      dir="ltr"
                      aria-label={t("whatsapp.settings.voiceCopyAria")}
                      onClick={() => {
                        void handleCopyVoiceOtp();
                      }}
                    >
                      {voiceSession.otpCode}
                    </button>
                    {voiceSession.metaVerifyStatus === "verified" ? (
                      <p className="text-xs font-bold text-emerald-800">
                        {t("whatsapp.settings.voiceSubmitted")}
                      </p>
                    ) : null}
                    {voiceSession.metaVerifyStatus === "failed" ? (
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-rose-700">
                          {voiceSession.metaVerifyError ||
                            t("whatsapp.settings.voiceSubmitFailed")}
                        </p>
                        <button
                          type="button"
                          className={btnSecondary}
                          onClick={() => {
                            void handleRetryMetaVerify();
                          }}
                        >
                          {t("whatsapp.settings.voiceRetry")}
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : voiceSession ? (
                  <p className="mt-3 text-xs font-bold text-sky-800">
                    {voiceSessionStatusLabel(voiceSession, t)}
                  </p>
                ) : null}
                {voiceSession?.metaVerifyStatus ? (
                  <p className="mt-2 text-[11px] font-semibold text-slate-500">
                    {t("whatsapp.settings.voiceMetaVerify", {
                      status: voiceSession.metaVerifyStatus,
                    })}
                    {voiceSession.metaVerifyError
                      ? ` — ${voiceSession.metaVerifyError}`
                      : ""}
                  </p>
                ) : null}
                <button
                  type="button"
                  className={`${btnSecondary} mt-3`}
                  disabled={
                    startingVoiceVerification ||
                    Boolean(
                      voiceSession &&
                        ["waiting_for_call", "call_received", "answered", "capturing"].includes(
                          voiceSession.status
                        )
                    )
                  }
                  onClick={() => {
                    void handleStartVoiceVerification();
                  }}
                >
                  {startingVoiceVerification ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <PhoneCall className="h-4 w-4" />
                  )}
                  {t("whatsapp.settings.voiceStart")}
                </button>
              </div>
            ) : null}

            {isInvistimoAdminBusiness(businessId) ||
            staging?.invistimoDialogCutover ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-950">
                <p className="font-semibold">
                  {t("whatsapp.settings.invistimoDialogCutoverTitle")}
                </p>
                <p className="mt-1">
                  {t("whatsapp.settings.invistimoDialogCutoverBody", {
                    phone:
                      staging?.invistimoDialogCutover?.target?.display ||
                      "+972 51 595 3390",
                  })}
                </p>
                <p className="mt-2 text-xs font-medium" dir="ltr">
                  Live: {invistimoMigration?.live?.displayPhoneNumber || connection?.displayPhoneNumber || "—"}
                  {" · "}
                  Dialog: +972 51 595 3390
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <label className="text-xs font-semibold">
                    {t("whatsapp.settings.invistimoWabaId")}
                    <input
                      className={`${inputBase} mt-1`}
                      dir="ltr"
                      inputMode="numeric"
                      value={inventoryDraft.wabaId || ""}
                      onChange={(e) =>
                        setInventoryDraft((prev) => ({
                          ...prev,
                          wabaId: e.target.value.replace(/\D/g, "").slice(0, 32),
                        }))
                      }
                    />
                  </label>
                  <label className="text-xs font-semibold">
                    {t("whatsapp.settings.invistimoPhoneNumberId")}
                    <input
                      className={`${inputBase} mt-1`}
                      dir="ltr"
                      inputMode="numeric"
                      value={inventoryDraft.phoneNumberId || ""}
                      onChange={(e) =>
                        setInventoryDraft((prev) => ({
                          ...prev,
                          phoneNumberId: e.target.value.replace(/\D/g, "").slice(0, 32),
                        }))
                      }
                    />
                  </label>
                  <label className="text-xs font-semibold">
                    {t("whatsapp.settings.invistimoPortfolioId")}
                    <input
                      className={`${inputBase} mt-1`}
                      dir="ltr"
                      inputMode="numeric"
                      value={inventoryDraft.metaPortfolioId || ""}
                      onChange={(e) =>
                        setInventoryDraft((prev) => ({
                          ...prev,
                          metaPortfolioId: e.target.value.replace(/\D/g, "").slice(0, 32),
                        }))
                      }
                    />
                  </label>
                  <label className="text-xs font-semibold">
                    {t("whatsapp.settings.invistimoPinKnown")}
                    <select
                      className={`${inputBase} mt-1`}
                      value={
                        inventoryDraft.pinKnown === true
                          ? "yes"
                          : inventoryDraft.pinKnown === false
                            ? "no"
                            : ""
                      }
                      onChange={(e) =>
                        setInventoryDraft((prev) => ({
                          ...prev,
                          pinKnown:
                            e.target.value === "yes"
                              ? true
                              : e.target.value === "no"
                                ? false
                                : null,
                        }))
                      }
                    >
                      <option value="">{t("whatsapp.settings.invistimoUnset")}</option>
                      <option value="yes">{t("whatsapp.settings.invistimoYes")}</option>
                      <option value="no">{t("whatsapp.settings.invistimoNo")}</option>
                    </select>
                  </label>
                </div>
                <p className="mt-2 text-xs text-amber-900">
                  {t("whatsapp.settings.invistimoInventoryHint")}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={btnPrimary}
                    disabled={inventoryBusy}
                    onClick={() => {
                      void handleSaveInventory();
                    }}
                  >
                    {inventoryBusy
                      ? t("whatsapp.settings.invistimoInventorySaving")
                      : t("whatsapp.settings.invistimoInventorySave")}
                  </button>
                  <button
                    type="button"
                    className={btnSecondary}
                    disabled={dryRunBusy}
                    onClick={() => {
                      void handleInvistimoDryRun();
                    }}
                  >
                    {dryRunBusy
                      ? t("whatsapp.settings.invistimoDryRunRunning")
                      : t("whatsapp.settings.invistimoDryRun")}
                  </button>
                </div>
                {dryRunResult ? (
                  <p className="mt-2 text-xs font-medium" dir="ltr">
                    {dryRunResult}
                  </p>
                ) : null}
              </div>
            ) : null}

            {staging?.pending ? (
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3">
                <p className="text-sm font-black text-sky-950">
                  {t("whatsapp.settings.stagingTitle")}
                </p>
                <p className="mt-1 text-xs font-medium text-sky-800">
                  {t("whatsapp.settings.stagingSubtitle")}
                </p>
                <dl className="mt-3 grid gap-2 text-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="font-semibold text-slate-500">
                      {t("whatsapp.settings.stagingLiveLabel")}
                    </dt>
                    <dd className="font-bold text-slate-900" dir="ltr">
                      {staging.live?.displayPhoneNumber ||
                        connection?.displayPhoneNumber ||
                        "—"}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="font-semibold text-slate-500">
                      {t("whatsapp.settings.stagingPendingLabel")}
                    </dt>
                    <dd className="font-bold text-slate-900" dir="ltr">
                      {staging.pending.displayPhoneNumber ||
                        staging.pending.phoneNumberId ||
                        "—"}
                    </dd>
                  </div>
                </dl>
                <ul className="mt-3 space-y-1 text-xs font-medium text-slate-800">
                  <li>
                    {t("whatsapp.settings.stagingCheckEs")}:{" "}
                    {staging.pending.checklist?.embeddedSignupCompleted
                      ? t("whatsapp.settings.stagingCheckOk")
                      : t("whatsapp.settings.stagingCheckPending")}
                  </li>
                  <li>
                    {t("whatsapp.settings.stagingCheckToken")}:{" "}
                    {staging.pending.checklist?.tokenValid
                      ? t("whatsapp.settings.stagingCheckOk")
                      : t("whatsapp.settings.stagingCheckPending")}
                  </li>
                  <li>
                    {t("whatsapp.settings.stagingCheckPhoneWaba")}:{" "}
                    {staging.pending.checklist?.phoneWabaVerified
                      ? t("whatsapp.settings.stagingCheckOk")
                      : t("whatsapp.settings.stagingCheckPending")}
                  </li>
                  <li>
                    {t("whatsapp.settings.stagingCheckRegistration")}:{" "}
                    {staging.pending.checklist?.registration?.registered
                      ? t("whatsapp.settings.stagingCheckRegistered")
                      : staging.pending.checklist?.registration?.failed
                        ? t("whatsapp.settings.stagingCheckFailed")
                        : t("whatsapp.settings.stagingCheckRequired")}
                  </li>
                  <li>
                    {t("whatsapp.settings.stagingCheckWebhook")}:{" "}
                    {staging.pending.checklist?.webhook?.subscribed
                      ? t("whatsapp.settings.stagingCheckOk")
                      : t("whatsapp.settings.stagingCheckFailed")}
                  </li>
                  <li>
                    {t("whatsapp.settings.stagingCheckTemplates")}:{" "}
                    {staging.pending.checklist?.templates?.synced
                      ? t("whatsapp.settings.stagingCheckOk")
                      : staging.pending.checklist?.templates?.warning
                        ? t("whatsapp.settings.stagingCheckWarning")
                        : t("whatsapp.settings.stagingCheckPending")}
                  </li>
                  <li>
                    {t("whatsapp.settings.stagingCheckValidation")}:{" "}
                    {staging.pending.checklist?.validationReady
                      ? t("whatsapp.settings.stagingCheckReady")
                      : staging.pending.checklist?.validationFailed
                        ? t("whatsapp.settings.stagingCheckFailed")
                        : t("whatsapp.settings.stagingCheckPending")}
                  </li>
                  <li className="font-black text-amber-900">
                    {t("whatsapp.settings.stagingCheckActivation")}:{" "}
                    {t("whatsapp.settings.stagingCheckNotPerformed")}
                  </li>
                </ul>
                <p className="mt-2 text-xs font-semibold text-sky-900">
                  {t("whatsapp.settings.stagingRemainsActive")}
                </p>

                {staging.pending.registrationPinRequired ? (
                  <div className="mt-3 rounded-lg border border-amber-200 bg-white px-3 py-3">
                    <p className="text-sm font-black text-amber-950">
                      {t("whatsapp.settings.stagingPinRequiredTitle")}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-600">
                      {t("whatsapp.settings.stagingPinRequiredHint")}
                    </p>
                    <input
                      className={`${inputBase} mt-2 tracking-[0.35em]`}
                      type="password"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={pendingRegisterPin}
                      disabled={
                        stagingBusy ||
                        Boolean(staging.pending.registrationPinLocked) ||
                        Boolean(
                          staging.invistimoDialogCutover?.hostingMutationsLocked
                        )
                      }
                      onChange={(e) =>
                        setPendingRegisterPin(
                          e.target.value.replace(/\D/g, "").slice(0, 6)
                        )
                      }
                      placeholder="••••••"
                      dir="ltr"
                    />
                    <button
                      type="button"
                      className={`${btnPrimary} mt-2`}
                      disabled={
                        stagingBusy ||
                        pendingRegisterPin.length !== 6 ||
                        Boolean(staging.pending.registrationPinLocked) ||
                        Boolean(
                          staging.invistimoDialogCutover?.hostingMutationsLocked
                        )
                      }
                      onClick={() => {
                        void handleRegisterPendingPin();
                      }}
                    >
                      {t("whatsapp.settings.stagingRegisterCta")}
                    </button>
                  </div>
                ) : null}

                {Number(staging.templateImpact?.atRiskAutomationCount || 0) >
                0 ? (
                  <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
                    <p>
                      {t("whatsapp.settings.stagingTemplateImpact", {
                        count: staging.templateImpact?.atRiskAutomationCount,
                      })}
                    </p>
                    <p className="mt-1">
                      {t("whatsapp.settings.stagingTemplateImpactHint")}
                    </p>
                  </div>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={btnPrimary}
                    disabled={stagingBusy}
                    onClick={() => {
                      void handleValidateStaging();
                    }}
                  >
                    {stagingBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : null}
                    {stagingBusy
                      ? t("whatsapp.settings.stagingValidating")
                      : t("whatsapp.settings.stagingValidate")}
                  </button>
                  {!staging.pending.webhookSubscribed ? (
                    <button
                      type="button"
                      className={btnSecondary}
                      disabled={
                        stagingBusy ||
                        Boolean(
                          staging.invistimoDialogCutover?.hostingMutationsLocked
                        )
                      }
                      onClick={() => {
                        void handleRetryPendingWebhook();
                      }}
                    >
                      {t("whatsapp.settings.stagingRetryWebhook")}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className={btnPrimary}
                    disabled={
                      stagingBusy ||
                      staging.pending.status !== "ready_to_activate" ||
                      Boolean(
                        staging.invistimoDialogCutover?.hostingMutationsLocked
                      )
                    }
                    onClick={() => {
                      void handleActivateStaging();
                    }}
                  >
                    {stagingBusy
                      ? t("whatsapp.settings.stagingActivating")
                      : t("whatsapp.settings.stagingActivate")}
                  </button>
                  <button
                    type="button"
                    className={btnSecondary}
                    disabled={stagingBusy}
                    onClick={() => {
                      void handleDiscardStaging();
                    }}
                  >
                    {t("whatsapp.settings.stagingDiscard")}
                  </button>
                </div>
              </div>
            ) : null}

            {linked && businessId ? (
              <div className="rounded-xl border border-sky-100 bg-sky-50/70 px-4 py-3 text-sm font-semibold text-sky-900">
                {t("whatsapp.hub.apiMovedHint")}
              </div>
            ) : null}

            <div className="flex flex-wrap gap-2">
              {canConnectOwn ? (
                <button
                  type="button"
                  className={btnPrimary}
                  disabled={connecting}
                  onClick={() => {
                    void handleConnect();
                  }}
                >
                  {connecting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  {t("whatsapp.settings.reconnect")}
                </button>
              ) : null}
              {canDisconnect ? (
                <button
                  type="button"
                  className={btnSecondary}
                  disabled={saving}
                  onClick={handleDisconnect}
                >
                  <Unplug className="h-4 w-4" />
                  {t("whatsapp.settings.disconnect")}
                </button>
              ) : isPlatformManaged ? (
                <p className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
                  {t("whatsapp.settings.managedHostNoDisconnect")}
                </p>
              ) : null}
            </div>
          </div>
        )}

        {(actionError || connection?.registrationErrorCode) && (
          <p className="mt-4 rounded-xl border border-rose-100 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            {actionError ||
              registrationFailureMessage(connection?.registrationErrorCode, t)}
          </p>
        )}
      </section>

      <div className="space-y-4">
        <section className={`${cardBase} p-4 sm:p-5`}>
          <div className="flex items-center gap-2">
            {readyToSend ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-amber-600" />
            )}
            <h3 className="text-base font-black text-slate-900">
              {statusTitle}
            </h3>
          </div>
          <p className="mt-2 text-sm font-medium text-slate-500">{statusHint}</p>
          {linked && (connection?.readinessChecks || []).length > 0 ? (
            <ul className="mt-3 space-y-1.5">
              <li className="text-xs font-black text-slate-700">
                {t("whatsapp.settings.readinessTitle")}
              </li>
              {(connection?.readinessChecks || []).map((check) => (
                <li
                  key={check.key}
                  className={`text-xs font-semibold ${
                    check.ok ? "text-emerald-700" : "text-amber-800"
                  }`}
                >
                  {check.ok ? "✓" : "•"}{" "}
                  {t(`whatsapp.settings.check.${check.key}`, check.key)}
                  {typeof check.count === "number" ? ` (${check.count})` : ""}
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        <section className={`${cardBase} p-4 sm:p-5`}>
          <h3 className="text-base font-black text-slate-900">
            {t("whatsapp.settings.testTitle")}
          </h3>
          <p className="mt-1 text-sm font-medium text-slate-500">
            {t("whatsapp.settings.testSubtitle")}
          </p>
          <select
            className={`${inputBase} mt-3`}
            value={testTemplateId}
            disabled={!readyToSend}
            onChange={(e) => setTestTemplateId(e.target.value)}
          >
            {approvedTemplates.length === 0 && (
              <option value="">
                {t("whatsapp.settings.noApprovedTemplates")}
              </option>
            )}
            {approvedTemplates.map((tpl) => (
              <option key={tpl._id} value={tpl._id}>
                {tpl.name} ({tpl.language}) · {tpl.metaStatus}
              </option>
            ))}
          </select>
          <input
            className={`${inputBase} mt-3`}
            value={testPhone}
            disabled={!readyToSend}
            onChange={(e) => setTestPhone(e.target.value)}
            placeholder="050-0000000"
          />
          <label className="mt-3 flex items-start gap-2 text-xs font-semibold text-slate-600">
            <input
              type="checkbox"
              className="mt-0.5 accent-emerald-600"
              checked={testConsent}
              disabled={!readyToSend}
              onChange={(e) => setTestConsent(e.target.checked)}
            />
            <span>{t("whatsapp.settings.consentLabel")}</span>
          </label>
          <button
            type="button"
            className={`${btnPrimary} mt-3 w-full`}
            disabled={
              testing ||
              !readyToSend ||
              !testTemplateId ||
              !testConsent ||
              !testPhone.trim()
            }
            onClick={handleTest}
          >
            {testing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <PlugZap className="h-4 w-4" />
            )}
            {t("whatsapp.settings.sendTest")}
          </button>
        </section>

        <section className={`${cardBase} p-4 sm:p-5`}>
          <h3 className="text-base font-black text-slate-900">
            {t("whatsapp.settings.helpTitle")}
          </h3>
          <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm font-medium text-slate-600">
            <li>{t("whatsapp.settings.help1")}</li>
            <li>{t("whatsapp.settings.help2")}</li>
            <li>{t("whatsapp.settings.help3")}</li>
          </ol>
        </section>
      </div>
    </div>
    </div>
  );
}
