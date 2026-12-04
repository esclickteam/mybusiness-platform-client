import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  BarChart3,
  CalendarDays,
  CreditCard,
  Globe2,
  Handshake,
  LayoutDashboard,
  LayoutTemplate,
  Megaphone,
  MessageCircle,
  PencilLine,
  Sparkles,
  Workflow,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  PARTNER_BUSINESS_TOOLS,
  enterPartnerWorkspace,
  readWorkspaceChoice,
  toolById,
  workspaceChoiceReady,
  workspaceError,
  type WorkspaceChoice,
} from "../../lib/partnerWorkspace";

const ICONS = {
  meta: Megaphone,
  whatsapp: MessageCircle,
  crm: Globe2,
  automations: Workflow,
  website: LayoutTemplate,
  pages: PencilLine,
  appointments: CalendarDays,
  advisor: Sparkles,
  reports: BarChart3,
  dashboard: LayoutDashboard,
  collab: Handshake,
  billing: CreditCard,
} as const;

export default function PartnerBusinessTools() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { loginWithToken } = useAuth() as {
    loginWithToken?: (user: unknown, token: string, options?: { skipRedirect?: boolean }) => void;
  };
  const [choice, setChoice] = useState<WorkspaceChoice | null>(() => readWorkspaceChoice());
  const [error, setError] = useState("");
  const [opening, setOpening] = useState("");
  const launched = useRef("");

  async function openTool(toolId: string, current = choice) {
    const tool = toolById(toolId);
    if (!tool) return;
    if (!workspaceChoiceReady(current)) {
      setError(t("partnerWorkspace.pendingTool"));
      return;
    }
    setOpening(toolId);
    setError("");
    try {
      const data = await enterPartnerWorkspace(current as WorkspaceChoice);
      const businessId = data.user?.businessId || data.user?.managedBusinessId;
      if (!businessId) throw new Error("missing business");
      loginWithToken?.(data.user, data.token, { skipRedirect: true });
      navigate(`/business/${businessId}/dashboard/${tool.path}`, { replace: true });
    } catch (err) {
      setError(workspaceError(err, t));
      setOpening("");
    }
  }

  useEffect(() => {
    const sync = () => setChoice(readWorkspaceChoice());
    window.addEventListener("partner-workspace-choice", sync);
    return () => window.removeEventListener("partner-workspace-choice", sync);
  }, []);

  useEffect(() => {
    const toolId = params.get("tool") || "";
    const key = `${toolId}:${choice?.mode || ""}:${choice?.clientId || ""}`;
    if (!toolId || !workspaceChoiceReady(choice) || launched.current === key) return;
    launched.current = key;
    void openTool(toolId, choice);
    // openTool is recreated each render; the ref guards a single launch per choice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, choice]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-black text-slate-900">{t("partnerWorkspace.title")}</h2>
        <p className="mt-1 max-w-3xl text-sm font-bold text-slate-500">{t("partnerWorkspace.subtitle")}</p>
      </div>
      {error ? (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">{error}</p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {PARTNER_BUSINESS_TOOLS.map((tool) => {
          const Icon = ICONS[tool.id as keyof typeof ICONS] || LayoutDashboard;
          return (
            <button
              key={tool.id}
              type="button"
              disabled={Boolean(opening)}
              onClick={() => void openTool(tool.id)}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 text-start shadow-sm transition hover:border-[#2541F5]/40 disabled:opacity-60"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#F1ECFB] text-[#2541F5]">
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-black text-slate-900">{t(tool.labelKey)}</span>
                <span className="block text-xs font-bold text-slate-500">
                  {opening === tool.id ? t("partnerWorkspace.opening") : t("partnerWorkspace.open")}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
