import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import i18n from "../i18n/i18n";
import { useAuth } from "../context/AuthContext";
import {
  enterBizuplyWorkspace,
  getBizuplyWorkspaceMode,
  leaveBizuplyWorkspace,
} from "../utils/bizuplyWorkspace";

type Props = {
  systemLabel: string;
  workspaceLabel: string;
  variant?: "admin" | "business";
};

const WORKSPACE_ERRORS: Record<string, Record<string, string>> = {
  he: {
    BIZUPLY_WORKSPACE_OWNER_MISSING: "לא נמצא אדמין ראשי לסביבת העבודה של Bizuply",
    BIZUPLY_WORKSPACE_FORBIDDEN: "אין הרשאה לסביבת העבודה של Bizuply",
    BIZUPLY_WORKSPACE_ERROR: "לא ניתן לפתוח את סביבת העבודה של Bizuply",
  },
  en: {
    BIZUPLY_WORKSPACE_OWNER_MISSING: "No primary admin was found for the Bizuply workspace",
    BIZUPLY_WORKSPACE_FORBIDDEN: "You do not have permission to open the Bizuply workspace",
    BIZUPLY_WORKSPACE_ERROR: "The Bizuply workspace could not be opened",
  },
  es: {
    BIZUPLY_WORKSPACE_OWNER_MISSING: "No se encontró un administrador principal para el espacio de trabajo de Bizuply",
    BIZUPLY_WORKSPACE_FORBIDDEN: "No tienes permiso para abrir el espacio de trabajo de Bizuply",
    BIZUPLY_WORKSPACE_ERROR: "No se pudo abrir el espacio de trabajo de Bizuply",
  },
  pt: {
    BIZUPLY_WORKSPACE_OWNER_MISSING: "Não foi encontrado um administrador principal para o ambiente de trabalho da Bizuply",
    BIZUPLY_WORKSPACE_FORBIDDEN: "Você não tem permissão para abrir o ambiente de trabalho da Bizuply",
    BIZUPLY_WORKSPACE_ERROR: "Não foi possível abrir o ambiente de trabalho da Bizuply",
  },
  ar: {
    BIZUPLY_WORKSPACE_OWNER_MISSING: "لم يتم العثور على مدير رئيسي لمساحة عمل Bizuply",
    BIZUPLY_WORKSPACE_FORBIDDEN: "ليست لديك صلاحية لفتح مساحة عمل Bizuply",
    BIZUPLY_WORKSPACE_ERROR: "تعذر فتح مساحة عمل Bizuply",
  },
};

function workspaceLanguage(language: string) {
  const code = String(language || "he").toLowerCase();
  if (code.startsWith("pt")) return "pt";
  if (code.startsWith("he") || code.startsWith("iw")) return "he";
  if (code.startsWith("es")) return "es";
  if (code.startsWith("ar")) return "ar";
  if (code.startsWith("en")) return "en";
  return "he";
}

function workspaceErrorMessage(error: unknown) {
  const language = workspaceLanguage(i18n.language);
  const messages = WORKSPACE_ERRORS[language] || WORKSPACE_ERRORS.he;
  const code =
    error && typeof error === "object" && "code" in error
      ? String((error as { code?: unknown }).code || "").trim()
      : "";
  if (code && messages[code]) return messages[code];
  if (error && typeof error === "object" && "message" in error) {
    const message = String((error as { message?: unknown }).message || "").trim();
    if (message && message !== "Primary admin was not found for the Bizuply workspace") return message;
  }
  return messages.BIZUPLY_WORKSPACE_ERROR;
}

export default function AdminWorkspaceModeSwitch({
  systemLabel,
  workspaceLabel,
  variant = "admin",
}: Props) {
  const { user, refreshUser } = useAuth() as {
    user?: { role?: string } | null;
    refreshUser?: (force?: boolean) => Promise<unknown>;
  };
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inWorkspace =
    getBizuplyWorkspaceMode() === "workspace" ||
    location.pathname.startsWith("/business/");

  if (user?.role !== "admin") return null;

  const workspaceActive =
    getBizuplyWorkspaceMode() === "workspace" &&
    location.pathname.startsWith("/business/");

  async function openWorkspace() {
    if (busy || workspaceActive) return;
    setBusy(true);
    setError("");
    try {
      const context = await enterBizuplyWorkspace();
      await refreshUser?.(true);
      navigate(context.dashboardPath || `/business/${context.businessId}/dashboard/dashboard`);
    } catch (err) {
      setError(workspaceErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function openAdmin() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      leaveBizuplyWorkspace();
      await refreshUser?.(true);
      navigate("/admin/dashboard");
    } finally {
      setBusy(false);
    }
  }

  const base =
    variant === "admin"
      ? "biz-admin-mode-switch"
      : "inline-flex h-8 shrink-0 items-center rounded-[8px] border border-[#E0E6F0] bg-white p-0.5 text-xs font-semibold";
  const buttonClass = (active: boolean, workspaceButton = false) =>
    variant === "admin"
      ? [active ? "is-active" : undefined, workspaceButton ? "is-workspace" : undefined]
          .filter(Boolean)
          .join(" ") || undefined
      : [
          "h-7 whitespace-nowrap rounded-[6px] px-2.5",
          active ? "bg-[#EEF2FF] text-[#2541F5]" : "text-[#475569]",
        ].join(" ");

  return (
    <div className="biz-admin-workspace-entry">
      <div className={base} role="group" aria-label={workspaceLabel} data-testid="admin-workspace-mode-switch">
        <button
          type="button"
          className={buttonClass(!workspaceActive)}
          aria-pressed={!workspaceActive}
          disabled={busy}
          onClick={() => {
            void openAdmin();
          }}
        >
          {systemLabel}
        </button>
        <button
          type="button"
          className={buttonClass(workspaceActive, true)}
          aria-pressed={workspaceActive}
          disabled={busy}
          onClick={() => {
            void openWorkspace();
          }}
        >
          {workspaceLabel}
        </button>
        <span className="sr-only">{inWorkspace ? workspaceLabel : systemLabel}</span>
      </div>
      {error ? (
        <p className="biz-admin-workspace-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
