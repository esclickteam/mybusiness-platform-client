import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  enterBizuplyWorkspace,
  fetchBizuplyWorkspace,
  getBizuplyWorkspaceMode,
  leaveBizuplyWorkspace,
} from "../utils/bizuplyWorkspace";

type Props = {
  systemLabel: string;
  workspaceLabel: string;
  variant?: "admin" | "business";
};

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
  const [allowed, setAllowed] = useState(false);
  const [busy, setBusy] = useState(false);
  const inWorkspace =
    getBizuplyWorkspaceMode() === "workspace" ||
    location.pathname.startsWith("/business/");

  useEffect(() => {
    if (user?.role !== "admin") {
      setAllowed(false);
      return;
    }
    let cancelled = false;
    fetchBizuplyWorkspace()
      .then(() => {
        if (!cancelled) setAllowed(true);
      })
      .catch(() => {
        if (!cancelled) setAllowed(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.role]);

  if (user?.role !== "admin" || !allowed) return null;

  const workspaceActive =
    getBizuplyWorkspaceMode() === "workspace" &&
    location.pathname.startsWith("/business/");

  async function openWorkspace() {
    if (busy || workspaceActive) return;
    setBusy(true);
    try {
      const context = await enterBizuplyWorkspace();
      await refreshUser?.(true);
      navigate(context.dashboardPath || `/business/${context.businessId}/dashboard/dashboard`);
    } finally {
      setBusy(false);
    }
  }

  async function openAdmin() {
    if (busy) return;
    setBusy(true);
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
  const buttonClass = (active: boolean) =>
    variant === "admin"
      ? active
        ? "is-active"
        : undefined
      : [
          "h-7 whitespace-nowrap rounded-[6px] px-2.5",
          active ? "bg-[#EEF2FF] text-[#2541F5]" : "text-[#475569]",
        ].join(" ");

  return (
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
        className={buttonClass(workspaceActive)}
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
  );
}
