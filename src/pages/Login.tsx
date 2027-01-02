import React, { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationsContext";
import { lazyWithPreload } from "../utils/lazyWithPreload";
import AuthShell, { AuthCard } from "../components/auth/AuthShell";
import { LoginFormSkeleton } from "../components/auth/LoginFormSkeleton";
import { usePartnerHostBranding } from "../hooks/usePartnerHostBranding";
import {
  clearPostLoginRedirect,
  isCompatibleRedirect,
  rememberPostLoginRedirect,
  resolvePostLoginDestination,
  sanitizeInternalRedirect,
} from "../utils/safeInternalRedirect";
import { useTranslation } from "react-i18next";
import {
  applyLanguageFromUrl,
  normalizeLanguage,
} from "../i18n/localeUtils";
import { messageForLoginFailure } from "../utils/loginFailureMessage";
import { legacyWhatsAppApiLoginRedirect } from "../utils/whatsappApiPortal";
import API from "../api";
import { clearRefreshDead, peekCompletedRefresh, refreshSessionOnce } from "../utils/tokenRefresh";
import BizuplyLoader from "../components/ui/BizuplyLoader";
import SocialAuthButtons from "../components/auth/SocialAuthButtons";
import {
  DEFAULT_BIZUPLY_AUTH_PROVIDERS,
  fetchBizuplyAuthProviders,
  oauthErrorMessage,
  startBizuplySocialAuth,
  type SocialProvider,
} from "../components/auth/socialAuth";
import { isGeoIntelHost } from "../lib/geoHost.mjs";
import {
  clearSelectedPlan,
  readSelectedPlan,
  userAlreadyHasPlan,
} from "../utils/selectedPlan";

const DashboardPage = lazyWithPreload(() =>
  import("./business/dashboardPages/DashboardPage")
);

type LoginForm = {
  email: string;
  password: string;
};

type LoginUser = {
  role?: string;
  businessId?: string;
  enabledModules?: string[] | null;
  activeProducts?: Array<{ key?: string; homeModule?: string }> | null;
  entitlements?: Record<string, unknown> | null;
  hasAccess?: boolean;
  mustChangePassword?: boolean;
  isTempPassword?: boolean;
  subscriptionPlan?: string | null;
  hasPaid?: boolean;
  accountKind?: string | null;
};

type LoginResponse = {
  user?: LoginUser | null;
  redirectUrl?: string;
};

export default function Login() {
  const location = useLocation();
  const whatsappApiLogin = legacyWhatsAppApiLoginRedirect(location.search);
  if (whatsappApiLogin) return <Navigate to={whatsappApiLogin} replace />;
  return <BusinessLogin />;
}

function BusinessLogin() {
  const { login, loginWithToken } = useAuth() as {
    login: (...args: unknown[]) => Promise<LoginResponse>;
    loginWithToken: (
      user: unknown,
      token: string,
      opts?: { skipRedirect?: boolean }
    ) => void;
  };
  const { fetchNotifications } = useNotifications();
  const { i18n, t } = useTranslation();
  const { whiteLabelEnabled } = usePartnerHostBranding();
  const geoHost =
    typeof window !== "undefined" && isGeoIntelHost(window.location.hostname);

  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState<LoginForm>({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [dashPreloadDone, setDashPreloadDone] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string>("");
  const [fieldError, setFieldError] = useState<{ email?: string; password?: string }>({});
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [socialProviders, setSocialProviders] = useState<SocialProvider[]>(DEFAULT_BIZUPLY_AUTH_PROVIDERS);
  const [socialBusy, setSocialBusy] = useState<SocialProvider | "oauth" | "link" | null>(null);
  const [linkEmail, setLinkEmail] = useState<string>("");
  const [linkEmailMasked, setLinkEmailMasked] = useState<string>("");
  const [linkProvider, setLinkProvider] = useState<string>("");
  const [linkHasPassword, setLinkHasPassword] = useState<boolean>(true);
  const [linkEmailSent, setLinkEmailSent] = useState<boolean>(false);
  const [linkEmailSending, setLinkEmailSending] = useState<boolean>(false);
  const [oauthFailed, setOauthFailed] = useState<boolean>(false);
  useEffect(() => {
    DashboardPage.preload().finally(() => {
      setDashPreloadDone(true);
    });
  }, []);

  useEffect(() => {
    if (geoHost) {
      if (normalizeLanguage(i18n.language) !== "he") {
        void i18n.changeLanguage("he");
      }
      document.documentElement.lang = "he";
      document.documentElement.dir = "rtl";
      return;
    }
    const fromUrl = applyLanguageFromUrl();
    if (fromUrl && normalizeLanguage(i18n.language) !== fromUrl) {
      void i18n.changeLanguage(fromUrl);
    }
  }, [geoHost, i18n, location.search]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (!params.has("lang")) return;
    params.delete("lang");
    const search = params.toString();
    navigate(
      { pathname: location.pathname, search: search ? `?${search}` : "" },
      { replace: true }
    );
  }, [location.pathname, location.search, navigate]);

  const searchParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );
  const checkoutReturnPending =
    searchParams.get("checkout") === "success" ||
    searchParams.get("checkout") === "whatsapp_api";
  const oauthSuccess =
    searchParams.get("oauth") === "success" ||
    (typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("oauth") === "success");
  const linkRequired = searchParams.get("oauth") === "link_required";
  const oauthProvider = searchParams.get("provider");
  const checkoutEmail = searchParams.get("email") || "";
  const selectedPlan = searchParams.get("plan") ? readSelectedPlan(searchParams.get("plan")) : null;
  const stateFrom = useMemo(() => {
    const fromState = (location.state as { from?: string } | null)?.from;
    return sanitizeInternalRedirect(fromState);
  }, [location.state]);
  const queryRedirect = useMemo(
    () =>
      sanitizeInternalRedirect(searchParams.get("redirect")) || stateFrom,
    [searchParams, stateFrom]
  );

  useEffect(() => {
    if (queryRedirect && queryRedirect !== "/") {
      rememberPostLoginRedirect(queryRedirect);
    }
  }, [queryRedirect]);

  useEffect(() => {
    let alive = true;
    void fetchBizuplyAuthProviders().then((list) => {
      if (alive) setSocialProviders(list);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const fromQuery = oauthErrorMessage(
      searchParams.get("oauth_error"),
      oauthProvider,
      t
    );
    if (fromQuery) setLoginError(fromQuery);
  }, [oauthProvider, searchParams, t]);

  const finishOauthSession = async () => {
    clearRefreshDead();
    const session = peekCompletedRefresh() || (await refreshSessionOnce());
    const accessToken = session.accessToken;
    if (!accessToken) {
      throw new Error("NO_REFRESH_TOKEN");
    }
    const refreshedUser = session.user as LoginUser | null;
    const profileReady =
      Boolean(refreshedUser?.role) &&
      (String(refreshedUser?.role || "").toLowerCase() !== "business" ||
        Boolean(
          refreshedUser?.entitlements &&
            typeof refreshedUser.entitlements === "object"
        ));
    const data = profileReady
      ? refreshedUser
      : (
          await API.get("/auth/me", {
            headers: { Authorization: `Bearer ${accessToken}` },
          })
        ).data;
    loginWithToken(data, accessToken, { skipRedirect: true });
    const loggedInUser = data as LoginUser;
    const role = String(loggedInUser?.role || "").toLowerCase();
    if (
      role === "business" &&
      (loggedInUser?.mustChangePassword || loggedInUser?.isTempPassword)
    ) {
      clearPostLoginRedirect();
      navigate("/change-password", { replace: true });
      return;
    }
    if (await continueToSelectedPlanCheckout(loggedInUser)) return;
    const finalRedirect = resolvePostLoginDestination({
      role: loggedInUser?.role,
      businessId: loggedInUser?.businessId,
      hasAccess: loggedInUser?.hasAccess !== false,
      accountKind: loggedInUser?.accountKind ?? null,
      enabledModules: loggedInUser?.enabledModules ?? null,
      subscriptionPlan: loggedInUser?.subscriptionPlan ?? null,
      activeProducts: loggedInUser?.activeProducts ?? null,
      entitlements: loggedInUser?.entitlements ?? null,
      queryRedirect,
      storedRedirect: null,
    });
    if (queryRedirect && isCompatibleRedirect(role, queryRedirect)) {
      rememberPostLoginRedirect(queryRedirect);
    } else {
      clearPostLoginRedirect();
    }
    navigate(finalRedirect, { replace: true });
  };

  useEffect(() => {
    if (!oauthSuccess) return;
    let cancelled = false;
    setSocialBusy("oauth");
    setOauthFailed(false);
    (async () => {
      try {
        await finishOauthSession();
      } catch {
        if (!cancelled) {
          setSocialBusy(null);
          setOauthFailed(true);
          setLoginError(t("login.oauth.errors.session"));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [oauthSuccess]);

  useEffect(() => {
    if (!linkRequired) return;
    let alive = true;
    (async () => {
      try {
        const { data } = await API.get("/auth/oauth/link-preview");
        if (!alive) return;
        setLinkEmail(String(data?.email || ""));
        setLinkEmailMasked(String(data?.emailMasked || data?.email || ""));
        setLinkProvider(String(data?.provider || oauthProvider || ""));
        const hasPassword = data?.hasPassword !== false;
        setLinkHasPassword(hasPassword);
      } catch {
        if (!alive) return;
        setLoginError(t("login.oauth.errors.state_invalid"));
      }
    })();
    return () => {
      alive = false;
    };
  }, [linkRequired, oauthProvider, t]);

  useEffect(() => {
    const remembered = localStorage.getItem("bizuply_remember_email");
    const emailFromCheckout = checkoutEmail.trim().toLowerCase();
    if (emailFromCheckout) {
      setForm((prev) => ({ ...prev, email: emailFromCheckout }));
      setRememberMe(true);
      return;
    }
    if (remembered) {
      setForm((prev) => ({ ...prev, email: remembered }));
      setRememberMe(true);
    }
  }, [checkoutEmail]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === "email" || name === "password") {
      setFieldError((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const finishPasswordOrOtpLogin = async (
    loginResult: LoginResponse & { accessToken?: string },
    opts?: { viaOtp?: boolean }
  ) => {
    const loggedInUser = loginResult?.user;
    const role = String(loggedInUser?.role || "").toLowerCase();

    if (
      !opts?.viaOtp &&
      role === "business" &&
      (loggedInUser?.mustChangePassword || loggedInUser?.isTempPassword)
    ) {
      clearPostLoginRedirect();
      navigate("/change-password", { replace: true });
      return;
    }

    if (await continueToSelectedPlanCheckout(loggedInUser)) return;

    const finalRedirect = resolvePostLoginDestination({
      role: loggedInUser?.role,
      businessId: loggedInUser?.businessId,
      hasAccess: loggedInUser?.hasAccess !== false,
      accountKind: loggedInUser?.accountKind ?? null,
      enabledModules: loggedInUser?.enabledModules ?? null,
      subscriptionPlan: loggedInUser?.subscriptionPlan ?? null,
      activeProducts: loggedInUser?.activeProducts ?? null,
      entitlements: loggedInUser?.entitlements ?? null,
      queryRedirect,
      storedRedirect: loginResult?.redirectUrl || null,
    });

    if (queryRedirect && isCompatibleRedirect(role, queryRedirect)) {
      rememberPostLoginRedirect(queryRedirect);
    } else {
      clearPostLoginRedirect();
    }

    const lang = normalizeLanguage(searchParams.get("lang"));
    const withReviewLang = (path: string) => {
      if (!lang || lang === "en") return path;
      const [pathname, search = ""] = String(path || "/").split("?");
      const params = new URLSearchParams(search);
      params.set("lang", lang);
      const query = params.toString();
      return query ? `${pathname}?${query}` : pathname;
    };

    navigate(withReviewLang(finalRedirect), { replace: true });

    setTimeout(() => {
      if (typeof fetchNotifications === "function") {
        fetchNotifications();
      }
    }, 1000);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError("");

    // Prefer live DOM values so browser autofill (dots in the field without
    // a React onChange) still submits email/password correctly.
    const formData = new FormData(e.currentTarget);
    const emailValue = String(formData.get("email") || form.email || "");
    const passwordValue = String(formData.get("password") || form.password || "");

    const nextFieldError: { email?: string; password?: string } = {};
    if (!emailValue.trim()) nextFieldError.email = t("login.errors.enterEmail");
    if (!passwordValue) nextFieldError.password = t("login.errors.enterCredentials");
    if (nextFieldError.email || nextFieldError.password) {
      setFieldError(nextFieldError);
      setLoginError("");
      return;
    }
    setFieldError({});

    setLoading(true);

    try {
      const cleanEmail = emailValue.trim().toLowerCase();

      if (rememberMe) {
        localStorage.setItem("bizuply_remember_email", cleanEmail);
      } else {
        localStorage.removeItem("bizuply_remember_email");
      }

      const loginResult = (await login(cleanEmail, passwordValue, {
        skipRedirect: true,
        rememberMe,
      })) as LoginResponse;

      await finishPasswordOrOtpLogin(loginResult);
    } catch (err) {
      const message = messageForLoginFailure(err, t);
      setFieldError({ password: message });
      setLoginError("");
    } finally {
      setLoading(false);
    }
  };

  const continueToSelectedPlanCheckout = async (user: LoginUser | null | undefined) => {
    if (!selectedPlan) return false;
    if (userAlreadyHasPlan(user, selectedPlan)) {
      clearSelectedPlan();
      return false;
    }
    try {
      const { data } = await API.post("/stripe/create-checkout-session", {
        plan: selectedPlan,
        includeWebsiteAddon: false,
        language: normalizeLanguage(i18n.language) || "en",
      });
      if (!data?.url) {
        setLoginError(t("register.checkoutFailed"));
        return true;
      }
      window.location.href = data.url;
      return true;
    } catch {
      setLoginError(t("register.checkoutFailed"));
      return true;
    }
  };

  const handleSocialStart = (provider: SocialProvider) => {
    setLoginError("");
    setSocialBusy(provider);
    startBizuplySocialAuth(provider, {
      intent: selectedPlan ? "signup" : "login",
      language: normalizeLanguage(i18n.language) || "en",
      plan: selectedPlan,
      redirect: queryRedirect,
    });
  };

  const providerLabel =
    linkProvider === "microsoft" ? t("login.providerMicrosoft") : t("login.providerGoogle");

  const sendLinkEmail = async () => {
    setLoginError("");
    setLinkEmailSending(true);
    try {
      await API.post("/auth/oauth/link-email/send", {});
      setLinkEmailSent(true);
    } catch (err) {
      const apiErr = err as { response?: { data?: { code?: string } } };
      const code = apiErr.response?.data?.code || "otp_send_failed";
      setLoginError(oauthErrorMessage(code, linkProvider, t) || t(`login.oauth.errors.${code}`));
    } finally {
      setLinkEmailSending(false);
    }
  };

  const handleLinkSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError("");
    const formData = new FormData(e.currentTarget);
    setSocialBusy("link");
    try {
      if (!linkHasPassword) {
        setLoginError(t("login.oauth.linkEmailHint", { email: linkEmailMasked || linkEmail }));
        setSocialBusy(null);
        return;
      }
      const passwordValue = String(formData.get("password") || form.password || "");
      if (!passwordValue) {
        setLoginError(t("login.oauth.errors.incorrect_password"));
        setSocialBusy(null);
        return;
      }
      await API.post("/auth/oauth/link", { password: passwordValue });
      await finishOauthSession();
    } catch (err) {
      const apiErr = err as {
        response?: { status?: number; data?: { code?: string; linked?: boolean } };
      };
      const status = apiErr.response?.status;
      const code = apiErr.response?.data?.code;
      const linked = apiErr.response?.data?.linked === true;
      // Prefer precise server codes (OTP vs session vs missing cookies) over a
      // generic provider_error so the user knows whether to resend a code.
      let mapped =
        code ||
        (status === 404 || status === 400 ? "state_invalid" : null) ||
        (linked ? "link_session" : null);
      if (!mapped) {
        mapped = "incorrect_password";
      }
      setLoginError(
        oauthErrorMessage(mapped, linkProvider, t) || t(`login.oauth.errors.${mapped}`)
      );
      setSocialBusy(null);
    }
  };

  // Keep the form mounted while submitting so API errors stay visible.
  // Skeleton is only for the initial dashboard-chunk preload.
  // A successful return from Google or Microsoft must never paint the login form.
  if (oauthSuccess && !oauthFailed) {
    return <BizuplyLoader fullScreen label={t("login.oauth.completing")} />;
  }

  if (oauthFailed) {
    return (
      <AuthShell centered withSiteHeader={false}>
        <AuthCard
          productLogo={!geoHost}
          title={t("login.welcomeTitle")}
          subtitle={t("login.welcomeLead")}
        >
          <p className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-bold leading-6 text-rose-800" role="alert">
            {loginError || t("login.oauth.errors.session")}
          </p>
          <button
            type="button"
            className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-2xl bg-violet-700 px-4 text-sm font-black text-white"
            onClick={() => {
              setOauthFailed(false);
              setLoginError("");
              setSocialBusy("oauth");
              void finishOauthSession().catch(() => {
                setSocialBusy(null);
                setOauthFailed(true);
                setLoginError(t("login.oauth.errors.session"));
              });
            }}
          >
            {t("login.oauth.retry")}
          </button>
          <button
            type="button"
            className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-2xl border border-slate-200 px-4 text-sm font-black text-slate-700"
            onClick={() => {
              setOauthFailed(false);
              setLoginError("");
              setSocialBusy(null);
              navigate("/login", { replace: true });
            }}
          >
            {t("login.oauth.backToLogin")}
          </button>
        </AuthCard>
      </AuthShell>
    );
  }

  if (!dashPreloadDone) {
    return <LoginFormSkeleton />;
  }

  return (
    <AuthShell centered withSiteHeader={false}>
      <AuthCard
        productLogo={!geoHost}
        title={geoHost ? "נראות במנועי מענה" : t("login.welcomeTitle")}
        subtitle={
          geoHost
            ? "התחברות למערכת ניטור GEO — בעלים בלבד"
            : t("login.welcomeLead")
        }
      >
        <form
          onSubmit={linkRequired ? handleLinkSubmit : handleSubmit}
          noValidate
          className="auth-login auth-stagger space-y-4"
        >
          {checkoutReturnPending ? (
            <p
              className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-bold leading-6 text-amber-900"
              role="status"
            >
              {t("checkoutReturn.unknown")}
            </p>
          ) : null}
          {oauthSuccess || socialBusy === "oauth" ? (
            <p
              className="rounded-2xl border border-violet-100 bg-violet-50 px-4 py-3 text-sm font-bold leading-6 text-violet-800"
              role="status"
            >
              {t("login.oauth.completing")}
            </p>
          ) : null}
          {linkRequired ? (
            <>
              <p
                className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-bold leading-6 text-amber-800"
                role="status"
              >
                {t("login.oauth.linkFound", { provider: providerLabel })}
              </p>
              <div className="space-y-3 text-start">
                <p className="text-sm font-semibold leading-6 text-slate-600">
                  {t("login.oauth.linkSubtitle", {
                    provider: providerLabel,
                    email: linkEmailMasked || linkEmail || t("login.emailLabel"),
                  })}
                </p>
                <button
                  type="button"
                  onClick={() => void sendLinkEmail()}
                  disabled={linkEmailSending || socialBusy !== null}
                  className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-violet-700 px-4 text-sm font-black text-white disabled:opacity-70"
                >
                  {linkEmailSending ? t("login.oauth.linkEmailSending") : t("login.oauth.linkEmailSend")}
                </button>
                {linkEmailSent ? (
                  <p className="text-sm font-semibold leading-6 text-slate-600" role="status">
                    {t("login.oauth.linkEmailSent", { email: linkEmailMasked || linkEmail })}
                  </p>
                ) : null}
              </div>
              {linkHasPassword ? (
                <div className="text-start">
                  <p className="mb-3 text-sm font-semibold leading-6 text-slate-600">
                    {t("login.oauth.linkOrPassword")}
                  </p>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    {t("login.passwordLabel")}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      disabled={loading || socialBusy === "link"}
                      required
                      autoComplete="current-password"
                      placeholder="••••••••"
                      dir="ltr"
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-white pe-11 ps-12 text-start text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-300 focus:ring-4 focus:ring-violet-100 disabled:opacity-70"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? t("login.hidePassword") : t("login.showPassword")}
                      className="absolute start-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-slate-400 transition hover:bg-slate-50 hover:text-slate-700"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  <div className="pt-2 text-sm font-semibold">
                    <Link
                      to="/forgot-password"
                      className="text-slate-500 transition hover:text-violet-700"
                    >
                      {t("login.forgotPassword")}
                    </Link>
                  </div>
                  <p className="pt-2 text-sm font-semibold leading-6 text-slate-500">
                    {t("login.oauth.linkSetPassword")}
                  </p>
                </div>
              ) : (
                <p className="text-sm font-semibold leading-6 text-slate-600">
                  {t("login.oauth.linkNoPassword", { provider: providerLabel })}
                </p>
              )}
            </>
          ) : (
            <>
              <div className="text-start">
                <label htmlFor="email" className="auth-login__label">
                  {t("login.emailLabel")}
                </label>
                <div className="auth-login__field">
                  <Mail className="auth-login__icon" size={16} aria-hidden="true" />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    disabled={loading}
                    autoComplete="email"
                    inputMode="email"
                    dir="ltr"
                    aria-invalid={fieldError.email ? true : undefined}
                    aria-describedby={fieldError.email ? "email-error" : undefined}
                    className="auth-login__input"
                  />
                </div>
                {fieldError.email ? (
                  <p id="email-error" className="auth-login__error" role="alert">{fieldError.email}</p>
                ) : null}
              </div>

              <div className="text-start">
                <label htmlFor="password" className="auth-login__label">
                  {t("login.passwordLabel")}
                </label>
                <div className="auth-login__field">
                  <Lock className="auth-login__icon" size={16} aria-hidden="true" />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    disabled={loading}
                    autoComplete="current-password"
                    dir="ltr"
                    aria-invalid={fieldError.password ? true : undefined}
                    aria-describedby={fieldError.password ? "password-error" : undefined}
                    className="auth-login__input auth-login__input--secret"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t("login.hidePassword") : t("login.showPassword")}
                    className="auth-login__eye"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {fieldError.password ? (
                  <p id="password-error" className="auth-login__error" role="alert">{fieldError.password}</p>
                ) : null}
              </div>

              <div className="auth-login__row">
                <label className="auth-login__check">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  {t("login.rememberShort")}
                </label>
                <Link to="/forgot-password">{t("login.forgotShort")}</Link>
              </div>
            </>
          )}

          {loginError ? (
            <p
              className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-bold leading-6 text-rose-600"
              role="alert"
            >
              {loginError}
            </p>
          ) : null}

          {linkRequired && !linkHasPassword ? null : (
          <button
            type="submit"
            disabled={loading || socialBusy !== null}
            aria-busy={loading || undefined}
            className="auth-login__submit"
          >
            {loading || socialBusy === "link" ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
            <span>
              {linkRequired
                ? socialBusy === "link"
                  ? t("login.oauth.linking")
                  : t("login.oauth.linkSubmit")
                : loading
                  ? t("login.loggingIn")
                  : t("login.signIn")}
            </span>
            {!loading && socialBusy !== "link" ? (
              <ArrowRight size={16} aria-hidden="true" className="auth-login__arrow" />
            ) : null}
          </button>
          )}

          {linkRequired ? (
            <p className="pt-2 text-center text-sm font-semibold text-slate-600">
              {t("login.oauth.linkKeepData")}
            </p>
          ) : geoHost ? null : (
            <p className="auth-login__foot">
              {t("login.accountPrompt")}{" "}
              <Link to={selectedPlan ? `/register?plan=${encodeURIComponent(selectedPlan)}` : whiteLabelEnabled ? "/plans" : "/register"}>
                {t("login.registerShort")}
              </Link>
            </p>
          )}
          {!linkRequired ? (
            <>
              <p className="auth-login__or">{t("login.orSoft")}</p>
              <SocialAuthButtons
                providers={socialProviders}
                labels={{
                  google: t("login.continueGoogle"),
                  microsoft: t("login.continueMicrosoft"),
                }}
                orLabel={t("login.orSoft")}
                redirectingLabel={t("login.redirecting")}
                busy={socialBusy}
                onStart={handleSocialStart}
                layout="pair"
                divider="none"
              />
            </>
          ) : null}
        </form>
      </AuthCard>
    </AuthShell>
  );
}
