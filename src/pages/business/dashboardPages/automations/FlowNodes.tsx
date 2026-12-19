import React, { memo } from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import {
  Clock3,
  GitBranch,
  Zap,
  Play,
  Split,
  UserPlus,
  RefreshCw,
  FileText,
  CalendarPlus,
  CalendarX,
  Bell,
  ShoppingBag,
  CreditCard,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import {
  TYPE_META,
  clampRouteCount,
  ensureRouterPaths,
  nodeSummary,
  type AutomationNodeType,
} from "./automationFlowTypes";
import { getAutomationActionCost } from "./automationActionCost";
import { MixedBidiText } from "./automation-builder/bidiText";
import { formatDemoMoney, getDemoCurrency } from "../../../../guidedDemo/demoCurrency";

function whatsappMessagePrice() {
  const demo = getDemoCurrency();
  if (!demo) return "₪0.20";
  return formatDemoMoney(demo.code === "ILS" ? 0.2 : 0.06);
}

const ICONS = {
  trigger: Play,
  delay: Clock3,
  condition: GitBranch,
  action: Zap,
  router: Split,
} as const;

const TRIGGER_ICONS: Record<string, LucideIcon> = {
  "user-plus": UserPlus,
  "refresh-cw": RefreshCw,
  "file-text": FileText,
  "calendar-plus": CalendarPlus,
  "calendar-x": CalendarX,
  bell: Bell,
  "shopping-bag": ShoppingBag,
  "credit-card": CreditCard,
  play: Play,
  clock: Clock3,
};

const TRIGGER_KEY_ICONS: Record<string, LucideIcon> = {
  new_lead: UserPlus,
  lead_status_changed: RefreshCw,
  form_submitted: FileText,
  appointment_created: CalendarPlus,
  appointment_cancelled: CalendarX,
  appointment_reminder: Bell,
  order_created: ShoppingBag,
  store_order_paid: ShoppingBag,
  payment_succeeded: CreditCard,
  manual: Play,
  scheduled: Clock3,
};

function providerLabel(
  type: AutomationNodeType,
  data: Record<string, unknown>,
  t: TFunction
) {
  if (type === "trigger") return t("automations.catalog.nodeTypes.trigger");
  if (type === "delay") return t("automations.catalog.nodeTypes.delay");
  if (type === "condition") return t("automations.catalog.nodeTypes.condition");
  if (type === "router") return t("automations.catalog.nodeTypes.router");
  const key = String(data.actionKey || "");
  if (key.includes("gmail")) {
    return t("automations.catalog.palette.resultPrefix", { label: "Gmail" });
  }
  if (key.includes("outlook")) {
    return t("automations.catalog.palette.resultPrefix", { label: "Outlook" });
  }
  if (key.includes("calendar")) {
    return t("automations.catalog.palette.resultPrefix", { label: "Calendar" });
  }
  if (key.includes("whatsapp") || key === "send_whatsapp") {
    return t("automations.catalog.palette.resultPrefix", { label: "WhatsApp" });
  }
  if (key.startsWith("ai_")) {
    return t("automations.catalog.palette.resultPrefix", { label: "AI" });
  }
  return t("automations.catalog.nodeTypes.action");
}

function RouteHandles({
  count,
  prefix,
  labels,
}: {
  count: number;
  prefix: string;
  labels?: string[];
}) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => {
        const top = ((index + 1) / (count + 1)) * 100;
        return (
          <React.Fragment key={`${prefix}_${index + 1}`}>
            <Handle
              type="source"
              position={Position.Right}
              id={`${prefix}_${index + 1}`}
              className="af-handle af-handle--route"
              style={{ top: `${top}%` }}
            />
            {labels?.[index] ? (
              <span className="af-route-label" style={{ top: `${top}%` }}>
                {labels[index]}
              </span>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
}

function FlowNodeShell({
  id,
  type,
  data,
  selected,
}: {
  id?: string;
  type: AutomationNodeType;
  data: Record<string, unknown>;
  selected?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const meta = TYPE_META[type];
  const triggerKey = String(data.triggerKey || "");
  const TriggerIcon =
    type === "trigger"
      ? TRIGGER_KEY_ICONS[triggerKey] ||
        TRIGGER_ICONS[String(data.icon || "")] ||
        Play
      : ICONS[type];
  const Icon = type === "trigger" ? TriggerIcon : (type === "action" && String(data.actionKey || "").startsWith("ai_") ? Sparkles : ICONS[type]);
  const rawTitle = String(data.label || meta.title);
  // Saved trigger labels may carry the Hebrew server catalog copy.
  const title =
    type === "trigger" &&
    triggerKey &&
    /[\u0590-\u05FF]/.test(rawTitle) &&
    !String(i18n?.language || "").startsWith("he")
      ? t(`automations.catalog.triggers.${triggerKey}.label`, { defaultValue: rawTitle })
      : rawTitle;
  const summary = nodeSummary(data, type);
  const routeCount = clampRouteCount(data.routeCount, 1);
  const router = type === "router" ? ensureRouterPaths(data) : null;
  const provider = providerLabel(type, data, t);
  const isWhatsAppAction =
    type === "action" &&
    (String(data.actionKey || "").includes("whatsapp") ||
      String(data.actionKey || "") === "send_whatsapp");
  const actionKey = String(data.actionKey || "");
  const isAiAction = actionKey.startsWith("ai_");
  const isFree = !isAiAction && getAutomationActionCost({
    nodeType: type,
    actionKey,
  }) === 0;
  const costLabel = isAiAction
    ? t("automations.flow.aiAction", "Automation action")
    : isFree
      ? t("automations.catalog.noCharge")
      : t("automations.flow.billedAction", "⚡ 1 action");
  const triggerRouteLabels =
    type === "trigger" && routeCount > 1
      ? Array.from({ length: routeCount }, (_, i) =>
          t("automations.catalog.palette.resultN", { n: i + 1 })
        )
      : undefined;
  const showDuplicateSummary =
    type === "trigger"
      ? Boolean(summary) && summary !== title
      : Boolean(summary) && summary !== title;

  return (
    <div
      data-demo-target={id ? `automation-node-${id}` : undefined}
      className={[
        "af-node",
        `af-node--${type}`,
        type === "trigger" ? "af-node--role-trigger" : "",
        type === "action" ? "af-node--role-result" : "",
        selected ? "af-node--selected" : "",
        data.issue ? "af-node--issue" : "",
      ].join(" ")}
      style={
        {
          "--af-color": meta.color,
          "--af-accent": meta.accent,
        } as React.CSSProperties
      }
    >
      {type !== "trigger" ? (
        <Handle type="target" position={Position.Left} className="af-handle" />
      ) : null}

      <div className="af-node__top">
        <span className="af-node__icon" aria-hidden="true">
          <Icon size={16} />
        </span>
        <div className="af-node__copy">
          <div className="af-node__badge">
            <span>{provider}</span>
            {type === "action" && String(data.actionKey || "").startsWith("ai_") ? <span className="af-node__ai-badge">AI</span> : null}
          </div>
          <MixedBidiText as="strong" className="af-node__title" text={title} />
          <span
            className={`af-node__cost${
              isFree ? " af-node__cost--free" : ""
            }`}
          >
            {costLabel}
          </span>
        </div>
      </div>
      {isWhatsAppAction ? (
        <span
          className="af-node__wa-cost"
          title={t("automations.flow.waCostTitle", "{{price}} per WhatsApp message", {
            price: whatsappMessagePrice(),
          })}
        >
          {t("automations.flow.waCost", "💬 {{price}}", { price: whatsappMessagePrice() })}
        </span>
      ) : null}
      {data.issue ? (
        <p className="af-node__issue">{String(data.issue)}</p>
      ) : null}
      {showDuplicateSummary ? (
        <MixedBidiText as="p" className="af-node__summary" text={summary} />
      ) : null}

      {type === "trigger" ? (
        <RouteHandles
          count={routeCount}
          prefix="route"
          labels={triggerRouteLabels}
        />
      ) : null}

      {type === "router" && router ? (
        <RouteHandles
          count={router.pathCount}
          prefix="path"
          labels={router.paths.map((p) => p.label)}
        />
      ) : null}

      {type === "condition" ? (
        <>
          <span className="af-route-label af-route-label--yes">
            {t("automations.common.yes")}
          </span>
          <span className="af-route-label af-route-label--no">
            {t("automations.common.no")}
          </span>
          <Handle
            type="source"
            position={Position.Right}
            id="yes"
            className="af-handle af-handle--yes"
            style={{ top: "35%" }}
          />
          <Handle
            type="source"
            position={Position.Right}
            id="no"
            className="af-handle af-handle--no"
            style={{ top: "70%" }}
          />
        </>
      ) : null}

      {type === "delay" || type === "action" ? (
        <Handle
          type="source"
          position={Position.Right}
          className="af-handle"
          id="out"
        />
      ) : null}
    </div>
  );
}

function makeNode(type: AutomationNodeType) {
  return memo(function AutomationNode({ id, data, selected }: NodeProps) {
    return (
      <FlowNodeShell
        id={id}
        type={type}
        data={(data || {}) as Record<string, unknown>}
        selected={selected}
      />
    );
  });
}

export const automationNodeTypes = {
  trigger: makeNode("trigger"),
  delay: makeNode("delay"),
  condition: makeNode("condition"),
  action: makeNode("action"),
  router: makeNode("router"),
};
