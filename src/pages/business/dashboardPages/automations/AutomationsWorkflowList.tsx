import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import {
  Copy,
  History,
  MoreHorizontal,
  Pause,
  PencilLine,
  Play,
  Trash2,
} from "lucide-react";
import type { AutomationWorkflow } from "../../../../api/automationWorkflowApi";
import {
  formatRelativeTime,
  getLastResultLabel,
  getStatusLabel,
  getTriggerLabel,
  getWorkflowStatus,
  workflowSuccessRate,
} from "./automationUiHelpers";

type Props = {
  workflows: AutomationWorkflow[];
  readOnly: boolean;
  writeBlockedTitle?: string;
  onDuplicate: (workflow: AutomationWorkflow) => void;
  onToggleLifecycle: (workflow: AutomationWorkflow) => void;
  onSetFolder: (workflow: AutomationWorkflow, folder: string) => void;
  onHistory: (workflow: AutomationWorkflow) => void;
  onDelete: (workflow: AutomationWorkflow) => void;
};

function guidedSalesAnchorId(workflows: AutomationWorkflow[]) {
  const marked = workflows.find((workflow) => workflow.folder === "guided-sales");
  if (marked?._id) return String(marked._id);
  const story = workflows.find(
    (workflow) =>
      workflow.recipeId === "lead_no_response" &&
      !String(workflow.name || "").startsWith("[Demo]")
  );
  return story?._id ? String(story._id) : "";
}

