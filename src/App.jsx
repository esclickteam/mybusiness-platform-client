import React, { Suspense, lazy, useEffect, useLayoutEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import i18n, { ensureRouteLocale } from "./i18n/i18n";
import { getHtmlLang, getTextDirection } from "./i18n/localeUtils";
import {
  clearHomeDocumentPaint,
  isHomePaintPath,
} from "./lib/clearHomeDocumentPaint";
import { showPlatformAccessibilityWidget } from "./lib/platformAccessibility";
import { isRegisterPath } from "./lib/localePathCore.mjs";

import AdminPushPermissionBanner from "./components/AdminPushPermissionBanner";
const PreLoginBot = lazy(() => import("./components/PreLoginBot"));
const SupportChatWidget = lazy(() => import("./components/SupportChatWidget"));
const AccessibilityWidget = lazy(() => import("./components/site-plugins/accessibility/AccessibilityWidget"));
import PlatformConsentBanner from "./components/tracking/PlatformConsentBanner";
import PublicContentAnalytics from "./components/tracking/PublicContentAnalytics";
const AdminSoftphoneHost = lazy(() => import("./components/AdminSoftphoneHost"));
const AdminShell = lazy(() => import("./pages/admin/shell/AdminShell"));
const StaffSoftphoneHost = lazy(() => import("./components/staff/StaffSoftphoneHost"));
import Header from "./components/Header";
import Footer from "./components/Footer";
const ComplianceScannerPage = lazy(() => import("./pages/public/ComplianceScannerPage"));
const ComplianceDemoPage = lazy(() => import("./pages/public/ComplianceDemoPage"));
const WebsiteScanPage = lazy(() => import("./pages/public/WebsiteScanPage").then((mod) => ({ default: mod.WebsiteScanPage })));
const SearchVisibilityMarketing = lazy(() => import("./pages/searchVisibility/SearchVisibilityMarketing"));
const AiVisibilityProductPage = lazy(() => import("./pages/product/AiVisibilityProductPage"));
const SearchVisibilityApp = lazy(() => import("./pages/searchVisibility/SearchVisibilityApp"));
const SearchVisibilityAdminPage = lazy(() => import("./pages/admin/SearchVisibilityAdminPage"));
const SecurityScannerMarketing = lazy(() => import("./pages/public/SecurityScannerMarketing"));
const ComplianceAccountPage = lazy(() => import("./pages/public/WebsiteScanPage").then((mod) => ({ default: mod.ComplianceAccountPage })));
import ProtectedRoute from "./components/ProtectedRoute";
import RetiredBusinessModule from "./components/RetiredBusinessModule";
import InvistimoAdminRedirect from "./components/InvistimoAdminRedirect";
import { partnerHostAllowsPath } from "./lib/partnerHost.mjs";
import { isBizuplyTravelHost } from "./lib/travelHost.mjs";
import { isGeoIntelHost } from "./lib/geoHost.mjs";
import { isGlobalPartnersHost } from "./lib/partnersHost.mjs";
import { shouldRenderWhatsAppLanding } from "./lib/whatsappHost.mjs";
import RedirectIfPartnerHost from "./pages/public/RedirectIfPartnerHost";
import { usePartnerHostBranding } from "./hooks/usePartnerHostBranding";
/* Home is eager so the purple SSR shell never drops into a Suspense null gap. */
import HomeExperiencePreview from "./pages/HomeExperiencePreview";
import PartnerHostHome from "./pages/public/PartnerHostHome";
const BusinessDashboardRoutes = lazyWithRetry(() =>
  import("./pages/business/BusinessDashboardRoutes")
);
const SaasStudioEntry = lazy(() => import("./pages/saas/SaasStudioEntry"));
const BusinessChatPage = lazy(() => import("./components/BusinessChatPage"));
const PublicVisualSiteRenderer = lazyWithPreload(() =>
  import("./components/site-builder/public/PublicVisualSiteRenderer")
);

import { useAuth } from "./context/AuthContext";
import { adminSoftphoneAllowed } from "./utils/softphoneAccess";
async function loadPush() {
  return import("./utils/push");
}
import { canUseBusinessPushContext } from "./utils/pushBusinessContext";
import { LoginSkeleton } from "./components/LoginSkeleton";
import { LoginFormSkeleton } from "./components/auth/LoginFormSkeleton";
const AdminWithdrawalsPage = lazy(() =>
  import("./pages/admin/AdminWithdrawalsPage")
);

import { AiProvider } from "./context/AiContext";
const AiModal = lazy(() => import("./components/AiModal"));
import { NotificationsProvider } from "./context/NotificationsContext";

import AffiliateAutoLogin from "./components/AffiliateAutoLogin";
const AffiliateDashboardPage = lazy(() =>
  import("./pages/business/dashboardPages/AffiliateDashboardPage")
);
import Unsubscribe from "./pages/Unsubscribe";
import EarlyBirdRedirect from "./components/EarlyBirdRedirect";
import { resolveBusinessDashboardPath } from "./utils/dashboardRoutePersistence";
import { businessNoAccessPath, WHATSAPP_API_LOGIN_PATH } from "./utils/whatsappApiPortal";
import { lazyWithPreload } from "./utils/lazyWithPreload";
import { clearChunkReloadFlag, lazyWithRetry } from "./utils/lazyWithRetry";
import {
  getPublicSiteDomain,
  isPublicCustomerSiteHost,
} from "./utils/publicSiteHost";
import {
  findStoredPortalTokenHint,
  getSitePortalToken,
} from "./utils/sitePortalSession";
import BizuplyLoader from "./components/ui/BizuplyLoader";
import PublicSiteLoader from "./components/ui/PublicSiteLoader";
import LazyRouteBoundary from "./components/LazyRouteBoundary";
const GuidedDemoHost = lazy(() => import("./guidedDemo/GuidedDemoHost"));
const SitePortalGate = lazy(() =>
  import("./components/site-builder/public/SitePortalGate")
);

const StoreProductsPage = lazy(() =>
  import("./components/store/StoreProductsPage")
);

/* Standalone, isolated site preview embedded via <iframe> on My Sites cards */
const EmbedSitePreviewPage = lazy(() =>
  import("./pages/EmbedSitePreviewPage")
);
const EmbedTemplatePreviewPage = lazy(() =>
  import("./pages/EmbedTemplatePreviewPage")
);

/* Public Pages */
const BizuplyEarlyAccessLanding = lazy(() =>
  import("./pages/BizuplyEarlyAccessLanding")
);
const About = lazy(() => import("./pages/About"));
const CrmProductPage = lazy(() => import("./pages/product/CrmProductPage"));
const CollaborationsProductPage = lazy(() =>
  import("./pages/product/CollaborationsProductPage")
);
const WebsiteProductPage = lazy(() =>
  import("./pages/product/WebsiteProductPage")
);
const AppointmentsProductPage = lazy(() =>
  import("./pages/product/AppointmentsProductPage")
);
const AutomationsProductPage = lazy(() =>
  import("./pages/product/AutomationsProductPage")
);
const MetaCampaignsProductPage = lazy(() =>
  import("./pages/product/MetaCampaignsProductPage")
);
const GuidesIndexPage = lazy(() =>
  import("./pages/public/GuidesPage").then((mod) => ({ default: mod.GuidesIndexPage }))
);
const GuideArticlePage = lazy(() =>
  import("./pages/public/GuidesPage").then((mod) => ({ default: mod.GuideArticlePage }))
);
const ResourceHubPage = lazy(() =>
  import("./pages/public/KnowledgeCenter").then((mod) => ({ default: mod.ResourceHubPage }))
);
const GlossaryPage = lazy(() =>
  import("./pages/public/KnowledgeCenter").then((mod) => ({ default: mod.GlossaryPage }))
);
const TemplatesPage = lazy(() =>
  import("./pages/public/KnowledgeCenter").then((mod) => ({ default: mod.TemplatesPage }))
);
const CompareIndexPage = lazy(() =>
  import("./pages/public/KnowledgeCenter").then((mod) => ({ default: mod.CompareIndexPage }))
);
const CompareArticlePage = lazy(() =>
  import("./pages/public/KnowledgeCenter").then((mod) => ({ default: mod.CompareArticlePage }))
);
const LearningPathsPage = lazy(() =>
  import("./pages/public/KnowledgeCenter").then((mod) => ({ default: mod.LearningPathsPage }))
);
const PublishedArticlePage = lazy(() =>
  import("./pages/public/KnowledgeCenter").then((mod) => ({ default: mod.PublishedArticlePage }))
);
const AdminKnowledgePage = lazy(() => import("./pages/admin/AdminKnowledge"));
const AcademyWorkspace = lazy(() => import("./pages/admin/academy/AcademyWorkspace"));
const ContentAnalyticsPage = lazy(() => import("./pages/admin/contentAnalytics/ContentAnalyticsPage"));
const AgentsProductPage = lazy(() =>
  import("./pages/product/AgentsProductPage")
);
const WhatsAppApiProductPage = lazy(() =>
  import("./pages/product/WhatsAppApiProductPage")
);
const SearchBusinesses = lazy(() => import("./pages/SearchBusinesses"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const Pricing = lazy(() => import("./pages/business/Pricing"));
const MetaLeadAdsBannerPreview = lazy(() =>
  import("./pages/business/dashboardPages/crmpages/MetaLeadAdsBannerPreview")
);
const Checkout = lazy(() => import("./pages/Checkout"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Accessibility = lazy(() => import("./pages/Accessibility"));
const Terms = lazy(() => import("./pages/Terms"));
const LegalAnnex = lazy(() => import("./pages/LegalAnnex"));
const Contact = lazy(() => import("./pages/Contact"));
const BusinessSupport = lazy(() => import("./pages/BusinessSupport"));
const BusinessOverview = lazy(() => import("./pages/business/Business"));
const BusinessesList = lazy(() => import("./pages/BusinessesList"));
const QuickJobsBoard = lazy(() => import("./pages/QuickJobsBoard"));
const QuickJobForm = lazy(() => import("./pages/QuickJobForm"));
const Login = lazy(() => import("./pages/Login"));
const OAuthLinkConfirm = lazy(() => import("./pages/OAuthLinkConfirm"));
const CheckoutReturn = lazy(() => import("./pages/CheckoutReturn"));
const HelpKnowledgePreview = import.meta.env.MODE === "development"
  ? lazy(() => import("./pages/help/HelpKnowledgePreview"))
  : null;
const LoginSketches = lazy(() => import("./pages/login-sketches/LoginSketches"));
const MobileDemoSketch = lazy(() => import("./pages/mobile-demo-sketch/MobileDemoSketch"));
const DemoDirectionSketches = lazy(() => import("./pages/mobile-demo-sketch/DemoDirectionSketches"));
const DemoUxSketches = lazy(() => import("./pages/mobile-demo-sketch/DemoUxSketches"));
const SiteWindowSketches = lazy(() => import("./pages/mobile-demo-sketch/SiteWindowSketches"));
const WhatsAppApiLoginPage = lazy(() => import("./pages/whatsappApi/WhatsAppApiLoginPage"));
const AiAutomationTemplatesVisualPage = import.meta.env.DEV
  ? lazy(() => import("./pages/dev/AiAutomationTemplatesVisualPage"))
  : null;
const WhatsAppHubVisualQaPage = import.meta.env.DEV
  ? lazy(() => import("./pages/dev/WhatsAppHubVisualQaPage"))
  : null;
const AdminWhatsAppInboxVisualQaPage = import.meta.env.DEV
  ? lazy(() => import("./pages/dev/AdminWhatsAppInboxVisualQaPage"))
  : null;
const DetailedTargetingVisualQaPage = import.meta.env.DEV
  ? lazy(() => import("./pages/dev/DetailedTargetingVisualQaPage"))
  : null;
const HomeMomentLabPage = import.meta.env.DEV
  ? lazy(() => import("./pages/dev/HomeMomentLab"))
  : null;
const WebsiteInviteAcceptPage = lazy(() =>
  import("./pages/WebsiteInviteAcceptPage")
);
const GuidedDemoRedeemPage = lazy(() => import("./pages/GuidedDemoRedeemPage"));
const PublicSalesProposalPage = lazy(() => import("./pages/PublicSalesProposalPage"));
const Register = lazy(() => import("./pages/Register"));
const CrmOfferPage = lazy(() => import("./pages/offer/CrmOfferPage"));
const SaasMarketplacePage = lazy(() => import("./pages/saas/SaasMarketplacePage"));
const SaasPublicSite = lazy(() => import("./pages/saas/SaasPublicSite"));
const SaasProductPage = lazy(() => import("./pages/saas/SaasProductPage"));
const SaasTemplateDemoPage = lazy(() => import("./pages/saas/SaasTemplateDemoPage"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const ChangePassword = lazy(() => import("./pages/ChangePassword"));
const StaffLogin = lazy(() => import("./pages/StaffLogin"));

const ClientDashboard = lazy(() => import("./pages/client/ClientDashboard"));
const OrdersPage = lazy(() => import("./pages/client/OrdersPage"));

const StaffDashboard = lazy(() => import("./pages/staff/StaffDashboard"));
const StaffCreateUser = lazy(() => import("./pages/staff/StaffCreateUser"));
const WorkSession = lazy(() => import("./pages/staff/WorkSession"));
const PhoneProfile = lazy(() => import("./pages/staff/PhoneProfile"));
const MyTasks = lazy(() => import("./pages/staff/MyTasks"));
const MySales = lazy(() => import("./pages/staff/MySales"));

const ManagerDashboard = lazy(() => import("./pages/manager/ManagerDashboard"));

/* Admin Pages */
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminClubPage = lazy(() => import("./pages/admin/AdminClubPage"));
const AdminEarlyAccess = lazy(() => import("./pages/admin/AdminEarlyAccess"));
const AdminSaasHome = lazy(() => import("./pages/admin/saas/AdminSaasHome"));
const AdminSaasSystems = lazy(() => import("./pages/admin/saas/AdminSaasSystems"));
const AdminSaasMarketplace = lazy(() => import("./pages/admin/AdminSaasMarketplace"));
const AdminSaasControlCenter = lazy(() => import("./pages/admin/AdminSaasControlCenter"));
const AdminManagedWhatsApp = lazy(
  () => import("./pages/admin/AdminManagedWhatsApp")
);
const AdminLogs = lazy(() => import("./pages/admin/AdminLogs"));
const ComplianceScansAdminPage = lazy(() => import("./pages/admin/ComplianceScansAdminPage"));
const ComplianceScanDetailPage = lazy(() => import("./pages/admin/ComplianceScanDetailPage"));
const SecurityScannerAdminPage = lazy(() => import("./pages/admin/SecurityScannerAdminPage"));
const AdminAiUsage = lazy(() => import("./pages/admin/AdminAiUsage"));
const AdminGeoIntel = lazy(() => import("./pages/admin/geoIntel/AdminGeoIntel"));
const AdminGlobalPartners = lazy(() =>
  import("./pages/admin/globalPartners/AdminGlobalPartners")
);
const GeoStagingPreview = lazy(() =>
  import("./pages/admin/geoIntel/GeoStagingPreview")
);
const KeywordResearchDevPreview = import.meta.env.DEV
  ? lazy(() => import("./pages/admin/geoIntel/KeywordResearchDevPreview"))
  : null;
const AdminPlans = lazy(() => import("./pages/admin/AdminPlans"));
const AdminStripeBilling = lazy(() => import("./pages/admin/AdminStripeBilling"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminLegalProfile = lazy(() => import("./pages/admin/AdminLegalProfile"));
const AdminSubPartnerPricing = lazy(() => import("./pages/admin/AdminSubPartnerPricing"));
const PartnerAgreementSign = lazy(() => import("./pages/sign/PartnerAgreementSign"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminCreateUser = lazy(() => import("./pages/admin/AdminCreateUser"));
const AdminSaasTenants = lazy(() => import("./pages/admin/AdminSaasTenants"));
const AdminSaasDeals = lazy(() => import("./pages/admin/AdminSaasDeals"));
const AdminSaasInternal = lazy(() => import("./pages/admin/AdminSaasInternal"));
const AdminBusinesses = lazy(() => import("./pages/admin/AdminBusinesses"));
const AdminCustomers = lazy(() => import("./pages/admin/AdminCustomers"));
const AdminCrmLayout = lazy(() => import("./pages/admin/crm/AdminCrmLayout"));
const AdminCrmOverview = lazy(() => import("./pages/admin/crm/AdminCrmOverview"));
const AdminCrmCustomers = lazy(() => import("./pages/admin/crm/AdminCrmCustomers"));
const AdminCrmCustomer360 = lazy(() => import("./pages/admin/crm/AdminCrmCustomer360"));
const AdminCrmPipeline = lazy(() => import("./pages/admin/crm/AdminCrmPipeline"));
const AdminCrmTasks = lazy(() => import("./pages/admin/crm/AdminCrmTasks"));
const AdminCrmActivities = lazy(() => import("./pages/admin/crm/AdminCrmActivities"));
const AdminCrmWhatsAppInbox = lazy(() => import("./pages/admin/crm/AdminCrmWhatsAppInbox"));
const AdminCrmFollowUps = lazy(() => import("./pages/admin/crm/AdminCrmFollowUps"));
const AdminCrmGuidedDemo = lazy(() => import("./pages/admin/crm/AdminCrmGuidedDemo"));
const AdminBizuplyCalendar = lazy(() => import("./pages/admin/AdminBizuplyCalendar"));
const AdminAutomations = lazy(() => import("./pages/admin/AdminAutomations"));
const AdminSystemHub = lazy(() => import("./pages/admin/AdminSystemHub"));
const BookRouteDispatch = lazy(() => import("./pages/BookRouteDispatch"));
const PublicIntroBookingPage = lazy(() => import("./pages/PublicIntroBookingPage"));
const AdminGuidedDemos = lazy(() => import("./pages/admin/AdminGuidedDemos"));
const AdminGuidedDemoDetail = lazy(
  () => import("./pages/admin/AdminGuidedDemoDetail")
);
const EditSiteContent = lazy(() => import("./pages/admin/EditSiteContent"));
const ManageRoles = lazy(() => import("./pages/admin/ManageRoles"));
const AdminPayoutPage = lazy(() => import("./pages/admin/AdminPayoutPage"));
const AdminAffiliates = lazy(() => import("./pages/admin/AdminAffiliates"));
const AdminMarketers = lazy(() => import("./pages/admin/AdminMarketers"));
const AdminPartners = lazy(() => import("./pages/admin/AdminPartners"));
const AdminDemoAccounts = lazy(() => import("./pages/admin/AdminDemoAccounts"));
const AdminPartnerAgreements = lazy(() => import("./pages/admin/partnerAgreements/AdminPartnerAgreements"));
const AdminPartnerAgreementEditor = lazy(() => import("./pages/admin/partnerAgreements/AdminPartnerAgreementEditor"));
const AdminPartnerAgreementPreview = lazy(() => import("./pages/admin/partnerAgreements/AdminPartnerAgreementPreview"));
const AdminPartnerCenter = lazy(() => import("./pages/admin/AdminPartnerCenter"));
const PartnerCenterPage = lazy(() => import("./pages/partner/PartnerCenterPage"));
const PublicPartnerMaterial = lazy(() => import("./pages/public/PublicPartnerMaterial"));
const AdminPartnerDossier = lazy(() => import("./pages/admin/AdminPartnerDossier"));
const AdminSupportChat = lazy(() => import("./pages/admin/AdminSupportChat"));
const AdminPrivacyRequests = lazy(() => import("./pages/admin/AdminPrivacyRequests"));
const MarketerDashboardPage = lazy(() =>
  import("./pages/marketer/MarketerDashboardPage")
);
const PartnerLayout = lazy(() => import("./pages/partner/PartnerLayout"));
const PartnerDashboard = lazy(() => import("./pages/partner/PartnerDashboard"));
const PartnerClients = lazy(() => import("./pages/partner/PartnerClients"));
const PartnerClientDossier = lazy(() => import("./pages/partner/PartnerClientDossier"));
const PartnerClientWizard = lazy(() => import("./pages/partner/PartnerClientWizard"));
const PartnerPricing = lazy(() => import("./pages/partner/PartnerPricing"));
const PartnerStorefrontSettings = lazy(() => import("./pages/partner/PartnerStorefrontSettings"));
const PartnerRevenue = lazy(() => import("./pages/partner/PartnerRevenue"));
const PartnerTransactions = lazy(() => import("./pages/partner/PartnerTransactions"));
const PartnerTeam = lazy(() => import("./pages/partner/PartnerTeam"));
const PartnerSettings = lazy(() => import("./pages/partner/PartnerSettings"));
const PartnerBusinessTools = lazy(() => import("./pages/partner/PartnerBusinessTools"));
const PartnerWithdrawals = lazy(() => import("./pages/partner/PartnerWithdrawals"));
const PartnerWorkboard = lazy(() => import("./pages/partner/PartnerWorkboard"));
const PartnerDealDetail = lazy(() => import("./pages/partner/PartnerDealDetail"));
const PartnerPublicDeal = lazy(() => import("./pages/partner/PartnerPublicDeal"));
const PartnerRegister = lazy(() => import("./pages/partner/PartnerRegister"));
const PartnersRecruitment = lazy(() => import("./pages/public/PartnersRecruitment"));
const PartnerAcceptInvite = lazy(() => import("./pages/partner/PartnerAcceptInvite"));
const PartnerStorefront = lazy(() => import("./pages/public/PartnerStorefront"));
const PartnerPublicPlans = lazy(() => import("./pages/public/PartnerPublicPlans"));
const TravelLanding = lazy(() => import("./pages/public/TravelLanding"));
const WhatsAppApiLanding = lazy(() => import("./pages/public/WhatsAppApiLanding"));
const PartnerCheckoutSuccess = lazy(() => import("./pages/public/PartnerCheckoutSuccess"));
const PartnerMyPage = lazy(() => import("./pages/partner/PartnerMyPage"));
const PartnerReferrals = lazy(() => import("./pages/partner/PartnerReferrals"));
const AdminPartnerReferrals = lazy(() => import("./pages/admin/AdminPartnerReferrals"));
const AdminPartnerAttentionDeals = lazy(() => import("./pages/admin/AdminPartnerAttentionDeals"));

const AffiliatePage = lazy(() =>
  import("./pages/business/dashboardPages/AffiliatePage")
);

const Features = lazy(() => import("./pages/Features"));
const Solutions = lazy(() => import("./pages/Solutions"));
const ActivityPage = lazy(() => import("./pages/public/ActivityPage"));
const PlatformExperience = lazy(() => import("./pages/public/PlatformExperience"));
const Support = lazy(() => import("./pages/Support"));
const TrialEnded = lazy(() => import("./pages/TrialEnded"));
const MetaCallbackPage = lazy(() =>
  import("./pages/integrations/MetaCallbackPage")
);

const noopResetSearchFilters = () => {};

const RAW_API_BASE_URL = String(
  import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    import.meta.env.VITE_BACKEND_URL ||
    ""
).replace(/\/+$/, "");

const API_SITE_BUILDER_BASE_URL = RAW_API_BASE_URL.endsWith("/api")
  ? `${RAW_API_BASE_URL}/site-builder`
  : `${RAW_API_BASE_URL}/api/site-builder`;

function getCurrentHostname() {
  if (typeof window === "undefined") return "";

  return String(window.location.hostname || "")
    .toLowerCase()
    .trim();
}

function isPublicMiniSiteHost() {
  // Include custom/external domains — not only *.sites.bizuply.com.
  return isPublicCustomerSiteHost(getCurrentHostname());
}

function getMiniSiteSlugFromHost() {
  const hostname = getCurrentHostname();
  const domains = Array.from(
    new Set([getPublicSiteDomain(), "sites-staging.bizuply.com", "sites.bizuply.com"])
  );
  for (const domain of domains) {
    const suffix = `.${domain}`;
    if (hostname.endsWith(suffix)) return hostname.replace(suffix, "");
  }
  return "";
}

/** App/dashboard paths that must never appear on a public customer site URL. */
function isInternalAppPath(pathname) {
  const path = String(pathname || "").toLowerCase();
  return (
    path.startsWith("/business/") ||
    path.startsWith("/admin") ||
    path.startsWith("/staff") ||
    path.startsWith("/client") ||
    path.startsWith("/dashboard") ||
    path.includes("/dashboard/")
  );
}

function PublicMiniSitePage() {
  const { t, i18n: i18nInst } = useTranslation();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [site, setSite] = useState(null);
  const [error, setError] = useState("");
  const [seoDocument, setSeoDocument] = useState(null);
  const siteRef = React.useRef(null);
  const requestRef = React.useRef({
    sequence: 0,
    controller: null,
  });
  const foregroundRequestRef = React.useRef(false);

  // Start downloading the renderer chunk while the site JSON loads.
  useEffect(() => {
    PublicVisualSiteRenderer.preload?.().catch(() => {});
  }, []);

  const loadSite = React.useCallback(async (pathnameOverride, options = {}) => {
    const silent = options?.silent === true;

    // A focus/pageshow refresh must never cancel an active route load.
    if (silent && foregroundRequestRef.current) return;

    const hadSiteAtStart = Boolean(siteRef.current);
    const sequence = requestRef.current.sequence + 1;

    requestRef.current.sequence = sequence;
    requestRef.current.controller?.abort();

    const controller = new AbortController();
    requestRef.current.controller = controller;

    if (!silent) {
      foregroundRequestRef.current = true;
      setLoading(true);
      setError("");
    }

    try {
      const host = window.location.host;
      let pathname = pathnameOverride || window.location.pathname || "/";

      // Keep public site URLs clean (never /business/.../dashboard).
      if (isInternalAppPath(pathname)) {
        if (window.location.pathname !== "/") {
          window.history.replaceState({}, "", "/");
        }
        pathname = "/";
      }

      if (pathname === "/sitemap.xml" || pathname === "/robots.txt") {
        const seoPath =
          pathname === "/sitemap.xml"
            ? "public/by-host/sitemap.xml"
            : "public/by-host/robots.txt";
        const seoUrl = `${API_SITE_BUILDER_BASE_URL}/${seoPath}?host=${encodeURIComponent(
          host
        )}`;

        const seoRes = await fetch(seoUrl, {
          method: "GET",
          credentials: "omit",
          cache: "default",
          signal: controller.signal,
        });

        const seoContent = await seoRes.text();

        if (sequence !== requestRef.current.sequence) return;

        setSeoDocument({
          type: pathname === "/sitemap.xml" ? "xml" : "text",
          content: seoContent,
        });
        setSite(null);
        siteRef.current = null;
        setError("");
        return;
      }

      const googleHtmlMatch = pathname.match(/^\/(google[a-z0-9]+)(\.html)?$/i);
      if (googleHtmlMatch) {
        const file = `${googleHtmlMatch[1].toLowerCase()}.html`;
        const seoUrl = `${API_SITE_BUILDER_BASE_URL}/public/by-host/google-html?host=${encodeURIComponent(
          host
        )}&file=${encodeURIComponent(file)}`;

        const seoRes = await fetch(seoUrl, {
          method: "GET",
          credentials: "omit",
          cache: "default",
          signal: controller.signal,
        });
        const seoContent = await seoRes.text();

        if (sequence !== requestRef.current.sequence) return;

        setSeoDocument({
          type: "text",
          content: seoContent,
        });
        setSite(null);
        siteRef.current = null;
        setError("");
        return;
      }

      setSeoDocument(null);

      // Portal routes need site metadata (name/id) but not a specific page.
      const requestPath = pathname.startsWith("/portal/") ? "/" : pathname;

      const url = `${API_SITE_BUILDER_BASE_URL}/public/by-host?host=${encodeURIComponent(
        host
      )}&path=${encodeURIComponent(requestPath)}`;

      console.log("BIZUPLY PUBLIC MINI SITE API URL:", url, {
        host,
        pathname,
        requestPath,
      });

      const knownSiteId = String(siteRef.current?._id || siteRef.current?.id || "");
      const portalToken =
        (knownSiteId && getSitePortalToken(knownSiteId)) ||
        findStoredPortalTokenHint()?.token ||
        "";

      const res = await fetch(url, {
        method: "GET",
        credentials: "omit",
        cache: portalToken ? "no-store" : "default",
        signal: controller.signal,
        headers: portalToken
          ? {
              Authorization: `Bearer ${portalToken}`,
              "X-Site-Portal-Token": portalToken,
            }
          : undefined,
      });

      const data = await res.json().catch(() => null);

      if (sequence !== requestRef.current.sequence) return;

      console.log("BIZUPLY PUBLIC MINI SITE API RESPONSE:", {
        ok: res.ok,
        success: data?.success,
        requestedPath: data?.requestedPath,
        matchedByPath: data?.matchedByPath,
        activePageId: data?.site?.activePage?.id,
        activePageSlug: data?.site?.activePage?.slug,
        activePageTitle: data?.site?.activePage?.title,
      });

      if (!res.ok || !data?.success || !data?.site) {
        throw new Error(data?.error || i18n.t("leftover.errors.siteNotFound"));
      }

      const freshSite = {
        ...data.site,
        __publicFetchedAt: new Date().toISOString(),
      };

      siteRef.current = freshSite;
      setSite(freshSite);
      setError("");
    } catch (err) {
      if (err?.name === "AbortError") return;
      if (sequence !== requestRef.current.sequence) return;

      console.error("BIZUPLY PUBLIC MINI SITE LOAD ERROR:", err);

      if (!silent || !siteRef.current) {
        setError(err?.message || i18n.t("leftover.errors.loadSite"));
        siteRef.current = null;
        setSite(null);
      }
    } finally {
      if (
        sequence === requestRef.current.sequence &&
        (!silent || !hadSiteAtStart)
      ) {
        setLoading(false);
      }

      if (sequence === requestRef.current.sequence && !silent) {
        foregroundRequestRef.current = false;
      }
    }
  }, []);

  useEffect(() => {
    void loadSite(window.location.pathname || "/");
  }, [location.pathname, loadSite]);

  useEffect(() => {
    const refreshLatestSite = () => {
      void loadSite(window.location.pathname || "/", {
        silent: true,
      });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshLatestSite();
      }
    };

    window.addEventListener("focus", refreshLatestSite);
    window.addEventListener("pageshow", refreshLatestSite);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", refreshLatestSite);
      window.removeEventListener("pageshow", refreshLatestSite);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadSite]);

  useEffect(() => {
    return () => {
      requestRef.current.controller?.abort();
    };
  }, []);

  useEffect(() => {
    const isPortalMountShell = (node) => {
      if (!(node instanceof Element)) return false;
      return (
        node.getAttribute("data-bizuply-portal-mount") === "true" ||
        String(node.getAttribute("data-bizuply-widget") || "").startsWith(
          "portal-",
        )
      );
    };

    const handlePublicSiteClick = (event) => {
      // Template SPA handlers (Justora etc.) already handled this click.
      if (event.defaultPrevented) return;

      const target = event.target;

      if (!(target instanceof Element)) return;

      /*
        Portal login/register forms used to inherit a saved button href on the
        whole shell. Inside those widgets only a real inner <a> may navigate.
      */
      const portalShell = target.closest(
        '[data-bizuply-portal-mount="true"], [data-bizuply-widget^="portal-"]',
      );
      if (portalShell) {
        const tag = String(target.tagName || "").toLowerCase();
        if (["input", "textarea", "select", "button", "label"].includes(tag)) {
          return;
        }
        const portalAnchor = target.closest("a[href]");
        if (
          !portalAnchor ||
          !portalShell.contains(portalAnchor) ||
          isPortalMountShell(portalAnchor)
        ) {
          return;
        }
      }

      const link = target.closest(
        "a[href], button[data-visual-link-href], [data-link-url], [data-href], [data-visual-link-href], [data-bizuply-public-href]"
      );

      if (!link) return;

      // Never navigate from the portal form shell itself.
      if (isPortalMountShell(link)) return;

      /*
        Template SPA nav owns its own page state. Let the
        React onClick run instead of remounting the public site via loadSite.
      */
      if (
        link.getAttribute("data-bizuply-spa-nav") === "true" ||
        link.closest('[data-bizuply-spa-nav="true"]')
      ) {
        return;
      }

      const rawHref =
        link.getAttribute("href") ||
        link.getAttribute("data-visual-link-href") ||
        link.getAttribute("data-bizuply-public-href") ||
        link.getAttribute("data-link-url") ||
        link.getAttribute("data-href") ||
        "";

      const href = String(rawHref || "").trim();

      if (!href) return;

      if (
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("sms:")
      ) {
        return;
      }

      if (href.startsWith("#")) {
        event.preventDefault();
        event.stopPropagation();
        if (typeof event.stopImmediatePropagation === "function") {
          event.stopImmediatePropagation();
        }

        const section = document.querySelector(href);

        if (section) {
          section.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }

        return;
      }

      let nextUrl;

      try {
        nextUrl = new URL(href, window.location.origin);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) {
        return;
      }

      /*
        Capture phase + stopImmediatePropagation so template SPA handlers
        (button onClick → goTo("pricing")) cannot override a saved page link.
      */
      event.preventDefault();
      event.stopPropagation();
      if (typeof event.stopImmediatePropagation === "function") {
        event.stopImmediatePropagation();
      }

      const nextPath = nextUrl.pathname || "/";
      // Ignore internal Bizuply app links that leaked into public site HTML.
      if (isInternalAppPath(nextPath)) {
        return;
      }
      const nextPathWithSearch = `${nextPath}${nextUrl.search || ""}`;
      const currentPathWithSearch = `${window.location.pathname}${window.location.search}`;

      if (nextPathWithSearch === currentPathWithSearch) {
        return;
      }

      window.history.pushState({}, "", nextPathWithSearch);
      void loadSite(nextPath);
    };

    document.addEventListener("click", handlePublicSiteClick, true);

    return () => {
      document.removeEventListener("click", handlePublicSiteClick, true);
    };
  }, [loadSite]);

  useEffect(() => {
    const handlePopState = () => {
      void loadSite(window.location.pathname || "/");
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [loadSite]);

  if (seoDocument?.content) {
    return (
      <pre
        style={{
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          margin: 0,
          padding: 16,
          fontFamily: "monospace",
          fontSize: 13,
        }}
      >
        {seoDocument.content}
      </pre>
    );
  }

  if (loading) {
    return <PublicSiteLoader fullScreen label="Loading" />;
  }

  if (error || !site) {
    const slug = getMiniSiteSlugFromHost();

    return (
      <div
        dir={getTextDirection(i18nInst.language)}
        className="flex min-h-screen items-center justify-center bg-white p-6"
      >
        <div className="w-full max-w-xl rounded-[32px] border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-3xl font-black text-slate-800">
            {t("leftover.errors.siteUnavailable")}
          </h1>

          <p className="mt-3 text-sm font-bold leading-7 text-slate-500">
            {t("leftover.errors.siteDomainMissing")}
          </p>

          <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm font-black text-slate-700">
            {slug || window.location.hostname}
          </div>

          {error && (
            <p className="mt-4 text-xs font-bold text-rose-500">{error}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <PublicMiniSiteContent
      site={site}
      location={location}
      onPortalAuthChange={() => {
        void loadSite(window.location.pathname || "/", { silent: false });
      }}
    />
  );

}

function PublicMiniSiteContent({ site, location, onPortalAuthChange }) {
  const routerPath = location?.pathname;
  const [pathname, setPathname] = React.useState(
    () =>
      (typeof window !== "undefined" ? window.location.pathname : "") ||
      routerPath ||
      "/",
  );

  React.useEffect(() => {
    const sync = () => {
      setPathname(window.location.pathname || "/");
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [routerPath]);

  return (
    <Suspense fallback={<PublicSiteLoader fullScreen label="Loading" />}>
      <SitePortalGate
        site={site}
        pathname={pathname}
        onPortalAuthChange={onPortalAuthChange}
      >
        <PublicVisualSiteRenderer site={site} pathname={pathname} />
      </SitePortalGate>
    </Suspense>
  );
}

function ScrollToTop() {
  const { pathname, search, hash, key } = useLocation();

  useEffect(() => {
    // A link with a hash opens that section. Other footer and nav links open at the top.
    if (hash) {
      let stopped = false;
      const scrollToSection = () => {
        if (stopped) return;
        const id = decodeURIComponent(hash.slice(1));
        const target = id ? document.getElementById(id) : null;
        if (!target) return;
        const top = target.getBoundingClientRect().top;
        if (Math.abs(top) <= 80) return;
        let node = target.parentElement;
        while (node && node !== document.documentElement) {
          const style = window.getComputedStyle(node);
          if (node.scrollHeight > node.clientHeight + 20 && /(auto|scroll)/.test(style.overflowY)) {
            node.scrollTop += top - 12;
            return;
          }
          node = node.parentElement;
        }
        window.scrollTo(0, window.scrollY + top - 12);
      };
      scrollToSection();
      const timer = window.setInterval(scrollToSection, 100);
      const stop = window.setTimeout(() => {
        stopped = true;
        window.clearInterval(timer);
      }, 4000);
      return () => {
        stopped = true;
        window.clearInterval(timer);
        window.clearTimeout(stop);
      };
    }

    const scrollAllToTop = () => {
      const scroller = document.querySelector(".app-scroll-area");
      if (scroller) scroller.scrollTop = 0;
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    scrollAllToTop();
    const raf = window.requestAnimationFrame(scrollAllToTop);
    const t1 = window.setTimeout(scrollAllToTop, 0);
    const t2 = window.setTimeout(scrollAllToTop, 50);
    const t3 = window.setTimeout(scrollAllToTop, 200);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [pathname, search, hash, key]);

  return null;
}

function PageLoader() {
  return (
    <motion.div
      key="page-loader"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="fixed inset-0 z-[9999]"
    >
      <BizuplyLoader fullScreen />
    </motion.div>
  );
}

export default function App() {
  const { user, loading, initialized } = useAuth();
  const { i18n } = useTranslation();
  const location = useLocation();
  useLayoutEffect(() => {
    // Never leave home purple chrome on app routes (login/dashboard/CRM).
    if (!isHomePaintPath(location.pathname)) {
      clearHomeDocumentPaint();
      void ensureRouteLocale(i18n.language, location.pathname);
      return undefined;
    }
    const cinematicReady = () =>
      Boolean(document.querySelector("#root .hx-page, #root .hx-hero"));
    const release = () => {
      // Keep purple SSR hero visible until React cinematic home exists.
      // Releasing on .app-main alone left a Suspense null gap (image vanish / layout jump).
      if (!cinematicReady()) return;
      const shell = document.getElementById("bizuply-first-paint");
      document.getElementById("root")?.removeAttribute("hidden");
      shell?.remove();
    };
    const root = document.getElementById("root");
    if (cinematicReady()) {
      release();
      return undefined;
    }
    const observer = new MutationObserver(() => {
      if (cinematicReady()) {
        observer.disconnect();
        release();
      }
    });
    if (root) observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [location.pathname, i18n.language]);
  const isMiniSiteHost = isPublicMiniSiteHost();
  const hostname = getCurrentHostname();
  const travelHost = isBizuplyTravelHost(hostname);
  const whatsappLanding = shouldRenderWhatsAppLanding(hostname, location.pathname, location.search);
  const publicMarketingHost = travelHost || whatsappLanding;
  const isEarlyAccessLanding = location.pathname === "/early-access";
  const isHomePreview = location.pathname === "/home-preview";
  // Production GEO host (geo.bizuply.com) — admin-only internal shell, Hebrew RTL.
  const isGeoProductionHost = isGeoIntelHost(hostname);
  // Global Partners host (partners.bizuply.com) — owner-only internal shell, Hebrew RTL.
  const isPartnersProductionHost = isGlobalPartnersHost(hostname);
  const isPrivateOwnerHost = isGeoProductionHost || isPartnersProductionHost;

  useEffect(() => {
    if (!isPrivateOwnerHost) return;
    if (i18n.language !== "he") {
      void i18n.changeLanguage("he");
    }
    document.documentElement.lang = "he";
    document.documentElement.dir = "rtl";
  }, [isPrivateOwnerHost, i18n]);

  const appDir = isPrivateOwnerHost ? "rtl" : getTextDirection(i18n.language);
  const appLang = isPrivateOwnerHost ? "he" : getHtmlLang(i18n.language);
  const isCinematicHome =
    !isPrivateOwnerHost &&
    (location.pathname === "/" || isHomePreview);
  const isSaasMarketplaceRoute =
    location.pathname === "/saas" || location.pathname.startsWith("/saas/");
  const isSaasPublicSite = location.pathname.startsWith("/s/");
  // Dev-only visual QA pages — no public chrome so screenshots stay clean.
  const isDevVisualRoute = location.pathname.startsWith("/dev/");
  // Hidden private offers (e.g. /offer/crm) are clean landing pages: no
  // Header, no Footer, no public chrome — reachable only via a direct link.
  const isHiddenOffer = location.pathname.startsWith("/offer/");
  const isAdminRoute = location.pathname.startsWith("/admin");
  // Isolated GEO staging surface — no public Header / language switcher / Get Started.
  const isGeoStagingRoute = location.pathname.startsWith("/geo-staging");
  const isGeoSurface = isGeoStagingRoute || isGeoProductionHost;
  const isGlobalPartnersStagingRoute = location.pathname.startsWith("/global-partners-staging");
  const isGlobalPartnersSurface =
    isGlobalPartnersStagingRoute || isPartnersProductionHost;
  const isPrivateOwnerSurface = isGeoSurface || isGlobalPartnersSurface;
  const isStaffRoute = location.pathname.startsWith("/staff");
  const isGuidedDemoRoute = location.pathname.startsWith("/demo/");
  // The WhatsApp API product login is a standalone page with its own branding.
  const isWhatsAppApiLogin = location.pathname === WHATSAPP_API_LOGIN_PATH;
  const oauthReturn =
    new URLSearchParams(location.search).get("oauth") === "success" ||
    (typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("oauth") === "success");
  const loginRouteFallback = oauthReturn ? (
    <BizuplyLoader fullScreen label={i18n.t("login.oauth.completing")} />
  ) : (
    <LoginFormSkeleton />
  );
  // AuthShell pages own their chrome (incl. language switcher) — hide public Header/Footer.
  const isAuthShellRoute =
    location.pathname === "/login" ||
    location.pathname.startsWith("/login/") ||
    isRegisterPath(location.pathname);
  const isLoginSketch = /(?:^|\/)login-sketches(?:\/|$)/.test(location.pathname);
  const isMobileDemoSketch = /(?:^|\/)(?:mobile-demo-sketch|demo-sketches|demo-ux-sketches|demo-site-sketches)(?:\/|$)/.test(location.pathname);
  const isPublicProposalRoute = location.pathname.startsWith("/proposal/");
  const isPartnerSignRoute = location.pathname.startsWith("/sign/partner-agreement/");
  const bizuplyBookingToken = (() => {
    const parts = location.pathname.split("/").filter(Boolean);
    if (parts[0] === "book" && parts[1] === "bizuply" && parts[2]) return parts[2];
    if (parts[0] === "bizuply" && parts[1] === "book" && parts[2]) return parts[2];
    if (parts[0] === "book" && parts[1] && !/^[a-fA-F0-9]{24}$/.test(parts[1])) return parts[1];
    return "";
  })();
  const isBizuplyPublicBookingRoute = Boolean(bizuplyBookingToken);

  const isBusinessChatRoute =
    location.pathname.includes("/business/") &&
    location.pathname.includes("/chat");

  const isPublicPartnerDeal = location.pathname.startsWith("/partner/deals/");
  const isPublicPartnerMaterial = location.pathname.startsWith("/partner-materials");
  const {
    ready: partnerHostReady,
    whiteLabelEnabled: isPartnerHost,
    looksLikePartnerHost,
  } = usePartnerHostBranding();
  const isPartnerHostPublicChrome =
    isPartnerHost &&
    !location.pathname.includes("/dashboard") &&
    !isAdminRoute &&
    !isStaffRoute;
  const isPublicPartnerSales =
    location.pathname.startsWith("/p/") ||
    location.pathname === "/plans" ||
    location.pathname.startsWith("/plans/") ||
    location.pathname === "/checkout/success" ||
    location.pathname.startsWith("/checkout/success/") ||
    isPartnerHostPublicChrome;
  const isWorkspaceRoute =
    /^\/(business|admin|staff|client|partner|dashboard|embed)\b/.test(location.pathname) ||
    location.pathname.includes("/dashboard");
  const isDashboardRoute =
    location.pathname.includes("/dashboard") ||
    isAdminRoute ||
    isStaffRoute ||
    location.pathname.startsWith("/client") ||
    isPublicPartnerMaterial ||
    (location.pathname.startsWith("/partner") && !isPublicPartnerDeal && !isPublicPartnerMaterial) ||
    location.pathname.startsWith("/p/") ||
    location.pathname === "/plans" ||
    location.pathname === "/checkout/success" ||
    location.pathname.includes("/messages");

  const isPublicBusinessProfile = /^\/business\/[^/]+$/.test(
    location.pathname
  );

  useEffect(() => {
    clearChunkReloadFlag();
  }, []);

  useEffect(() => {
    if (isMiniSiteHost || publicMarketingHost) return;
    void loadPush().then((mod) => mod.registerServiceWorker());
  }, [isMiniSiteHost, publicMarketingHost]);

  useEffect(() => {
    if (isMiniSiteHost || publicMarketingHost) return undefined;
    let stop = () => {};
    let cancelled = false;
    void loadPush().then((mod) => {
      if (!cancelled) stop = mod.listenForPushSubscriptionChange();
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, [isMiniSiteHost, publicMarketingHost]);

  useEffect(() => {
    if (isMiniSiteHost || publicMarketingHost || !user) return;
    // Partner (and other non-tenant) sessions have no businessId — skip the
    // business notification-settings / push/subscribe bootstrap entirely.
    if (!canUseBusinessPushContext(user)) return;
    void loadPush().then((mod) => mod.ensurePushSubscription());
  }, [isMiniSiteHost, publicMarketingHost, user]);

  useEffect(() => {
    if (isMiniSiteHost || publicMarketingHost || !isWorkspaceRoute) return;
    void import("./pages/business/dashboardPages/DashboardPage").then((mod) => {
      mod.preloadDashboardComponents();
    });
  }, [isMiniSiteHost, publicMarketingHost, isWorkspaceRoute]);

  if (whatsappLanding) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#05070d]" />}>
        <WhatsAppApiLanding />
      </Suspense>
    );
  }

  if (travelHost) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#f4f7fb]" />}>
        <TravelLanding />
      </Suspense>
    );
  }

  if (isMiniSiteHost) {
    return <PublicMiniSitePage />;
  }

  if (location.pathname.startsWith("/embed/")) {
    return (
      <Suspense
        fallback={<BizuplyLoader fullScreen />}
      >
        <Routes location={location}>
          <Route
            path="/embed/site/:siteId"
            element={<EmbedSitePreviewPage />}
          />
          <Route
            path="/embed/template/:templateKey"
            element={<EmbedTemplatePreviewPage />}
          />
        </Routes>
      </Suspense>
    );
  }

  // Only block the tree during the initial auth boot. Login/staffLogin also
  // flip `loading`, and unmounting /login mid-submit drops the form error
  // state and makes it look like "nothing happened".
  const waitForAuth =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/business/") ||
    location.pathname.startsWith("/dashboard") ||
    location.pathname.startsWith("/staff") ||
    location.pathname.startsWith("/marketer") ||
    location.pathname.startsWith("/partner/dashboard");
  if (loading && !initialized && waitForAuth) {
    if (isWhatsAppApiLogin) return <div className="min-h-screen bg-[#05070d]" />;
    // The /login route has its own layout-matched skeleton to avoid a large
    // layout shift when this app-level auth check resolves and the real
    // page mounts. Every other route keeps the original full-screen loader.
    return location.pathname === "/login" ? (
      loginRouteFallback
    ) : (
      <LoginSkeleton />
    );
  }

  if (looksLikePartnerHost && !partnerHostReady) {
    return location.pathname === "/login" ? (
      loginRouteFallback
    ) : (
      <LoginSkeleton />
    );
  }

  if (isPartnerHost && !partnerHostAllowsPath(location.pathname)) {
    return <Navigate to="/plans" replace />;
  }

  const showPublicWidgets =
    !isDashboardRoute &&
    !isBusinessChatRoute &&
    !isEarlyAccessLanding &&
    !isCinematicHome &&
    !isSaasMarketplaceRoute &&
    !isSaasPublicSite &&
    !isDevVisualRoute &&
    !isPrivateOwnerSurface &&
    !isMiniSiteHost &&
    !isPublicProposalRoute &&
    !isPartnerSignRoute &&
    !isPublicPartnerDeal &&
    !isPublicPartnerSales &&
    !isBizuplyPublicBookingRoute;
  const scanFilm = /\/compliance\/demo\/?$/.test(location.pathname) && new URLSearchParams(location.search).get("film") === "1";
  const shareSiteHeader = !isWorkspaceRoute && !isBusinessChatRoute && !isMiniSiteHost;

  return (
    <NotificationsProvider>
      <div className={`app-layout${shareSiteHeader ? " hx-has-site-header" : ""}${!isWorkspaceRoute && !isBusinessChatRoute && !isMiniSiteHost ? " bz-public" : ""}`} dir={appDir} lang={appLang}>
        {!isBusinessChatRoute &&
          !isEarlyAccessLanding &&
          !isSaasPublicSite &&
          !isDevVisualRoute &&
          !isHiddenOffer &&
          !isAdminRoute &&
          !isPrivateOwnerSurface &&
          !isStaffRoute &&
          !isPublicPartnerDeal &&
          !isPublicPartnerSales &&
          !isGuidedDemoRoute &&
          !isPublicProposalRoute &&
          !isPartnerSignRoute &&
          !isWhatsAppApiLogin &&
          !isAuthShellRoute &&
          !isLoginSketch &&
          !isMobileDemoSketch &&
          !isBizuplyPublicBookingRoute &&
          !scanFilm && <Header />}

        {/* Staff: top header + softphone (same behavior as admin) */}
        {isStaffRoute ? <Suspense fallback={null}><StaffSoftphoneHost /></Suspense> : null}

        <ScrollToTop />

        <main className="app-main">
          {isBusinessChatRoute ? (
            <div className="business-chat-fullscreen">
              <Suspense fallback={<BizuplyLoader fullScreen />}>
                <Routes location={location} key={location.pathname}>
                  <Route
                    path="/business/:businessId/chat/*"
                    element={
                      <ProtectedRoute roles={["business", "admin"]}>
                        <BusinessChatPage />
                      </ProtectedRoute>
                    }
                  />
                </Routes>
              </Suspense>
            </div>
          ) : (
            <div
              className={
                isPublicBusinessProfile
                  ? "app-scroll-area app-scroll-area--profile"
                  : `app-scroll-area${showPublicWidgets ? " has-public-widgets" : ""}${isCinematicHome ? " home-preview-scroll" : ""}`
              }
            >
              <AiProvider>
                <AnimatePresence mode="wait">
                  <LazyRouteBoundary>
                  <Suspense
                    fallback={
                      // /login gets a layout-matched skeleton instead of the
                      // generic full-screen loader to avoid a large CLS hit
                      // once its lazy chunk finishes loading. All other
                      // routes keep the original PageLoader unchanged.
                      isWhatsAppApiLogin ? (
                        <div className="min-h-screen bg-[#05070d]" />
                      ) : location.pathname === "/login" ? (
                        loginRouteFallback
                      ) : isWorkspaceRoute ? (
                        <PageLoader />
                      ) : null
                    }
                  >
                    <motion.div
                      key={isWorkspaceRoute ? location.pathname : "site"}
                      initial={
                        isDevVisualRoute || isAdminRoute || !isWorkspaceRoute ? false : { opacity: 0, y: 10 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        isDevVisualRoute || isAdminRoute || !isWorkspaceRoute
                          ? { opacity: 1 }
                          : { opacity: 0, y: -10 }
                      }
                      transition={{
                        duration: isDevVisualRoute || isAdminRoute || !isWorkspaceRoute ? 0 : 0.35,
                        ease: "easeInOut",
                      }}
                    >
                      <Routes location={location}>
                        {import.meta.env.DEV && KeywordResearchDevPreview ? (
                          <Route
                            path="/dev/keyword-research"
                            element={
                              <Suspense fallback={null}>
                                <KeywordResearchDevPreview />
                              </Suspense>
                            }
                          />
                        ) : null}
                        {isGeoProductionHost ? (
                          <>
                            <Route path="/login" element={<Login />} />
                            <Route path="/login/oauth-link" element={<OAuthLinkConfirm />} />
                            <Route path="/checkout/return" element={<CheckoutReturn />} />
                            <Route
                              path="/"
                              element={
                                <ProtectedRoute roles={["admin"]}>
                                  <Suspense fallback={null}>
                                    <AdminGeoIntel />
                                  </Suspense>
                                </ProtectedRoute>
                              }
                            />
                            <Route
                              path="/admin/geo-intel"
                              element={
                                <ProtectedRoute roles={["admin"]}>
                                  <Suspense fallback={null}>
                                    <AdminGeoIntel />
                                  </Suspense>
                                </ProtectedRoute>
                              }
                            />
                            <Route path="*" element={<Navigate to="/" replace />} />
                          </>
                        ) : isPartnersProductionHost ? (
                          <>
                            <Route path="/login" element={<Login />} />
                            <Route path="/login/oauth-link" element={<OAuthLinkConfirm />} />
                            <Route path="/checkout/return" element={<CheckoutReturn />} />
                            <Route
                              path="/"
                              element={
                                <ProtectedRoute roles={["admin"]}>
                                  <Suspense fallback={null}>
                                    <AdminGlobalPartners />
                                  </Suspense>
                                </ProtectedRoute>
                              }
                            />
                            <Route
                              path="/admin/global-partners"
                              element={
                                <ProtectedRoute roles={["admin"]}>
                                  <Suspense fallback={null}>
                                    <AdminGlobalPartners />
                                  </Suspense>
                                </ProtectedRoute>
                              }
                            />
                            <Route path="*" element={<Navigate to="/" replace />} />
                          </>
                        ) : (
                          <>
                        <Route
                          path="/"
                          element={
                            user ? (
                              user.role === "business" && user.businessId ? (
                                user.hasAccess ? (
                                  <Navigate
                                    to={resolveBusinessDashboardPath(
                                      user.businessId
                                    )}
                                    replace
                                  />
                                ) : (
                                  <Navigate to={businessNoAccessPath(user)} replace />
                                )
                              ) : user.role === "admin" ? (
                                <Navigate to="/admin/dashboard" replace />
                              ) : user.role === "partner" ? (
                                <Navigate to="/partner/dashboard" replace />
                              ) : (
                                <HomeExperiencePreview indexed />
                              )
                            ) : (
                              <PartnerHostHome />
                            )
                          }
                        />

                        <Route
                          path="/early-access"
                          element={<BizuplyEarlyAccessLanding />}
                        />
                        <Route path="/home-preview" element={<HomeExperiencePreview />} />
                        {import.meta.env.DEV ? (
                          <Route
                            path="/meta-lead-ads-banner-preview"
                            element={<MetaLeadAdsBannerPreview />}
                          />
                        ) : null}
                        <Route path="/s/:slug" element={<SaasPublicSite />} />
                        <Route path="/saas" element={<SaasMarketplacePage />} />
                        <Route path="/saas/:slug/demo" element={<SaasTemplateDemoPage />} />
                        <Route path="/saas/:slug" element={<SaasProductPage />} />

                        <Route path="/about" element={<About />} />
                        <Route path="/crm" element={<CrmProductPage />} />
                        <Route path="/compliance/account" element={<ComplianceAccountPage />} />
                        <Route path="/compliance/demo" element={<ComplianceDemoPage />} />
                        <Route path="/website-scan" element={<WebsiteScanPage />} />
                        <Route path="/seo-scanner" element={<SearchVisibilityMarketing />} />
                        <Route path="/products/ai-visibility-scanner" element={<AiVisibilityProductPage />} />
                        <Route
                          path="/search-visibility"
                          element={
                            <ProtectedRoute roles={["admin", "business", "manager"]}>
                              <SearchVisibilityApp />
                            </ProtectedRoute>
                          }
                        />
                        <Route path="/security-scanner" element={<SecurityScannerMarketing />} />
                        <Route path="/en/security-scanner" element={<SecurityScannerMarketing />} />
                        <Route path="/compliance/review" element={<ComplianceScannerPage />} />
                        <Route path="/compliance/report/:id" element={<ComplianceScannerPage />} />
                        <Route path="/compliance" element={<ComplianceScannerPage />} />
                        <Route
                          path="/collaborations"
                          element={<CollaborationsProductPage />}
                        />
                        <Route
                          path="/website-builder"
                          element={<WebsiteProductPage />}
                        />
                        <Route
                          path="/appointments"
                          element={<AppointmentsProductPage />}
                        />
                        <Route
                          path="/automations"
                          element={<AutomationsProductPage />}
                        />
                        <Route
                          path="/meta-campaigns"
                          element={<MetaCampaignsProductPage />}
                        />
                        <Route path="/guides" element={<GuidesIndexPage />} />
                        <Route path="/guides/:slug" element={<GuideArticlePage />} />
                        <Route path="/resources" element={<ResourceHubPage />} />
                        <Route path="/glossary" element={<GlossaryPage />} />
                        <Route path="/templates" element={<TemplatesPage />} />
                        <Route path="/compare" element={<CompareIndexPage />} />
                        <Route path="/compare/:slug" element={<CompareArticlePage />} />
                        <Route path="/academy" element={<LearningPathsPage />} />
                        <Route path="/resources/a/:slug" element={<PublishedArticlePage />} />
                        <Route path="/agents" element={<AgentsProductPage />} />
                        <Route path="/whatsapp-api" element={<WhatsAppApiProductPage />} />
                        <Route path="/privacy" element={<PrivacyPolicy />} />
                        <Route path="/privacy-policy" element={<PrivacyPolicy />} />

                        <Route
                          path="/search"
                          element={
                            <SearchBusinesses
                              resetSearchFilters={noopResetSearchFilters}
                            />
                          }
                        />

                        <Route path="/how-it-works" element={<HowItWorks />} />
                        <Route
                          path="/pricing"
                          element={
                            <RedirectIfPartnerHost>
                              <Pricing />
                            </RedirectIfPartnerHost>
                          }
                        />
                        <Route
                          path="/Pricing"
                          element={
                            <RedirectIfPartnerHost>
                              <Pricing />
                            </RedirectIfPartnerHost>
                          }
                        />
                        <Route path="/p/:slug" element={<PartnerStorefront />} />
                        <Route path="/p/:slug/plans" element={<PartnerPublicPlans />} />
                        <Route path="/p/:slug/checkout/success" element={<PartnerCheckoutSuccess />} />
                        <Route path="/checkout/success" element={<PartnerCheckoutSuccess />} />
                        <Route path="/plans" element={<PartnerPublicPlans />} />
                        <Route
                          path="/partner/register"
                          element={
                            <RedirectIfPartnerHost>
                              <PartnerRegister />
                            </RedirectIfPartnerHost>
                          }
                        />
                        <Route path="/partner/accept-invite" element={<PartnerAcceptInvite />} />
                        <Route path="/partner/deals/:dealId" element={<PartnerPublicDeal />} />
                        <Route path="/partner-materials/:token" element={<PublicPartnerMaterial />} />
                        <Route
                          path="/checkout"
                          element={
                            <RedirectIfPartnerHost>
                              <Checkout />
                            </RedirectIfPartnerHost>
                          }
                        />
                        <Route path="/faq" element={<FAQ />} />
                        <Route path="/accessibility" element={<Accessibility />} />
                        <Route path="/terms" element={<Terms />} />
                        <Route path="/legal/:doc" element={<LegalAnnex />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route path="/partners" element={<PartnersRecruitment />} />

                        <Route
                          path="/business-support"
                          element={<BusinessSupport />}
                        />

                        <Route path="/business" element={<BusinessOverview />} />
                        <Route path="/businesses" element={<BusinessesList />} />

                        <Route path="/quick-jobs" element={<QuickJobsBoard />} />
                        <Route path="/quick-jobs/new" element={<QuickJobForm />} />

                        <Route path="/login" element={<Login />} />
                        <Route path="/checkout/return" element={<CheckoutReturn />} />
                        {HelpKnowledgePreview ? (
                          <Route path="/dev/help-knowledge/:categoryId?/:guideId?" element={<HelpKnowledgePreview />} />
                        ) : null}
                        <Route path="/login-sketches/:variant" element={<LoginSketches />} />
                        <Route path="/mobile-demo-sketch" element={<MobileDemoSketch />} />
                        <Route path="/demo-sketches" element={<DemoDirectionSketches />} />
                        <Route path="/demo-ux-sketches" element={<DemoUxSketches />} />
                        <Route path="/demo-site-sketches" element={<SiteWindowSketches />} />
                        <Route
                          path="/saas-studio/:templateSlug/:publicSlug"
                          element={
                            <ProtectedRoute roles={["business", "admin"]}>
                              <SaasStudioEntry />
                            </ProtectedRoute>
                          }
                        />
                        <Route path={WHATSAPP_API_LOGIN_PATH} element={<WhatsAppApiLoginPage />} />
                        {import.meta.env.DEV && AiAutomationTemplatesVisualPage ? (
                          <Route
                            path="/dev/ai-automation-templates-visual"
                            element={<AiAutomationTemplatesVisualPage />}
                          />
                        ) : null}
                        {import.meta.env.DEV && WhatsAppHubVisualQaPage ? (
                          <Route
                            path="/dev/whatsapp-hub-qa"
                            element={<WhatsAppHubVisualQaPage />}
                          />
                        ) : null}
                        {import.meta.env.DEV && AdminWhatsAppInboxVisualQaPage ? (
                          <Route
                            path="/dev/admin-whatsapp-inbox-qa"
                            element={<AdminWhatsAppInboxVisualQaPage />}
                          />
                        ) : null}
                        {import.meta.env.DEV && DetailedTargetingVisualQaPage ? (
                          <Route
                            path="/dev/detailed-targeting-qa"
                            element={<DetailedTargetingVisualQaPage />}
                          />
                        ) : null}
                        {import.meta.env.DEV && HomeMomentLabPage ? (
                          <Route
                            path="/dev/home-moments"
                            element={<HomeMomentLabPage />}
                          />
                        ) : null}
                        <Route
                          path="/website-invite/:token"
                          element={<WebsiteInviteAcceptPage />}
                        />
                        <Route path="/guided-demo/:token" element={<AdminCrmGuidedDemo />} />
                        <Route
                          path="/demo/:token"
                          element={<GuidedDemoRedeemPage />}
                        />
                        <Route
                          path="/proposal/:token"
                          element={<PublicSalesProposalPage />}
                        />
                        <Route
                          path="/book/bizuply/:token"
                          element={<PublicIntroBookingPage />}
                        />
                        <Route
                          path="/bizuply/book/:token"
                          element={<PublicIntroBookingPage />}
                        />
                        <Route
                          path="/book/:businessId"
                          element={<BookRouteDispatch />}
                        />
                        <Route
                          path="/register/:plan/:salesLead"
                          element={
                            <RedirectIfPartnerHost>
                              <Register />
                            </RedirectIfPartnerHost>
                          }
                        />
                        <Route
                          path="/register/:plan"
                          element={
                            <RedirectIfPartnerHost>
                              <Register />
                            </RedirectIfPartnerHost>
                          }
                        />
                        <Route
                          path="/register"
                          element={
                            <RedirectIfPartnerHost>
                              <Register />
                            </RedirectIfPartnerHost>
                          }
                        />
                        {/* Hidden private offer — reachable only via direct URL.
                            NOT linked from nav/footer/pricing/sitemap. */}
                        <Route path="/offer/crm" element={<CrmOfferPage />} />
                        <Route
                          path="/forgot-password"
                          element={<ForgotPassword />}
                        />
                        <Route path="/reset-password" element={<ResetPassword />} />
                        <Route path="/login/oauth-link" element={<OAuthLinkConfirm />} />
                        <Route
                          path="/change-password"
                          element={
                            <ProtectedRoute>
                              <ChangePassword />
                            </ProtectedRoute>
                          }
                        />
                        <Route path="/staff-login" element={<StaffLogin />} />

                        <Route
                          path="/business/:businessId"
                          element={<RetiredBusinessModule />}
                        />

                        <Route
                          path="/affiliate/:publicToken"
                          element={<AffiliateAutoLogin />}
                        />

                        <Route path="/support" element={<Support />} />
                        <Route path="/features" element={<Features />} />
                        <Route path="/solutions" element={<Solutions />} />
                        <Route path="/platform" element={<PlatformExperience />} />
                        <Route path="/services" element={<ActivityPage />} />
                        <Route path="/services/:slug" element={<ActivityPage />} />
                        <Route path="/solutions/:slug" element={<ActivityPage />} />
                        <Route path="/trial-ended" element={<TrialEnded />} />
                        <Route path="/unsubscribe" element={<Unsubscribe />} />

                        <Route
                          path="/integrations/meta/callback"
                          element={<MetaCallbackPage />}
                        />

                        <Route
                          path="/business/collaborations/:tab?"
                          element={
                            <ProtectedRoute roles={["business", "admin"]}>
                              <RetiredBusinessModule />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/business-profile/:businessId"
                          element={
                            <ProtectedRoute
                              roles={[
                                "business",
                                "customer",
                                "worker",
                                "manager",
                                "admin",
                              ]}
                            >
                              <RetiredBusinessModule />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/business/:businessId/dashboard/upgrade-offer"
                          element={
                            <ProtectedRoute roles={["business", "admin"]}>
                              <EarlyBirdRedirect />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/store/products"
                          element={
                            <ProtectedRoute roles={["business", "admin"]}>
                              <StoreProductsPage />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/business/:businessId/store/products"
                          element={
                            <ProtectedRoute roles={["business", "admin"]}>
                              <StoreProductsPage />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/business/:businessId/dashboard/*"
                          element={
                            <ProtectedRoute roles={["business", "admin"]}>
                              <BusinessDashboardRoutes />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/invistimo/admin"
                          element={
                            <ProtectedRoute roles={["business", "admin"]}>
                              <InvistimoAdminRedirect />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/client/dashboard/*"
                          element={
                            <ProtectedRoute roles={["customer"]}>
                              <ClientDashboard />
                            </ProtectedRoute>
                          }
                        >
                          <Route index element={<Navigate to="search" replace />} />
                          <Route path="orders" element={<OrdersPage />} />
                          <Route
                            path="search"
                            element={
                              <SearchBusinesses
                                resetSearchFilters={noopResetSearchFilters}
                              />
                            }
                          />
                        </Route>

                        <Route
                          path="/staff/dashboard"
                          element={
                            <ProtectedRoute roles={["worker"]}>
                              <StaffDashboard />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/staff/create-user"
                          element={
                            <ProtectedRoute roles={["worker"]}>
                              <StaffCreateUser />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/staff/session"
                          element={
                            <ProtectedRoute roles={["worker"]}>
                              <WorkSession />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/staff/profile"
                          element={
                            <ProtectedRoute roles={["worker"]}>
                              <PhoneProfile />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/staff/tasks"
                          element={
                            <ProtectedRoute roles={["worker"]}>
                              <MyTasks />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/staff/sales"
                          element={
                            <ProtectedRoute roles={["worker"]}>
                              <MySales />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/manager/dashboard"
                          element={
                            <ProtectedRoute roles={["manager"]}>
                              <ManagerDashboard />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/sign/partner-agreement/:token"
                          element={<PartnerAgreementSign />}
                        />

                        {import.meta.env.VITE_GEO_STAGING === "1" ? (
                          <Route
                            path="/geo-staging"
                            element={
                              <Suspense fallback={null}>
                                <GeoStagingPreview />
                              </Suspense>
                            }
                          />
                        ) : null}
                        {import.meta.env.VITE_GLOBAL_PARTNERS_STAGING === "1" ? (
                          <Route
                            path="/global-partners-staging"
                            element={
                              <ProtectedRoute roles={["admin"]}>
                                <Suspense fallback={null}>
                                  <AdminGlobalPartners />
                                </Suspense>
                              </ProtectedRoute>
                            }
                          />
                        ) : null}
                        <Route
                          path="/admin"
                          element={
                            <ProtectedRoute roles={["admin"]}>
                              <Suspense fallback={null}><AdminShell /></Suspense>
                            </ProtectedRoute>
                          }
                        >
                        <Route index element={<Navigate to="/admin/dashboard" replace />} />
                        <Route path="dashboard" element={<AdminDashboard />} />
                        <Route path="club" element={<AdminClubPage />} />
                        <Route path="early-access" element={<AdminEarlyAccess />} />
                        <Route path="saas" element={<AdminSaasHome />} />
                        <Route path="saas-systems" element={<AdminSaasSystems />} />
                        <Route path="saas-marketplace" element={<AdminSaasMarketplace />} />
                        <Route path="saas-control-center" element={<AdminSaasControlCenter />} />
                        <Route path="managed-whatsapp" element={<AdminManagedWhatsApp />} />
                        <Route path="calendar" element={<AdminBizuplyCalendar />} />
                        <Route path="automations/*" element={<AdminAutomations />} />
                        <Route path="system" element={<AdminSystemHub />} />
                        <Route path="withdrawals" element={<AdminWithdrawalsPage />} />
                        <Route path="logs" element={<AdminLogs />} />
                        <Route path="compliance-scans/:scanId" element={<ComplianceScanDetailPage />} />
                        <Route path="compliance-scans" element={<ComplianceScansAdminPage />} />
                        <Route path="search-visibility" element={<SearchVisibilityAdminPage />} />
                        <Route path="security-scans" element={<SecurityScannerAdminPage />} />
                        <Route path="ai-usage" element={<AdminAiUsage />} />
                        <Route path="geo-intel" element={<AdminGeoIntel />} />
                        <Route path="global-partners" element={<AdminGlobalPartners />} />
                        <Route path="plans" element={<AdminPlans />} />
                        <Route path="stripe-billing" element={<AdminStripeBilling />} />
                        <Route path="settings/legal" element={<AdminLegalProfile />} />
                        <Route path="settings/partner-program" element={<AdminSubPartnerPricing />} />
                        <Route path="settings" element={<AdminSettings />} />
                        <Route path="users" element={<AdminUsers />} />
                        <Route path="create-user" element={<AdminCreateUser />} />
                        <Route path="saas-deals" element={<AdminSaasDeals />} />
                        <Route path="saas-internal" element={<AdminSaasInternal />} />
                        <Route path="saas-tenants" element={<AdminSaasTenants />} />
                        <Route path="businesses" element={<AdminBusinesses />} />
                        <Route path="customers" element={<AdminCustomers />} />
                        <Route path="crm" element={<AdminCrmLayout />}>
                          <Route index element={<AdminCrmOverview />} />
                          <Route path="customers" element={<AdminCrmCustomers />} />
                          <Route path="customers/:id" element={<AdminCrmCustomer360 />} />
                          <Route path="pipeline" element={<AdminCrmPipeline />} />
                          <Route path="tasks" element={<AdminCrmTasks />} />
                          <Route path="follow-ups" element={<AdminCrmFollowUps />} />
                          <Route path="activities" element={<AdminCrmActivities />} />
                          <Route path="whatsapp" element={<AdminCrmWhatsAppInbox />} />
                        </Route>
                        <Route path="guided-demos" element={<AdminGuidedDemos />} />
                        <Route path="guided-demos/:id" element={<AdminGuidedDemoDetail />} />
                        <Route path="site-edit" element={<EditSiteContent />} />
                        <Route path="knowledge" element={<AdminKnowledgePage />} />
                        <Route path="academy/*" element={<AcademyWorkspace />} />
                        <Route path="content-analytics" element={<ContentAnalyticsPage />} />
                        <Route path="roles" element={<ManageRoles />} />
                        <Route path="affiliates" element={<AdminAffiliates />} />
                        <Route path="marketers" element={<AdminMarketers />} />
                        <Route path="partner-agreements" element={<AdminPartnerAgreements />} />
                        <Route path="partner-agreements/new" element={<AdminPartnerAgreementEditor />} />
                        <Route path="partner-agreements/preview" element={<AdminPartnerAgreementPreview unsaved />} />
                        <Route path="partner-agreements/:id/preview" element={<AdminPartnerAgreementPreview />} />
                        <Route path="partner-agreements/:id" element={<AdminPartnerAgreementEditor />} />
                        <Route path="partner-center" element={<AdminPartnerCenter />} />
                        <Route path="partners/referrals" element={<AdminPartnerReferrals />} />
                        <Route path="partners/attention" element={<AdminPartnerAttentionDeals />} />
                        <Route path="partners/:partnerId" element={<AdminPartnerDossier />} />
                        <Route path="partners" element={<AdminPartners />} />
                        <Route path="demo-accounts" element={<AdminDemoAccounts />} />
                        <Route path="support-chat" element={<AdminSupportChat />} />
                        <Route path="privacy-requests" element={<AdminPrivacyRequests />} />
                        <Route path="affiliate-payouts" element={<AdminPayoutPage />} />
                        </Route>

                        <Route
                          path="/affiliate/:affiliateId"
                          element={<AffiliatePage />}
                        />

                        <Route
                          path="/affiliate/dashboard/*"
                          element={
                            <ProtectedRoute roles={["affiliate"]}>
                              <AffiliateDashboardPage />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/marketer/dashboard/*"
                          element={
                            <ProtectedRoute roles={["marketer"]}>
                              <MarketerDashboardPage />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/partner/dashboard"
                          element={
                            <ProtectedRoute roles={["partner"]}>
                              <PartnerLayout />
                            </ProtectedRoute>
                          }
                        >
                          <Route index element={<PartnerDashboard />} />
                          <Route path="center" element={<PartnerCenterPage />} />
                          <Route path="crm" element={<PartnerClients />} />
                          <Route path="crm/:clientId" element={<PartnerClientDossier />} />
                          <Route path="clients/new" element={<PartnerClientWizard />} />
                          <Route path="tasks" element={<PartnerWorkboard />} />
                          <Route path="reminders" element={<PartnerWorkboard />} />
                          <Route path="pricing" element={<PartnerPricing />} />
                          <Route path="storefront" element={<PartnerStorefrontSettings />} />
                          <Route path="page" element={<PartnerMyPage />} />
                          <Route path="referrals" element={<PartnerReferrals />} />
                          <Route path="transactions" element={<PartnerTransactions />} />
                          <Route path="withdrawals" element={<PartnerWithdrawals />} />
                          <Route path="deals/:dealId" element={<PartnerDealDetail />} />
                          <Route path="revenue" element={<PartnerRevenue />} />
                          <Route path="team" element={<PartnerTeam />} />
                          <Route path="settings" element={<PartnerSettings />} />
                          <Route path="tools" element={<PartnerBusinessTools />} />
                        </Route>

                        <Route path="*" element={<Navigate to="/" replace />} />
                          </>
                        )}
                      </Routes>

                      <Suspense fallback={null}><AiModal /></Suspense>
                    </motion.div>
                  </Suspense>
                  </LazyRouteBoundary>
                </AnimatePresence>
              </AiProvider>
            </div>
          )}
        </main>

        {!isDashboardRoute &&
          !isPublicBusinessProfile &&
          !isCinematicHome &&
          !isEarlyAccessLanding &&
          !isSaasPublicSite &&
          !isDevVisualRoute &&
          !isHiddenOffer &&
          !isGuidedDemoRoute &&
          !isPublicProposalRoute &&
          !isPartnerSignRoute &&
          !isPublicPartnerDeal &&
          !isPublicPartnerSales &&
          !isWhatsAppApiLogin &&
          !isAuthShellRoute &&
          !isMobileDemoSketch &&
          !isPrivateOwnerSurface &&
          !isBizuplyPublicBookingRoute &&
          !scanFilm && <Footer />}
      </div>

      <Suspense fallback={null}><GuidedDemoHost /></Suspense>

      {!scanFilm && !user && !isCinematicHome && !isEarlyAccessLanding && !isSaasMarketplaceRoute && !isSaasPublicSite && !isDevVisualRoute && !isHiddenOffer && !isBizuplyPublicBookingRoute && !isPublicProposalRoute && !isPartnerSignRoute && !isPublicPartnerDeal && !isPublicPartnerSales && !isWhatsAppApiLogin && !isAuthShellRoute && !isLoginSketch && !isMobileDemoSketch && !isPrivateOwnerSurface && (
        <Suspense fallback={null}><PreLoginBot /></Suspense>
      )}

      {/* Admin softphone — only after auth, and only for an admin session. */}
      {adminSoftphoneAllowed(user, initialized) && (
        <Suspense fallback={null}><AdminSoftphoneHost /></Suspense>
      )}

      {user?.role === "admin" && isAdminRoute && <AdminPushPermissionBanner />}

      {/* Site-wide support bot — keep visible on public + app pages */}
      {!isEarlyAccessLanding &&
        !isSaasMarketplaceRoute && !isSaasPublicSite &&
        !isDevVisualRoute &&
        !isBusinessChatRoute &&
        !isHiddenOffer &&
        !isAdminRoute &&
        !isStaffRoute &&
        !isGuidedDemoRoute &&
        !isPublicProposalRoute &&
        !isPartnerSignRoute &&
        !isPublicPartnerDeal &&
        !isPublicPartnerSales &&
        !isBizuplyPublicBookingRoute &&
        !isPrivateOwnerSurface &&
        !isWhatsAppApiLogin &&
        !isMobileDemoSketch &&
        !location.pathname.startsWith("/embed/") &&
        !isMiniSiteHost &&
        !scanFilm && (
          <Suspense fallback={null}><SupportChatWidget /></Suspense>
        )}

      {/* Platform accessibility on every public page, including the homepage.
          Hidden on dashboards, customer sites, and private surfaces. */}
      {showPlatformAccessibilityWidget({
        dashboard: isDashboardRoute,
        businessChat: isBusinessChatRoute,
        earlyAccess: isEarlyAccessLanding,
        saasMarketplace: isSaasMarketplaceRoute,
        saasPublicSite: isSaasPublicSite,
        devVisual: isDevVisualRoute,
        privateOwner: isPrivateOwnerSurface,
        miniSite: isMiniSiteHost,
        publicProposal: isPublicProposalRoute,
        partnerSign: isPartnerSignRoute,
        publicPartnerDeal: isPublicPartnerDeal,
        publicPartnerSales: isPublicPartnerSales,
        publicBooking: isBizuplyPublicBookingRoute,
        mobileDemo: isMobileDemoSketch,
        scanFilm,
      }) && (
          <Suspense fallback={null}><AccessibilityWidget siteKey="bizuply-platform" mode="live" /></Suspense>
        )}

      {!isSaasPublicSite && !isMiniSiteHost && !isMobileDemoSketch && !location.pathname.startsWith("/embed/") && (
        <>
          <PlatformConsentBanner />
          <PublicContentAnalytics />
        </>
      )}

      {showPublicWidgets && (
        <div
          className={`bizuply-widget-lane${whatsappLanding ? " is-dark" : ""}`}
          aria-hidden="true"
        />
      )}
    </NotificationsProvider>
  );
}




