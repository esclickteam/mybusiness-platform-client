import React, { useEffect, useMemo, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";
import { ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useAuth } from "../../context/AuthContext";
import { isGuidedDemoActive } from "../../guidedDemo/sessionStore";
import { DEMO_ACTION_TOAST_CONTAINER } from "../../guidedDemo/demoToast";
import GuidedDemoResetControl from "../../guidedDemo/GuidedDemoResetControl";
import LanguageSwitcher from "../../components/LanguageSwitcher";
import { getTextDirection, isRtlLanguage } from "../../i18n/localeUtils";
import { BusinessServicesProvider } from "@context/BusinessServicesContext";
import { AiProvider } from "../../context/AiContext";
import API from "../../api";
import {
  clearLastDashboardRoute,
  saveLastDashboardRoute,
} from "../../utils/dashboardRoutePersistence";
import {
  normalizeBusinessId,
  rewriteDashboardTargetForBusiness,
} from "../../utils/notificationNavigation";
import { useDashboardBusinessId } from "../../hooks/useDashboardBusinessId";
import { BizDialogHost } from "../../components/ui/bizDialog";
import {
  clearAdminActiveBusinessId,
  setAdminActiveBusinessId,
} from "../../utils/adminTenant";
import AdminWorkspaceModeSwitch from "../../components/AdminWorkspaceModeSwitch";
import {
  fetchBizuplyWorkspace,
  isBizuplyWorkspaceBusinessId,
  setBizuplyWorkspaceMode,
} from "../../utils/bizuplyWorkspace";
import { ensurePushSubscription, listenForPushSubscriptionChange } from "../../utils/push";
import { clearManagedBusinessContext } from "../../lib/partnerManagedContext";
import { refreshAccessTokenOnce } from "../../utils/tokenRefresh";
import {
  applyPartnerFavicon,
  brandingFromUser,
  hidesBizuplyChrome,
  partnerFacingLogo,
  partnerFacingName,
} from "../../lib/partnerBranding";
import {
  INVISTIMO_ADMIN_LABEL,
  isInvistimoAdminBusiness,
  workspaceDisplayName,
} from "../../utils/invistimoAdmin";

import FacebookStyleNotifications from "../../components/FacebookStyleNotifications";
import BusinessWorkspaceNav from "../../components/BusinessWorkspaceNav";
import { isWhatsAppApiPortalUser, loginPathForBrowser } from "../../utils/whatsappApiPortal";
import { isDashboardPathAllowed } from "../../utils/moduleAccess";
import { isEvently360WhatsappWorkspace } from "../../lib/evently360Workspace";
import UpgradeRequired from "../../components/UpgradeRequired";
import BizuplyLoader from "../../components/ui/BizuplyLoader";

/* ============================
   Types
============================ */

type AuthUser = {
  userId?: string;
  name?: string;
  email?: string;
  role?: string;
  partnerBranding?: {
    whiteLabelEnabled?: boolean;
    logoUrl?: string;
    brandName?: string;
    faviconUrl?: string;
    partnerId?: string | null;
  } | null;

  businessId?: string;
  businessName?: string;

  hasPaid?: boolean;
  paymentStatus?: string;
  subscriptionPlan?: "trial" | "monthly" | "yearly" | string;

  trialStartedAt?: string | Date | null;
  trialEndsAt?: string | Date | null;
  trialDaysLeft?: number;
  isTrialEndingToday?: boolean;

  isSubscriptionValid?: boolean;

  isEarlyBirdActive?: boolean;
  earlyBirdUsed?: boolean;
  earlyBirdModalSeenAt?: string | null;
  earlyBirdExpiresAt?: string | Date | null;

  impersonatorRole?: "admin" | "marketer" | string | null;
  managedBusinessId?: string | null;
  managedBusinessName?: string | null;
  partnerName?: string | null;
  partnerId?: string | null;
  workspaceMode?: "own" | "client" | "demo" | null;
  enabledModules?: string[] | null;
  isShowcaseDemo?: boolean;
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  logout?: () => Promise<void> | void;
  isImpersonating?: boolean;
  socket?: {
    connected: boolean;
    emit: (event: string, ...args: unknown[]) => void;
    on: (event: string, handler: (...args: unknown[]) => void) => void;
    off: (event: string, handler?: (...args: unknown[]) => void) => void;
  } | null;
  loginWithToken?: (
    userFromServer: unknown,
    accessToken: string,
    options?: { skipRedirect?: boolean }
  ) => void;
};

type UnreadCountResponse = {
  count?: number;
};

type UnreadCountUpdatePayload = {
  count?: number;
};

const SIDEBAR_WIDTH_EXPANDED = 260;
const SIDEBAR_WIDTH_COLLAPSED = 72;
const SIDEBAR_COLLAPSED_STORAGE_KEY = "bizuply-sidebar-collapsed";
const MOBILE_BREAKPOINT = 768;

function isBrowser() {
  return typeof window !== "undefined";
}

function getIsMobile() {
  if (!isBrowser()) return false;
  return window.innerWidth <= MOBILE_BREAKPOINT;
}

function getInitialSidebarCollapsed() {
  if (!isBrowser()) return false;
  return localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === "true";
}

/* ============================
   Website / Template Fullscreen
============================ */

function isWebsiteFullScreenRoute(pathname: string, search: string) {
  const path = String(pathname || "").toLowerCase();
  const query = String(search || "").toLowerCase();
  const full = `${path}${query}`;

  const params = new URLSearchParams(search || "");

  const template =
    params.get("template") ||
    params.get("templateId") ||
    params.get("templateid");

  /*
    תופס נתיבים כמו:
    /business/:businessId/dashboard/website?template=adion
    /business/:businessId/dashboard/website?templateId=adion
  */
  const isWebsiteTemplateEditor =
    path.includes("/dashboard/website") && Boolean(template);

  const isWebsiteSitesEditor =
    path.includes("/dashboard/website/sites/") && path.includes("/edit");

  /*
    תופס Preview/View/Edit של כל תבנית:
    /business/:businessId/dashboard/website/templates/adion/preview
    /business/:businessId/dashboard/website/templates/xxx/preview
    /business/:businessId/dashboard/website/templates/xxx/view
    /business/:businessId/dashboard/website/templates/xxx/edit
    /business/:businessId/dashboard/website/templates/xxx/editor
  */
  const isAnyTemplatePreview =
    path.includes("/dashboard/website/templates/") &&
    (path.includes("/preview") ||
      path.includes("/view") ||
      path.includes("/edit") ||
      path.includes("/editor"));

  /*
    תופס כל עורך/סטודיו/בילדר עתידי
  */
  const isAnyStudioEditor =
    path.includes("/dashboard/website") &&
    (query.includes("template=") ||
      query.includes("templateid=") ||
      query.includes("mode=edit") ||
      query.includes("editor=true") ||
      full.includes("website-studio") ||
      full.includes("site-builder") ||
      full.includes("visual-editor") ||
      full.includes("build-website") ||
      full.includes("buildwebsite") ||
      full.includes("/studio"));

  return Boolean(
    isWebsiteTemplateEditor ||
      isAnyTemplatePreview ||
      isAnyStudioEditor ||
      isWebsiteSitesEditor
  );
}

export default function BusinessDashboardLayout() {
  const { user, loading, logout, isImpersonating, loginWithToken, socket } =
    useAuth() as AuthContextValue;
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const businessId = useDashboardBusinessId();
  const isAdmin = user?.role === "admin";
  const apiPortal = isWhatsAppApiPortalUser(user);
  const layoutDir = getTextDirection(i18n.language);
  const isRtl = isRtlLanguage(i18n.language);
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const partnerBranding = brandingFromUser(user, host);
  const partnerLogo = partnerFacingLogo(partnerBranding, host);
  const partnerName = partnerFacingName(partnerBranding, host);
  const hideBizuplyChrome = hidesBizuplyChrome(partnerBranding, host);
  const isInvistimoAdmin = isInvistimoAdminBusiness(
    businessId || user?.businessId
  );
  const workspaceLabel = workspaceDisplayName({
    businessId: businessId || user?.businessId,
    businessName: user?.businessName,
    fallbackName: user?.name,
  });

  useEffect(() => {
    applyPartnerFavicon(
      hideBizuplyChrome
        ? partnerBranding?.faviconUrl || partnerBranding?.stored?.faviconUrl || ""
        : ""
    );
    return () => applyPartnerFavicon("");
  }, [
    hideBizuplyChrome,
    partnerBranding?.faviconUrl,
    partnerBranding?.stored?.faviconUrl,
  ]);

  const sidebarRef = useRef<HTMLElement | null>(null);

  const [messagesCount, setMessagesCount] = useState<number>(0);
  const [isMobile, setIsMobile] = useState<boolean>(() => getIsMobile());
  const [showSidebar, setShowSidebar] = useState<boolean>(() => !getIsMobile());
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() =>
    getInitialSidebarCollapsed()
  );
  const [exitingImpersonation, setExitingImpersonation] = useState(false);

  const sidebarWidth =
    !isMobile && sidebarCollapsed
      ? SIDEBAR_WIDTH_COLLAPSED
      : SIDEBAR_WIDTH_EXPANDED;

  const isWebsiteFullScreen = useMemo(() => {
    return isWebsiteFullScreenRoute(location.pathname, location.search);
  }, [location.pathname, location.search]);

  const moduleUpgrade =
    !apiPortal &&
    Boolean(
      (user as { planLimited?: boolean; automationsAccessible?: boolean } | null)
        ?.planLimited ||
        (user as { automationsAccessible?: boolean } | null)?.automationsAccessible ===
          false
    ) &&
    !isDashboardPathAllowed(
      location.pathname,
      (user as { enabledModules?: string[] | null } | null)?.enabledModules,
      {
        automationsAccessible: (
          user as { automationsAccessible?: boolean } | null
        )?.automationsAccessible,
        whatsappOnlyWorkspace: isEvently360WhatsappWorkspace(businessId, user),
      }
    );

  useEffect(() => {
    if (isAdmin && businessId) {
      setAdminActiveBusinessId(businessId);
    }
  }, [isAdmin, businessId]);

  const [bizuplyWorkspaceActive, setBizuplyWorkspaceActive] = useState(() =>
    Boolean(isAdmin && businessId && isBizuplyWorkspaceBusinessId(businessId))
  );

  useEffect(() => {
    if (!isAdmin || !businessId) {
      setBizuplyWorkspaceActive(false);
      return;
    }
    if (isBizuplyWorkspaceBusinessId(businessId)) {
      setBizuplyWorkspaceMode("workspace");
      setBizuplyWorkspaceActive(true);
      return;
    }
    let cancelled = false;
    fetchBizuplyWorkspace()
      .then((context) => {
        if (cancelled) return;
        const active = context.businessId === businessId;
        if (active) setBizuplyWorkspaceMode("workspace");
        setBizuplyWorkspaceActive(active);
      })
      .catch(() => {
        if (!cancelled) setBizuplyWorkspaceActive(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin, businessId]);

  // Re-bind Web Push to the active business when permission is already granted.
  useEffect(() => {
    if (!businessId) return;
    void ensurePushSubscription();
  }, [businessId]);

  useEffect(() => listenForPushSubscriptionChange(), []);

  /* ============================
     Persist current dashboard route (survives refresh)
  ============================ */

  useEffect(() => {
    if (!businessId) return;
    if (isWebsiteFullScreen) return;

    saveLastDashboardRoute(businessId, location.pathname, location.search);
  }, [businessId, location.pathname, location.search, isWebsiteFullScreen]);

  useEffect(() => {
    const handleNotificationNavigate = (event: Event) => {
      const url = (event as CustomEvent<{ url?: string }>).detail?.url;
      const currentBusinessId = normalizeBusinessId(businessId);

      if (!url || !currentBusinessId) return;

      navigate(
        rewriteDashboardTargetForBusiness(url, currentBusinessId),
        { replace: false }
      );
    };

    window.addEventListener(
      "bizuply:notification-navigate",
      handleNotificationNavigate
    );

    return () => {
      window.removeEventListener(
        "bizuply:notification-navigate",
        handleNotificationNavigate
      );
    };
  }, [navigate, businessId]);

  /* ============================
     Unread Messages
  ============================ */

  useEffect(() => {
    if (!businessId || !socket) return;

    API.get<UnreadCountResponse>("/chat/unread-count")
      .then((res) => {
        setMessagesCount(res.data?.count || 0);
      })
      .catch(() => {
        setMessagesCount(0);
      });

    socket.emit("joinRoom", `business-${businessId}`);
    socket.emit("joinBusinessRoom", businessId);

    const handleUnreadCountUpdate = (data: UnreadCountUpdatePayload) => {
      setMessagesCount(data?.count || 0);
    };

    socket.on("unreadCountUpdate", handleUnreadCountUpdate);

    return () => {
      socket.off("unreadCountUpdate", handleUnreadCountUpdate);
      socket.emit("leaveRoom", `business-${businessId}`);
    };
  }, [businessId, socket]);

  /* ============================
     Resize Handler
  ============================ */

  useEffect(() => {
    const onResize = () => {
      const mobile = getIsMobile();

      setIsMobile(mobile);

      if (
        isWebsiteFullScreenRoute(
          window.location.pathname,
          window.location.search
        )
      ) {
        setShowSidebar(false);
        return;
      }

      setShowSidebar(!mobile);
    };

    window.addEventListener("resize", onResize);
    onResize();

    return () => {
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    if (isWebsiteFullScreen) {
      setShowSidebar(false);
      return;
    }

    setShowSidebar(!isMobile);
  }, [isWebsiteFullScreen, isMobile]);

  /*
    כשהעורך/preview פתוח במסך מלא,
    מונע גלילה של הדשבורד מאחורה.
  */
  useEffect(() => {
    if (!isWebsiteFullScreen) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [isWebsiteFullScreen]);

  /* ============================
     Logout
  ============================ */

  const handleLogout = async () => {
    try {
      if (businessId) {
        clearLastDashboardRoute(businessId);
      } else {
        clearLastDashboardRoute();
      }

      clearAdminActiveBusinessId();
      // logout() clears auth socket and navigates to /login
      await logout?.();
    } catch {
      navigate(loginPathForBrowser(), { replace: true });
    }
  };

  const handleBackToAdmin = () => {
    clearAdminActiveBusinessId();
    navigate("/admin/users", { replace: false });
  };

  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed((value) => {
      const next = !value;
      if (isBrowser()) {
        localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, String(next));
      }
      return next;
    });
  };

  const impersonatorRole =
    user?.impersonatorRole ||
    (typeof localStorage !== "undefined"
      ? localStorage.getItem("impersonatorRole")
      : null) ||
    "admin";
  const isMarketerImpersonation = impersonatorRole === "marketer";
  const isPartnerManaged =
    user?.role === "partner" &&
    Boolean(
      user?.managedBusinessId ||
        (typeof localStorage !== "undefined" &&
          localStorage.getItem("managedBusinessId"))
    );
  const managedBusinessName =
    user?.managedBusinessName ||
    (typeof localStorage !== "undefined"
      ? localStorage.getItem("managedBusinessName")
      : "") ||
    user?.name ||
    "";
  const partnerDisplayName =
    user?.partnerName ||
    (typeof localStorage !== "undefined"
      ? localStorage.getItem("partnerDisplayName")
      : "") ||
    user?.name ||
    "";
  const showTopBanner = Boolean(isImpersonating || isPartnerManaged);

  const handleExitImpersonation = async () => {
    if (exitingImpersonation) return;
    setExitingImpersonation(true);

    try {
      const endpoint = isPartnerManaged
        ? "/partner/managed-context/exit"
        : isMarketerImpersonation
          ? "/marketer/exit-impersonation"
          : "/admin/exit-impersonation";
      const { data } = await API.post(endpoint);
      loginWithToken?.(data.user, data.token, { skipRedirect: true });
      localStorage.removeItem("impersonatedBy");
      localStorage.removeItem("impersonatorRole");
      clearManagedBusinessContext();
      const redirectTo =
        isPartnerManaged
          ? "/partner/dashboard"
          : data.user?.redirectUrl ||
            (isMarketerImpersonation
              ? "/marketer/dashboard"
              : "/admin/dashboard");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      console.error("Exit managed context / impersonation failed:", err);
      if (isPartnerManaged) {
        clearManagedBusinessContext();
        try {
          const newToken = await refreshAccessTokenOnce();
          if (newToken) {
            loginWithToken?.(
              {
                ...(user || {}),
                role: "partner",
                businessId: null,
                managedBusinessId: null,
                managedBusinessName: null,
                impersonatedBy: null,
                impersonatorRole: null,
                redirectUrl: "/partner/dashboard",
              },
              newToken,
              { skipRedirect: true }
            );
          }
        } catch {
          /* still leave the managed UI */
        }
        navigate("/partner/dashboard", { replace: true });
        return;
      }
      alert(
        t(
          isMarketerImpersonation
            ? "layout.exitMarketerImpersonationError"
            : "layout.exitImpersonationError"
        )
      );
    } finally {
      setExitingImpersonation(false);
    }
  };

  if (loading) {
    return <BizuplyLoader fullScreen />;
  }

  return (
    <BusinessServicesProvider>
      <AiProvider>
        <div
          dir={layoutDir}
          className="bx-shell min-h-screen w-full bg-[#F5F7FB] text-[#111932]"
        >
          <BizDialogHost />
          {showTopBanner ? (
            <div className="fixed inset-x-0 top-0 z-[60] flex flex-wrap items-center justify-between gap-3 border-b border-amber-300 bg-amber-50 px-4 py-3 text-amber-950 md:px-6">
              <div className="text-start">
                {isPartnerManaged ? (
                  <>
                    <strong className="block text-sm font-black">
                      {t("layout.partnerImpersonationText", {
                        name: managedBusinessName,
                      })}
                    </strong>
                    <span className="block text-xs font-bold text-amber-900/70">
                      {t("layout.partnerManagedPartnerLine", {
                        name: partnerDisplayName,
                      })}
                    </span>
                    <span className="block text-xs font-bold text-amber-900/70">
                      {t("layout.partnerWorkspaceMode", {
                        mode: t(
                          user?.workspaceMode === "own"
                            ? "partnerWorkspace.modeOwn"
                            : user?.workspaceMode === "demo"
                              ? "partnerWorkspace.modeDemo"
                              : "partnerWorkspace.modeClient"
                        ),
                      })}
                    </span>
                    {user?.isShowcaseDemo ? (
                      <span className="mt-1 block text-xs font-bold text-amber-900">
                        {t("layout.showcaseDemoSafeLine")}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <>
                    <strong className="block text-sm font-black">
                      {t(
                        isMarketerImpersonation
                          ? "layout.marketerImpersonationTitle"
                          : "layout.adminImpersonationTitle",
                        {
                          name: user?.businessName || user?.name || "",
                        }
                      )}
                    </strong>
                    <span className="block text-xs font-bold text-amber-900/70">
                      {t(
                        isMarketerImpersonation
                          ? "layout.marketerImpersonationText"
                          : "layout.adminImpersonationText",
                        {
                          name: user?.businessName || user?.name || "",
                        }
                      )}
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                disabled={exitingImpersonation}
                onClick={handleExitImpersonation}
                className="rounded-none border border-amber-200/80 bg-gradient-to-l from-amber-100 via-orange-50 to-white px-4 py-2.5 text-xs font-black text-black transition hover:from-amber-200/80 hover:via-orange-50 hover:to-white disabled:opacity-60"
              >
                {exitingImpersonation
                  ? t("layout.returning")
                  : isPartnerManaged
                    ? t("layout.backToPartner")
                    : t(
                        isMarketerImpersonation
                          ? "layout.backToMarketer"
                          : "layout.backToAdmin"
                      )}
              </button>
            </div>
          ) : null}
          {!isWebsiteFullScreen && isMobile && showSidebar && (
            <button
              type="button"
              aria-label={t("common.closeMenu")}
              onClick={() => setShowSidebar(false)}
              className="fixed inset-0 z-40 bg-[#111932]/40"
            />
          )}

          {!isWebsiteFullScreen && (!isMobile || showSidebar) && (
            <aside
              ref={sidebarRef}
              className={`
                fixed z-50 flex flex-col overflow-hidden
                border-[#E0E6F0] bg-white
                shadow-[1px_0_0_rgba(17,25,50,0.04)]
                transition-[width,transform] duration-300 ease-in-out
                ${isRtl ? "right-0 border-l" : "left-0 border-r"}
                ${
                  isMobile
                    ? showSidebar
                      ? "translate-x-0"
                      : isRtl
                        ? "translate-x-full"
                        : "-translate-x-full"
                    : "translate-x-0"
                }
              `}
              style={{
                top: showTopBanner ? 56 : 0,
                height: showTopBanner ? "calc(100vh - 56px)" : "100vh",
                width: isMobile ? SIDEBAR_WIDTH_EXPANDED : sidebarWidth,
              }}
            >
              <div
                className={`
                  relative flex shrink-0 items-center border-b border-[#E0E6F0]
                  bg-white
                  ${
                    sidebarCollapsed && !isMobile
                      ? "h-[76px] flex-col justify-center gap-1.5 px-2"
                      : "h-[72px] justify-between gap-2 px-3"
                  }
                `}
              >
                <div
                  className={`
                    flex items-center justify-center overflow-hidden
                    ${sidebarCollapsed && !isMobile ? "h-10 w-10" : "h-full min-w-0 flex-1"}
                  `}
                >
                  {partnerLogo ? (
                    <img
                      src={partnerLogo}
                      alt={partnerName || ""}
                      className={`
                      object-contain
                      ${
                        sidebarCollapsed && !isMobile
                          ? "h-10 w-10"
                          : "h-11 w-auto max-w-full"
                      }
                    `}
                    />
                  ) : hideBizuplyChrome && partnerName ? (
                    <span className="text-lg font-black tracking-tight text-slate-900">
                      {partnerName}
                    </span>
                  ) : isInvistimoAdmin ? (
                    <span
                      className={`font-black tracking-tight text-slate-900 ${
                        sidebarCollapsed && !isMobile
                          ? "text-[10px] leading-tight text-center"
                          : "text-base"
                      }`}
                    >
                      {INVISTIMO_ADMIN_LABEL}
                    </span>
                  ) : hideBizuplyChrome ? null : (
                    <img
                      src={sidebarCollapsed && !isMobile ? "/brand/mark.png" : "/bizuply logo.png"}
                      alt="BizUply Logo"
                      className={`
                      object-contain
                      ${
                        sidebarCollapsed && !isMobile
                          ? "h-10 w-10"
                          : "h-14 w-auto max-w-[210px]"
                      }
                    `}
                    />
                  )}
                </div>

                {!isMobile && (
                  <button
                    type="button"
                    onClick={toggleSidebarCollapsed}
                    aria-label={
                      sidebarCollapsed
                        ? t("businessNav.expandSidebar", "Expand sidebar")
                        : t("businessNav.collapseSidebar", "Collapse sidebar")
                    }
                    className="
                      flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px]
                      border border-[#E0E6F0] bg-white text-[#111932]
                      transition hover:border-[#2541F5] hover:text-[#2541F5]
                    "
                  >
                    {sidebarCollapsed ? (
                      isRtl ? (
                        <ChevronLeft size={16} strokeWidth={2.5} />
                      ) : (
                        <ChevronRight size={16} strokeWidth={2.5} />
                      )
                    ) : isRtl ? (
                      <ChevronRight size={16} strokeWidth={2.5} />
                    ) : (
                      <ChevronLeft size={16} strokeWidth={2.5} />
                    )}
                  </button>
                )}
              </div>

              <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-2 py-3">
                <BusinessWorkspaceNav
                  collapsed={!isMobile && sidebarCollapsed}
                  onNavigate={() => {
                    if (isMobile) {
                      setShowSidebar(false);
                    }
                  }}
                />
              </div>

              {isMobile && (
                <div className="border-t border-[#e7e3f5] bg-white p-4">
                  <div className="mb-3 truncate text-sm font-semibold text-slate-800">
                    {workspaceLabel || user?.businessName || user?.name}
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="
                      w-full rounded-none border border-[#e7e3f5] bg-white
                      px-4 py-3 text-sm font-semibold text-slate-700
                      transition hover:border-sky-200 hover:bg-white
                    "
                  >
                    {t("common.logOut")}
                  </button>
                </div>
              )}
            </aside>
          )}

          {!isWebsiteFullScreen && isAdmin && (
            <div
              className={`
                fixed top-0 z-[35] flex items-center justify-between
                gap-3 border-b border-[#E0E6F0] bg-white px-4 text-sm text-[#111932]
                ${bizuplyWorkspaceActive ? "h-12" : "h-10"}
              `}
              style={{
                left: isMobile ? 0 : isRtl ? 0 : sidebarWidth,
                right: isMobile ? 0 : isRtl ? sidebarWidth : 0,
              }}
            >
              <span className="truncate font-semibold">
                {bizuplyWorkspaceActive
                  ? "סביבת העבודה של Bizuply"
                  : t("layout.adminBarTitle")}
              </span>
              {bizuplyWorkspaceActive ? (
                <AdminWorkspaceModeSwitch
                  variant="business"
                  systemLabel="ניהול המערכת"
                  workspaceLabel="סביבת העבודה של Bizuply"
                />
              ) : (
                <button
                  type="button"
                  onClick={handleBackToAdmin}
                  className="
                    shrink-0 rounded-[6px] border border-[#E0E6F0] bg-[#F5F7FB] px-3 py-1 text-xs font-semibold text-[#111932]
                    transition hover:border-[#2541F5] hover:text-[#2541F5]
                  "
                >
                  {t("layout.backToAdmin")}
                </button>
              )}
            </div>
          )}

          {!isWebsiteFullScreen && (
            <header
              className="
                fixed z-30 flex h-14 items-center justify-between
                border-b border-[#E0E6F0] bg-white px-4
                transition-all duration-300 lg:px-6
              "
              style={{
                top: showTopBanner ? 56 : isAdmin ? (bizuplyWorkspaceActive ? 48 : 40) : 0,
                insetInlineStart: isMobile ? 0 : sidebarWidth,
                insetInlineEnd: 0,
              }}
            >
              <div className="flex min-w-0 items-center gap-3">
                {isMobile && (
                  <button
                    type="button"
                    aria-label={t("common.openMenu")}
                    onClick={() => setShowSidebar((value) => !value)}
                    className="
                      flex h-10 w-10 items-center justify-center rounded-none
                      border border-[#e7e3f5] bg-white text-[#111932]
                      shadow-sm transition hover:bg-slate-50
                    "
                  >
                    {showSidebar ? <FaTimes /> : <FaBars />}
                  </button>
                )}

                {isGuidedDemoActive() ? (
                    <span className="rounded-[6px] bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-[#2541F5]">
                    {t("leftover.guided.demoBadge", "DEMO")}
                  </span>
                ) : null}
                <GuidedDemoResetControl />
                {apiPortal ? (
                  <span
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-[#E0E6F0] bg-[#F5F7FB] px-2.5 py-1 text-xs font-black text-[#111932]"
                    data-testid="wa-api-portal-badge"
                  >
                    <MessageCircle size={14} aria-hidden />
                    {t("whatsappApiPortal.productName")}
                  </span>
                ) : null}
                <div className="hidden min-w-0 sm:block">
                  <span className="block truncate text-sm font-semibold tracking-[-0.01em] text-[#111932]">
                    {isInvistimoAdmin
                      ? INVISTIMO_ADMIN_LABEL
                      : t("common.hello", {
                          name: user?.businessName || user?.name || "",
                        })}
                  </span>
                  {isAdmin && (
                    <span className="ms-2 rounded-[6px] bg-[#EEF2FF] px-2 py-0.5 text-xs font-bold text-[#2541F5]">
                      {t("common.admin")}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <LanguageSwitcher />
                <div className="relative">
                  <FacebookStyleNotifications />
                </div>

                {!isMobile && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="
                      rounded-[6px] border border-[#E0E6F0] bg-white px-3 py-2
                      text-sm font-semibold text-[#111932] transition
                      hover:border-[#2541F5] hover:text-[#2541F5]
                    "
                  >
                    {t("common.logOut")}
                  </button>
                )}
              </div>
            </header>
          )}

          <main
            className={[
              "min-h-screen w-full max-w-none overflow-x-hidden bg-[#F5F7FB] transition-[padding] duration-300",
              isWebsiteFullScreen
                ? showTopBanner
                  ? "pt-14"
                  : "pt-0"
                : isAdmin
                  ? bizuplyWorkspaceActive
                    ? "pt-[104px]"
                    : "pt-24"
                  : showTopBanner
                    ? "pt-[112px]"
                    : "pt-14",
              // Lets the last portal actions scroll clear of the floating assistant launcher.
              apiPortal && !isWebsiteFullScreen ? "pb-28" : "",
            ].join(" ")}
            data-testid="business-dashboard-main"
            style={
              isWebsiteFullScreen || isMobile
                ? undefined
                : { paddingInlineStart: sidebarWidth }
            }
          >
            <div
              className={
                isWebsiteFullScreen
                  ? "min-h-screen w-full max-w-none"
                  : "min-h-[calc(100vh-64px)] w-full max-w-none"
              }
            >
              {moduleUpgrade ? (
                <UpgradeRequired
                  businessId={businessId || user?.businessId || ""}
                  variant={
                    location.pathname.includes("/dashboard/website")
                      ? "website"
                      : "default"
                  }
                />
              ) : (
                <Outlet />
              )}
            </div>
          </main>
          <ToastContainer
            position="top-center"
            autoClose={4000}
            newestOnTop
            closeOnClick
            pauseOnHover
            theme="colored"
            style={{
              position: "fixed",
              top: "16px",
              left: "50%",
              right: "auto",
              width: "min(480px, calc(100vw - 32px))",
              transform: "translateX(-50%)",
              zIndex: 2147483647,
            }}
          />
          <ToastContainer
            containerId={DEMO_ACTION_TOAST_CONTAINER}
            position="top-center"
            autoClose={4000}
            newestOnTop
            closeOnClick
            pauseOnHover
            theme="colored"
            style={{
              position: "fixed",
              top: "16px",
              left: "50%",
              right: "auto",
              width: "min(480px, calc(100vw - 32px))",
              transform: "translateX(-50%)",
              zIndex: 2147483646,
            }}
          />
        </div>
      </AiProvider>
    </BusinessServicesProvider>
  );
}