function RowActionsMenu({
  workflow,
  readOnly,
  writeBlockedTitle,
  onEdit,
  onDuplicate,
  onToggleLifecycle,
  onSetFolder,
  onHistory,
  onDelete,
}: {
  workflow: AutomationWorkflow;
  readOnly: boolean;
  writeBlockedTitle?: string;
  onEdit: () => void;
  onDuplicate: () => void;
  onToggleLifecycle: () => void;
  onSetFolder: (folder: string) => void;
  onHistory: () => void;
  onDelete: () => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [folderDraft, setFolderDraft] = useState(workflow.folder || "");
  const rootRef = useRef<HTMLDivElement | null>(null);
  const status = getWorkflowStatus(workflow);
  const canToggle = status === "active" || status === "paused";

  useEffect(() => {
    if (!open) return;
    const onDoc = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="ax-menu" ref={rootRef}>
      <button
        type="button"
        className="ax-menu__trigger"
        aria-label={t("automations.list.actionsAria", "Actions")}
        aria-expanded={open}
        onClick={(event) => {
          event.stopPropagation();
          setOpen((value) => !value);
        }}
      >
        <MoreHorizontal size={16} />
      </button>
      {open ? (
        <div className="ax-menu__panel" role="menu">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
          >
            <PencilLine size={14} />
            {t("automations.list.edit", "Edit")}
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={readOnly}
            title={writeBlockedTitle}
            onClick={() => {
              setOpen(false);
              onDuplicate();
            }}
          >
            <Copy size={14} />
            {t("automations.list.duplicate", "Duplicate")}
          </button>
          {canToggle ? (
            <button
              type="button"
              role="menuitem"
              disabled={readOnly}
              title={writeBlockedTitle}
              onClick={() => {
                setOpen(false);
                onToggleLifecycle();
              }}
            >
              {status === "active" ? <Pause size={14} /> : <Play size={14} />}
              {status === "active"
                ? t("automations.toolbar.pause")
                : t("automations.toolbar.resume")}
            </button>
          ) : null}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onHistory();
            }}
          >
            <History size={14} />
            {t("automations.layout.runs")}
          </button>
          <label className="ax-menu__folder">
            <span>{t("automations.list.folder", "Folder")}</span>
            <input
              value={folderDraft}
              maxLength={80}
              placeholder={t("automations.list.folderPlaceholder", "Folder name")}
              onClick={(event) => event.stopPropagation()}
              onChange={(event) => setFolderDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                setOpen(false);
                onSetFolder(folderDraft);
              }}
              onBlur={() => {
                if (folderDraft.trim() === (workflow.folder || "")) return;
                onSetFolder(folderDraft);
              }}
            />
          </label>
          <button
            type="button"
            role="menuitem"
            className="ax-menu__danger"
            disabled={readOnly}
            title={writeBlockedTitle}
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
          >
            <Trash2 size={14} />
            {t("automations.list.delete", "Delete")}
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default function AutomationsWorkflowList({
  workflows,
  readOnly,
  writeBlockedTitle,
  onDuplicate,
  onToggleLifecycle,
  onSetFolder,
  onHistory,
  onDelete,
}: Props) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const salesAnchorId = useMemo(() => guidedSalesAnchorId(workflows), [workflows]);
  useEffect(() => {
    if (!salesAnchorId) return;
    sessionStorage.setItem("guidedDemo.salesWorkflowId", salesAnchorId);
  }, [salesAnchorId]);
  const salesDemoTarget = (workflow: AutomationWorkflow, name: string) =>
    salesAnchorId && String(workflow._id) === salesAnchorId ? name : undefined;

  return (
    <>
      <div className="ax-table-wrap">
        <table className="ax-table">
          <thead>
            <tr>
              <th>{t("automations.list.name", "Automation name")}</th>
              <th>{t("automations.runs.trigger")}</th>
              <th>{t("automations.runs.status")}</th>
              <th>{t("automations.list.lastRun", "Last run")}</th>
              <th>{t("automations.list.executions", "Executions")}</th>
              <th>{t("automations.list.successRate", "Success rate")}</th>
              <th className="ax-table__actions-col">
                {t("automations.runs.actions")}
              </th>
            </tr>
          </thead>
          <tbody>
            {workflows.map((workflow) => {
              const status = getWorkflowStatus(workflow);
              const lastRunAt =
                workflow.lastExecution?.startedAt ||
                workflow.lastExecution?.completedAt ||
                workflow.lastRunAt;
              const runs = Number(workflow.stats?.runs || 0);
              const successRate = workflowSuccessRate(workflow);

              return (
                <tr
                  key={workflow._id}
                  className="ax-table__row"
                  onClick={() => navigate(workflow._id)}
                >
                  <td>
                    <Link
                      to={workflow._id}
                      className="ax-table__name"
                      data-demo-target={salesDemoTarget(workflow, "automations-demo-flow")}
                      data-demo-workflow-id={salesDemoTarget(workflow, String(workflow._id))}
                      onClick={(event) => event.stopPropagation()}
                    >
                      {workflow.name ||
                        t("automations.list.unnamed", "Untitled automation")}
                    </Link>
                    {workflow.description ? (
                      <div className="ax-table__desc">{workflow.description}</div>
                    ) : null}
                    {workflow.folder ? (
                      <div className="ax-table__folder">{workflow.folder}</div>
                    ) : null}
                  </td>
                  <td className="ax-table__muted">{getTriggerLabel(workflow)}</td>
                  <td>
                    <div className="ax-status">
                      <span className={`ax-badge ax-badge--${status}`}>
                        {getStatusLabel(
                          status === "failed" ? "failed" : status,
                          t
                        )}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={status === "active"}
                        aria-label={
                          status === "active"
                            ? t("automations.toolbar.pause")
                            : t("automations.toolbar.resume")
                        }
                        data-demo-target={salesDemoTarget(workflow, "automations-demo-toggle")}
                        data-demo-workflow-id={salesDemoTarget(workflow, String(workflow._id))}
                        className={`ax-switch${status === "active" ? " is-on" : ""}`}
                        disabled={readOnly || (status !== "active" && status !== "paused")}
                        title={writeBlockedTitle}
                        onClick={(event) => {
                          event.stopPropagation();
                          onToggleLifecycle(workflow);
                        }}
                      />
                    </div>
                  </td>
                  <td className="ax-table__muted">
                    {formatRelativeTime(lastRunAt, i18n.language)}
                  </td>
                  <td className="ax-table__muted">{runs}</td>
                  <td className="ax-table__muted">
                    {successRate == null ? "—" : `${successRate}%`}
                  </td>
                  <td
                    className="ax-table__actions-col"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <RowActionsMenu
                      workflow={workflow}
                      readOnly={readOnly}
                      writeBlockedTitle={writeBlockedTitle}
                      onEdit={() => navigate(workflow._id)}
                      onDuplicate={() => onDuplicate(workflow)}
                      onToggleLifecycle={() => onToggleLifecycle(workflow)}
                      onSetFolder={(folder) => onSetFolder(workflow, folder)}
                      onHistory={() => onHistory(workflow)}
                      onDelete={() => onDelete(workflow)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="ax-mobile-list">
        {workflows.map((workflow) => {
          const status = getWorkflowStatus(workflow);
          const result = getLastResultLabel(workflow.lastExecution, t);
          const lastRunAt =
            workflow.lastExecution?.startedAt ||
            workflow.lastExecution?.completedAt ||
            workflow.lastRunAt;
          const successRate = workflowSuccessRate(workflow);

          return (
            <article
              key={workflow._id}
              className="ax-mobile-card"
              onClick={() => navigate(workflow._id)}
            >
              <div className="ax-mobile-card__top">
                <div className="min-w-0">
                  <h3
                    className="ax-mobile-card__name"
                    data-demo-target={salesDemoTarget(workflow, "automations-demo-flow")}
                    data-demo-workflow-id={salesDemoTarget(workflow, String(workflow._id))}
                  >
                    {workflow.name ||
                      t("automations.list.unnamed", "Untitled automation")}
                  </h3>
                  <p className="ax-mobile-card__meta">
                    {getTriggerLabel(workflow)}
                  </p>
                </div>
                <div onClick={(event) => event.stopPropagation()}>
                  <RowActionsMenu
                    workflow={workflow}
                    readOnly={readOnly}
                    writeBlockedTitle={writeBlockedTitle}
                    onEdit={() => navigate(workflow._id)}
                    onDuplicate={() => onDuplicate(workflow)}
                    onToggleLifecycle={() => onToggleLifecycle(workflow)}
                    onSetFolder={(folder) => onSetFolder(workflow, folder)}
                    onHistory={() => onHistory(workflow)}
                    onDelete={() => onDelete(workflow)}
                  />
                </div>
              </div>
              <div className="ax-mobile-card__bottom">
                <button
                  type="button"
                  role="switch"
                  aria-checked={status === "active"}
                  aria-label={
                    status === "active"
                      ? t("automations.toolbar.pause")
                      : t("automations.toolbar.resume")
                  }
                  data-demo-target={salesDemoTarget(workflow, "automations-demo-toggle")}
                  data-demo-workflow-id={salesDemoTarget(workflow, String(workflow._id))}
                  className={`ax-switch${status === "active" ? " is-on" : ""}`}
                  disabled={readOnly || (status !== "active" && status !== "paused")}
                  title={writeBlockedTitle}
                  onClick={(event) => {
                    event.stopPropagation();
                    onToggleLifecycle(workflow);
                  }}
                />
                <span className={`ax-badge ax-badge--${status}`}>
                  {getStatusLabel(status, t)}
                </span>
                <span className="ax-mobile-card__meta">
                  {formatRelativeTime(lastRunAt, i18n.language)}
                </span>
                <span className={`ax-result ax-result--${result.tone}`}>
                  {result.label}
                </span>
                <span className="ax-mobile-card__meta">
                  {successRate == null ? "—" : `${successRate}%`}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
