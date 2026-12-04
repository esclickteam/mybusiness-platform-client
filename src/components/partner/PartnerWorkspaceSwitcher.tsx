import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { fetchPartnerClients } from "../../lib/partnerApi";
import {
  fetchPartnerWorkspaces,
  readWorkspaceChoice,
  writeWorkspaceChoice,
  type WorkspaceChoice,
  type WorkspaceMode,
} from "../../lib/partnerWorkspace";

type ClientOption = { id: string; name: string; canEnter: boolean };

type Props = {
  onChange?: (choice: WorkspaceChoice | null) => void;
};

export default function PartnerWorkspaceSwitcher({ onChange }: Props) {
  const { t } = useTranslation();
  const [choice, setChoice] = useState<WorkspaceChoice | null>(() => readWorkspaceChoice());
  const [ownAvailable, setOwnAvailable] = useState(true);
  const [demoAvailable, setDemoAvailable] = useState(true);
  const [clients, setClients] = useState<ClientOption[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [workspaces, listed] = await Promise.all([
          fetchPartnerWorkspaces(),
          fetchPartnerClients({ status: "active", limit: 50, page: 1 }),
        ]);
        if (cancelled) return;
        setOwnAvailable(Boolean(workspaces.own?.available));
        setDemoAvailable(Boolean(workspaces.demo?.available));
        setClients(
          (listed.items || []).map((row) => ({
            id: row._id,
            name: row.contact?.businessName || row.contact?.contactName || row.contact?.email || row._id,
            canEnter: Boolean(row.canEnterClient),
          }))
        );
      } catch {
        if (!cancelled) {
          setOwnAvailable(false);
          setDemoAvailable(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function update(next: WorkspaceChoice | null) {
    setChoice(next);
    writeWorkspaceChoice(next);
    onChange?.(next);
  }

  function selectMode(mode: WorkspaceMode) {
    if (mode === "own" && !ownAvailable) return;
    if (mode === "demo" && !demoAvailable) return;
    if (mode === "client") {
      update({ mode, clientId: choice?.mode === "client" ? choice.clientId : undefined, label: choice?.label });
      return;
    }
    const label = mode === "own" ? t("partnerWorkspace.modeOwn") : t("partnerWorkspace.modeDemo");
    update({ mode, label });
  }

  const modeButton = (mode: WorkspaceMode, label: string, disabled = false) => (
    <button
      key={mode}
      type="button"
      disabled={disabled}
      onClick={() => selectMode(mode)}
      className={[
        "rounded-full px-3 py-1.5 text-xs font-black transition",
        choice?.mode === mode
          ? "bg-[#2541F5] text-white"
          : "bg-white text-slate-600 hover:text-slate-900",
        disabled ? "cursor-not-allowed opacity-40" : "",
      ].join(" ")}
    >
      {label}
    </button>
  );

  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-2xl border border-slate-200 bg-white/80 p-2 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="px-1 text-[10px] font-black uppercase tracking-[0.14em] text-[#2541F5]">
          {t("partnerWorkspace.currentMode")}
        </span>
        {modeButton("own", t("partnerWorkspace.modeOwn"), !ownAvailable)}
        {modeButton("client", t("partnerWorkspace.modeClient"))}
        {modeButton("demo", t("partnerWorkspace.modeDemo"), !demoAvailable)}
      </div>
      {choice?.mode === "client" ? (
        <label className="flex min-w-0 flex-col gap-1 px-1 text-xs font-bold text-slate-500">
          {t("partnerWorkspace.pickClient")}
          <select
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-black text-slate-800"
            value={choice.clientId || ""}
            onChange={(event) => {
              const client = clients.find((item) => item.id === event.target.value);
              update({
                mode: "client",
                clientId: event.target.value || undefined,
                label: client?.name,
              });
            }}
          >
            <option value="">{t("partnerWorkspace.pickClient")}</option>
            {clients.filter((item) => item.canEnter).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          {!clients.some((item) => item.canEnter) ? (
            <span>{t("partnerWorkspace.noClients")}</span>
          ) : null}
        </label>
      ) : (
        <p className="px-1 text-xs font-bold text-slate-500">
          {choice?.mode === "own"
            ? t("partnerWorkspace.ownHint")
            : choice?.mode === "demo"
              ? t("partnerWorkspace.demoHint")
              : t("partnerWorkspace.clientHint")}
        </p>
      )}
    </div>
  );
}
