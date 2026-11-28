import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileText,
  Handshake,
  Inbox,
  Loader2,
  MessageCircle,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  TrendingUp,
  UserRoundCheck,
  Wand2,
  XCircle,
} from "lucide-react";

import API from "@api";
import { BizuplyLoadingState } from "../../../../components/ui/BizuplyLoader";

type ProposalView = "active" | "sent" | "received";

type BusinessRef = {
  businessName?: string;
};

type ProposalItem = {
  _id?: string;
  proposalId?: string;
  fromBusinessName?: string;
  toBusinessName?: string;
  fromBusinessId?: BusinessRef | string;
  toBusinessId?: BusinessRef | string;
  title?: string;
  description?: string;
  amount?: number | string | null;
  validUntil?: string | null;
  status?: string;
  createdAt?: string;
  agreementId?: string;
};

type CollabActiveTabProps = {
  userBusinessId?: string | null;
};

export default function CollabActiveTab({
  userBusinessId,
}: CollabActiveTabProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [view, setView] = useState<ProposalView>("active");
  const [opened, setOpened] = useState<ProposalItem | null>(null);
  const [activeProposals, setActiveProposals] = useState<ProposalItem[]>([]);
  const [sentProposals, setSentProposals] = useState<ProposalItem[]>([]);
  const [receivedProposals, setReceivedProposals] = useState<ProposalItem[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userBusinessId) return;

    async function fetchProposals() {
      setLoading(true);
      setError(null);

      try {
        const [activeRes, sentRes, receivedRes] = await Promise.all([
          API.get("/business/my/proposals/active"),
          API.get("/business/my/proposals/sent"),
          API.get("/business/my/proposals/received"),
        ]);

        setActiveProposals(activeRes.data.activeProposals || []);
        setSentProposals(sentRes.data.proposalsSent || []);
        setReceivedProposals(receivedRes.data.proposalsReceived || []);
      } catch (fetchError) {
        console.error("Error loading proposals:", fetchError);
        setError(t("leftover.collab.activeTab.loadError"));
      } finally {
        setLoading(false);
      }
    }

    fetchProposals();
  }, [userBusinessId]);

  const proposalsToShow = useMemo(() => {
    if (view === "active") return activeProposals;
    if (view === "sent") return sentProposals;
    return receivedProposals;
  }, [view, activeProposals, sentProposals, receivedProposals]);

  const pendingReceived = useMemo(() => {
    return receivedProposals.filter((proposal) => proposal.status === "pending")
      .length;
  }, [receivedProposals]);

  const acceptedCount = useMemo(() => {
    return [...activeProposals, ...sentProposals, ...receivedProposals].filter(
      (proposal) => proposal.status === "accepted"
    ).length;
  }, [activeProposals, sentProposals, receivedProposals]);

  const totalAmount = useMemo(() => {
    return proposalsToShow.reduce((sum, proposal) => {
      return sum + (Number(proposal.amount) || 0);
    }, 0);
  }, [proposalsToShow]);

  const allProposalsCount =
    activeProposals.length + sentProposals.length + receivedProposals.length;

  const getId = (proposal: ProposalItem) => {
    return proposal.proposalId || proposal._id || "";
  };

  const updateStatus = (id: string, status: string) => {
    const updater = (list: ProposalItem[]) =>
      list.map((proposal) =>
        getId(proposal) === id ? { ...proposal, status } : proposal
      );

    setActiveProposals(updater);
    setSentProposals(updater);
    setReceivedProposals(updater);
  };

  const removeProposal = (id: string) => {
    const filter = (list: ProposalItem[]) =>
      list.filter((proposal) => getId(proposal) !== id);

    setActiveProposals(filter);
    setSentProposals(filter);
    setReceivedProposals(filter);
  };

  const handleAccept = async (id: string) => {
    if (!id) return;

    try {
      await API.put(`/business/my/proposals/${id}/status`, {
        status: "accepted",
      });

      updateStatus(id, "accepted");
    } catch (acceptError) {
      console.error("Error approving proposal:", acceptError);
      alert(t("leftover.collab.activeTab.approveError"));
    }
  };

  const handleReject = async (id: string) => {
    if (!id) return;

    try {
      await API.put(`/business/my/proposals/${id}/status`, {
        status: "rejected",
      });

      updateStatus(id, "rejected");
    } catch (rejectError) {
      console.error("Error rejecting proposal:", rejectError);
      alert(t("leftover.collab.activeTab.rejectError"));
    }
  };

  const handleCancel = async (id: string) => {
    if (!id) return;

    if (!window.confirm(t("leftover.collab.activeTab.cancelConfirm"))) {
      return;
    }

    try {
      await API.delete(`/business/my/proposals/${id}`);
      removeProposal(id);
    } catch (cancelError) {
      console.error("Error cancelling proposal:", cancelError);
      alert(t("leftover.collab.activeTab.cancelError"));
    }
  };

  return (
    <div className="space-y-6">
      <section className="border border-[rgba(37, 65, 245,0.16)] border-s-4 border-s-[#2541F5] bg-white p-5 sm:p-6">
        <div className="grid gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white/80 px-4 py-2 text-xs font-black text-violet-700 shadow-sm">
              <Sparkles className="h-4 w-4" />
              {t("leftover.collab.activeTab.badge")}
            </div>

            <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-800 sm:text-4xl">
              {t("leftover.collab.activeTab.title")}
            </h2>

            <p className="mt-3 max-w-2xl text-sm font-semibold leading-7 text-slate-500">
              {t("leftover.collab.activeTab.subtitle")}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("../find-partner")}
                className="inline-flex h-12 items-center justify-center gap-2 border border-[rgba(37, 65, 245,0.2)] bg-[#2541F5] px-5 text-sm font-black text-white"
              >
                <Search className="h-4 w-4" />
                {t("leftover.collab.activeTab.findPartners")}
              </button>

              <button
                type="button"
                onClick={() => navigate("../find-partner")}
                className="inline-flex h-12 items-center justify-center gap-2 border border-[rgba(37, 65, 245,0.2)] bg-white px-5 text-sm font-black text-[#111932]"
              >
                <Plus className="h-4 w-4" />
                {t("leftover.collab.activeTab.createProposal")}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t("leftover.collab.activeTab.statActive")}
          value={activeProposals.length}
          helper={t("leftover.collab.activeTab.helperActive")}
          icon={Handshake}
          tone="sky"
        />
        <StatCard
          label={t("leftover.collab.activeTab.statSent")}
          value={sentProposals.length}
          helper={t("leftover.collab.activeTab.helperSent")}
          icon={Send}
          tone="violet"
        />
        <StatCard
          label={t("leftover.collab.activeTab.statPending")}
          value={pendingReceived}
          helper={t("leftover.collab.activeTab.helperPending")}
          icon={Inbox}
          tone="amber"
        />
        <StatCard
          label={t("leftover.collab.activeTab.statAccepted")}
          value={acceptedCount}
          helper={t("leftover.collab.activeTab.helperAccepted")}
          icon={CheckCircle2}
          tone="emerald"
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <section className="overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.06)]">
          <div className="border-b border-slate-100 bg-gradient-to-r from-white to-sky-50/60 p-5 sm:p-6">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-black text-sky-700">
                  <TrendingUp className="h-4 w-4" />
                  {t("leftover.collab.activeTab.pipelineBadge")}
                </div>

                <h3 className="mt-3 text-2xl font-black text-slate-800">
                  {t("leftover.collab.activeTab.proposalsTitle")}
                </h3>

                <p className="mt-1 text-sm font-semibold text-slate-500">
                  {t("leftover.collab.activeTab.proposalsShown", {
                    count: proposalsToShow.length,
                    amount: formatMoney(totalAmount),
                  })}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <TabButton
                  active={view === "active"}
                  onClick={() => setView("active")}
                  icon={Handshake}
                  label={t("leftover.collab.activeTab.filterActive")}
                  count={activeProposals.length}
                />
                <TabButton
                  active={view === "sent"}
                  onClick={() => setView("sent")}
                  icon={Send}
                  label={t("leftover.collab.activeTab.filterSent")}
                  count={sentProposals.length}
                />
                <TabButton
                  active={view === "received"}
                  onClick={() => setView("received")}
                  icon={Inbox}
                  label={t("leftover.collab.activeTab.filterReceived")}
                  count={receivedProposals.length}
                />
              </div>
            </div>
          </div>

          {loading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState text={error} />
          ) : proposalsToShow.length === 0 ? (
            <EmptyState view={view} />
          ) : (
            <div className="grid gap-4 p-5 sm:p-6 2xl:grid-cols-2">
              {proposalsToShow.map((proposal) => (
                <ProposalCard
                  key={getId(proposal)}
                  proposal={proposal}
                  view={view}
                  onAccept={() => handleAccept(getId(proposal))}
                  onReject={() => handleReject(getId(proposal))}
                  onCancel={() => handleCancel(getId(proposal))}
                  onOpen={() => setOpened(proposal)}
                />
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-5">
          <HumanUpsellCard />

          <QuickActionsCard />

          <ReadinessCard
            allProposalsCount={allProposalsCount}
            activeCount={activeProposals.length}
            sentCount={sentProposals.length}
            receivedCount={receivedProposals.length}
          />
        </aside>
      </div>
      {opened && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#111932]/40 p-4"
          onMouseDown={() => setOpened(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="biz-doc max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[rgba(37, 65, 245,0.16)] bg-white p-5"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <h3 className="text-xl font-black text-[#111932]">
              {opened.title || t("leftover.collab.activeTab.untitled")}
            </h3>
            <p className="mt-3 text-sm font-semibold leading-6 text-[#3d3452]">
              {opened.description || t("leftover.collab.activeTab.noDescription")}
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <InfoTile label={t("leftover.collab.activeTab.amount")} value={formatMoney(opened.amount)} />
              <InfoTile label={t("leftover.collab.activeTab.validUntil")} value={formatDate(opened.validUntil)} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {opened.agreementId && (
                <button
                  type="button"
                  className="inline-flex h-11 items-center bg-[#2541F5] px-4 text-sm font-black text-white"
                  onClick={() => navigate(`../messages?agreementId=${opened.agreementId}`)}
                >
                  {t("collab.messages.viewAgreement")}
                </button>
              )}
              <button
                type="button"
                className="inline-flex h-11 items-center border border-[rgba(37, 65, 245,0.2)] bg-white px-4 text-sm font-black text-[#111932]"
                onClick={() => setOpened(null)}
              >
                {t("crm.common.close")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProposalCard({
  proposal,
  view,
  onAccept,
  onReject,
  onCancel,
  onOpen,
}: {
  proposal: ProposalItem;
  view: ProposalView;
  onAccept: () => void;
  onReject: () => void;
  onCancel: () => void;
  onOpen: () => void;
}) {
  const { t } = useTranslation();
  return (
    <article className="group rounded-[1.75rem] border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-sky-100 hover:shadow-[0_20px_70px_rgba(15,23,42,0.10)]">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="flex min-w-0 gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
            <FileText className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <h4 className="truncate text-lg font-black text-slate-800">
              {proposal.title || t("leftover.collab.activeTab.untitled")}
            </h4>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-500">
              <Clock3 className="h-4 w-4" />
              {t("leftover.collab.activeTab.createdOn", {
                date: formatDate(proposal.createdAt),
              })}
            </p>
          </div>
        </div>

        <StatusBadge status={proposal.status || "pending"} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <InfoTile
          label={t("leftover.collab.activeTab.from")}
          value={getBusinessName(
            proposal.fromBusinessName,
            proposal.fromBusinessId
          )}
        />
        <InfoTile
          label={t("leftover.collab.activeTab.to")}
          value={
            getBusinessName(proposal.toBusinessName, proposal.toBusinessId) ||
            t("leftover.collab.activeTab.publicMarket")
          }
        />
        <InfoTile label={t("leftover.collab.activeTab.amount")} value={formatMoney(proposal.amount)} />
        <InfoTile label={t("leftover.collab.activeTab.validUntil")} value={formatDate(proposal.validUntil)} />
      </div>

      <p className="mt-4 rounded-2xl bg-slate-50/80 p-4 text-sm font-semibold leading-6 text-slate-600">
        {proposal.description || t("leftover.collab.activeTab.noDescription")}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex items-center gap-2 text-sm font-black text-[#2541F5]"
        >
          {t("leftover.collab.activeTab.viewDetails")}
          <ArrowRight className="h-4 w-4" />
        </button>

        <div className="flex flex-wrap justify-end gap-2">
          {view === "sent" && (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-rose-50 px-4 text-sm font-black text-rose-700 transition hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" />
              {t("leftover.collab.activeTab.cancel")}
            </button>
          )}

          {view === "received" && proposal.status === "pending" && (
            <>
              <button
                type="button"
                onClick={onReject}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-rose-50 px-4 text-sm font-black text-rose-700 transition hover:bg-rose-100"
              >
                <XCircle className="h-4 w-4" />
                {t("leftover.collab.activeTab.reject")}
              </button>

              <button
                type="button"
                onClick={onAccept}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-violet-100 via-sky-100 to-cyan-100 border border-violet-200/80 px-5 text-sm font-black text-slate-800 shadow-lg shadow-violet-100 transition hover:-translate-y-0.5"
              >
                <CheckCircle2 className="h-4 w-4" />
                {t("leftover.collab.activeTab.accept")}
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ElementType;
  label: string;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "inline-flex h-11 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-black transition",
        active
          ? "bg-gradient-to-l from-violet-100 via-sky-100 to-cyan-100 border border-violet-200/80 text-slate-800 shadow-lg shadow-violet-100"
          : "border border-slate-100 bg-white text-slate-600 shadow-sm hover:-translate-y-0.5 hover:bg-slate-50",
      ].join(" ")}
    >
      <Icon className="h-4 w-4" />
      {label}
      <span
        className={[
          "rounded-full px-2 py-0.5 text-xs",
          active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500",
        ].join(" ")}
      >
        {count}
      </span>
    </button>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  helper,
  tone,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ElementType;
  helper: string;
  tone: "sky" | "violet" | "amber" | "emerald";
}) {
  const { t } = useTranslation();
  const toneClass = {
    sky: "bg-sky-50 text-sky-700",
    violet: "bg-violet-50 text-violet-700",
    amber: "bg-amber-50 text-amber-700",
    emerald: "bg-emerald-50 text-emerald-700",
  }[tone];

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_14px_40px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-black tracking-tight text-slate-800">
            {value}
          </p>
          <p className="mt-2 text-xs font-black text-emerald-600">
            {t("leftover.collab.activeTab.statusActiveLabel")}
          </p>
          <p className="mt-1 text-xs font-semibold text-slate-400">{helper}</p>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${toneClass}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function InfoTile({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-black text-slate-800">
        {value}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const { t } = useTranslation();
  const normalized = status.toLowerCase();

  const statusClass =
    normalized === "accepted"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
      : normalized === "rejected"
      ? "bg-rose-50 text-rose-700 ring-rose-100"
      : normalized === "cancelled" || normalized === "canceled"
      ? "bg-slate-100 text-slate-600 ring-slate-200"
      : "bg-amber-50 text-amber-700 ring-amber-100";

  const label =
    normalized === "accepted"
      ? t("leftover.collab.activeTab.statusAccepted")
      : normalized === "rejected"
      ? t("leftover.collab.activeTab.statusRejected")
      : normalized === "cancelled" || normalized === "canceled"
      ? t("leftover.collab.activeTab.statusCancelled")
      : t("leftover.collab.activeTab.statusPending");

  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-black ring-1 ${statusClass}`}
    >
      {label}
    </span>
  );
}

function HumanUpsellCard() {
  const { t } = useTranslation();
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-violet-100 bg-gradient-to-l from-[#F5F7FB] via-[#f3f8ff] to-[#eefcff] border border-violet-100/80 p-5 text-white shadow-[0_20px_70px_rgba(124,58,237,0.22)]">
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/20 blur-3xl" />

      <div className="relative">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/18 text-white backdrop-blur">
          <UserRoundCheck className="h-6 w-6" />
        </div>

        <h3 className="mt-4 text-xl font-black">
          {t("leftover.collab.activeTab.humanTitle")}
        </h3>

        <p className="mt-2 text-sm font-semibold leading-6 text-white/85">
          {t("leftover.collab.activeTab.humanSubtitle")}
        </p>

        <div className="mt-4 space-y-2 text-sm font-bold text-black/90">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {t("leftover.collab.activeTab.humanBenefit1")}
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {t("leftover.collab.activeTab.humanBenefit2")}
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {t("leftover.collab.activeTab.humanBenefit3")}
          </div>
        </div>

        <button
          type="button"
          className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-black text-violet-700 shadow-lg shadow-violet-700/10 transition hover:-translate-y-0.5"
        >
          {t("leftover.collab.activeTab.humanCta")}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}

function QuickActionsCard() {
  const { t } = useTranslation();
  const actions = [
    {
      label: t("leftover.collab.activeTab.quickFind"),
      helper: t("leftover.collab.activeTab.quickFindHint"),
      icon: Search,
      tone: "bg-violet-50 text-violet-700",
    },
    {
      label: t("leftover.collab.activeTab.quickCreate"),
      helper: t("leftover.collab.activeTab.quickCreateHint"),
      icon: Plus,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: t("leftover.collab.activeTab.quickMessages"),
      helper: t("leftover.collab.activeTab.quickMessagesHint"),
      icon: MessageCircle,
      tone: "bg-amber-50 text-amber-700",
    },
  ];

  return (
    <section className="rounded-[2rem] border border-slate-100 bg-white p-5 shadow-[0_18px_60px_rgba(15,23,42,0.06)]">
      <h3 className="text-lg font-black text-slate-800">
        {t("leftover.collab.activeTab.quickActionsTitle")}
      </h3>

      <div className="mt-4 space-y-3">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/50 p-3 text-left transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${action.tone}`}
              >
                <action.icon className="h-5 w-5" />
              </span>

              <span className="min-w-0">
                <span className="block truncate text-sm font-black text-slate-800">
                  {action.label}
                </span>
                <span className="block truncate text-xs font-semibold text-slate-500">
                  {action.helper}
                </span>
              </span>
            </span>

            <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-violet-600" />
          </button>
        ))}
      </div>
    </section>
  );
}

function ReadinessCard({
  allProposalsCount,
  activeCount,
  sentCount,
  receivedCount,
}: {
  allProposalsCount: number;
  activeCount: number;
  sentCount: number;
  receivedCount: number;
}) {
  const { t } = useTranslation();
  const checks = [
    {
      label: t("leftover.collab.activeTab.checklistProfile"),
      completed: true,
    },
    {
      label: t("leftover.collab.activeTab.checklistProposals"),
      completed: allProposalsCount > 0,
    },
    {
      label: t("leftover.collab.activeTab.checklistActive"),
      completed: activeCount > 0,
    },
    {
      label: t("leftover.collab.activeTab.checklistSent"),
      completed: sentCount > 0,
    },
    {
      label: t("leftover.collab.activeTab.checklistReceived"),
      completed: receivedCount > 0,
    },
  ];

  const completed = checks.filter((check) => check.completed).length;
  const percent = Math.round((completed / checks.length) * 100);

  return (
    <section className="rounded-[2rem] border border-slate-100 bg-white p-5 shadow-[0_18px_60px_rgba(15,23,42,0.06)]">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black text-slate-800">
            {t("leftover.collab.activeTab.readinessTitle")}
          </h3>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            {t("leftover.collab.activeTab.readinessSubtitle")}
          </p>
        </div>

        <p className="text-lg font-black text-violet-700">{percent}%</p>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-violet-600 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-5 space-y-3">
        {checks.map((check) => (
          <div
            key={check.label}
            className="flex items-center justify-between gap-3 text-sm font-bold"
          >
            <span className="text-slate-600">{check.label}</span>
            {check.completed ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            ) : (
              <span className="h-5 w-5 rounded-full border-2 border-slate-200" />
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-violet-100 bg-violet-50 text-sm font-black text-violet-700 transition hover:-translate-y-0.5 hover:bg-violet-100"
      >
        <Wand2 className="h-4 w-4" />
        {t("leftover.collab.activeTab.readinessCta")}
      </button>
    </section>
  );
}

function LoadingState() {
  const { t } = useTranslation();
  return <BizuplyLoadingState label={t("leftover.collab.activeTab.loading")} />;
}

function ErrorState({ text }: { text: string }) {
  const { t } = useTranslation();
  return (
    <div className="m-5 rounded-[2rem] border border-rose-100 bg-rose-50 p-10 text-center">
      <XCircle className="mx-auto h-10 w-10 text-rose-600" />
      <p className="mt-4 text-lg font-black text-rose-700">{text}</p>
      <p className="mt-2 text-sm font-semibold text-rose-500">
        {t("leftover.collab.activeTab.refreshHint")}
      </p>
    </div>
  );
}

function EmptyState({ view }: { view: ProposalView }) {
  const { t } = useTranslation();
  const text =
    view === "active"
      ? t("leftover.collab.activeTab.emptyActive")
      : view === "sent"
      ? t("leftover.collab.activeTab.emptySent")
      : t("leftover.collab.activeTab.emptyReceived");

  return (
    <div className="m-5 rounded-[2rem] border border-dashed border-sky-200 bg-gradient-to-br from-sky-50/70 to-violet-50/70 px-6 py-14 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-sky-700 shadow-sm">
        <Handshake className="h-7 w-7" />
      </div>

      <h4 className="mt-4 text-xl font-black text-slate-800">
        {t("leftover.collab.activeTab.emptyTitle")}
      </h4>

      <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-6 text-slate-500">
        {text}
      </p>

      <button
        type="button"
        className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-violet-100 via-sky-100 to-cyan-100 border border-violet-200/80 px-5 text-sm font-black text-slate-800 shadow-lg shadow-violet-100 transition hover:-translate-y-0.5"
      >
        <Plus className="h-4 w-4" />
        {t("leftover.collab.activeTab.createFirst")}
      </button>
    </div>
  );
}

function formatDate(value?: string | null) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-GB");
}

function formatMoney(value?: number | string | null) {
  if (value === null || value === undefined || value === "") return "-";

  const numericValue = Number(value);

  if (Number.isNaN(numericValue)) return "-";

  return `$${numericValue.toLocaleString()}`;
}

function getBusinessName(
  explicitName?: string,
  businessRef?: BusinessRef | string
) {
  if (explicitName) return explicitName;

  if (typeof businessRef === "object" && businessRef?.businessName) {
    return businessRef.businessName;
  }

  return "-";
}