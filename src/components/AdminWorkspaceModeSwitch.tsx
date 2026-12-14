import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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

function workspaceErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    const message = String((error as { message?: unknown }).message || "").trim();
    if (message) return message;
  }
  return "לא ניתן לפתוח את סביבת העבודה של Bizuply";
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
