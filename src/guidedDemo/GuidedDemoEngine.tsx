import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getTextDirection } from "../i18n/localeUtils";
import { resolveGuidedDemoModuleTitle, resolveGuidedDemoStepText } from "./resolveGuidedDemoText";
import { demoProgress, runDemoSpecialAction, startDemoProgressBridge, stopDemoProgressBridge } from "./demoProgress";
import { isGuidedDemoActive, readGuidedDemoSession, readGuidedDemoLocaleLock, restorePreviousAuth, clearGuidedDemoLocal } from "./sessionStore";
import { isRegisterPath } from "../lib/localePathCore.mjs";
import { demoStepSuggestion, guardDemoText } from "./demoLocale";
import { exitGuidedDemoSession, fetchGuidedDemoSession, submitGuidedDemoWebsiteLead } from "../api/guidedDemoApi";
import { useAuth } from "../context/AuthContext";
import {
  calcHand,
  DEMO_HEADER_OFFSET,
  findDemoTarget,
  findWebsiteHeadline,
  holeOptionsForKind,
  INTRO_CATEGORIES,
  inputValueSatisfied,
  isDemoPageLoading,
  isTargetReady,
  isWebsiteHeadlineStep,
  isWebsitePublishStep,
  padHole,
  readDemoInputValue,
  resetPageScroll,
  resolveStepKind,
  isWebsiteEditorPath,
  isWebsiteEditorStayStep,
  placeDemoCard,
  scrollTargetFullyVisible,
  targetLayoutKey,
  type HandPos,
  type Hole,
} from "./overlayHelpers";
import PostDemoFlow from "./postDemoQuestionnaire/PostDemoFlow";

const BRAND = "#6D28D9";
const TARGET_WAIT_MS = 10000;
const POLL_MS = 120;
const SPECIAL_TARGETS = new Set(["automations-demo-trigger", "messages-demo-send", "whatsapp-demo-send"]);

type CardPos = { top: number; left: number; width: number };
type ToastState = { message: string; kind: "success" | "nudge" } | null;

function currentStep(session: any) {
  if (!session) return null;
  const steps = session.steps || [];
  if (session.currentStepId) {
    return steps.find((s: any) => s.id === session.currentStepId) || steps[session.currentStepIndex] || null;
  }
  return steps[session.currentStepIndex] || null;
}

function moduleSteps(session: any, moduleKey?: string) {
  const steps = session?.steps || [];
  if (!moduleKey) return steps;
  return steps.filter((s: any) => s.module === moduleKey);
}

function moduleProgress(session: any) {
  const modules = session?.modules || [];
  const completed = new Set(session?.completedStepIds || []);
  const steps = session?.steps || [];
  return modules.map((mod: any) => {
    const modSteps = steps.filter((s: any) => s.module === mod.key);
    const done = modSteps.filter((s: any) => completed.has(s.id)).length;
    return {
      key: mod.key,
      title: mod.title,
      done,
      total: modSteps.length,
      current: session?.currentModule === mod.key,
      complete: modSteps.length > 0 && done >= modSteps.length,
      steps: modSteps,
    };
  });
}

function nextStepInModule(session: any, step: any) {
  const modSteps = moduleSteps(session, step?.module);
  const idx = modSteps.findIndex((s: any) => s.id === step?.id);
  return idx >= 0 ? modSteps[idx + 1] || null : null;
}

function isAcknowledge(step: any) {
  return resolveStepKind(step) === "acknowledge";
}

function isDiscreteInput(el: Element | null) {
  if (!el) return false;
  if (el instanceof HTMLSelectElement) return true;
  if (!(el instanceof HTMLInputElement)) return false;
  return ["date", "datetime-local", "time", "checkbox", "radio", "number"].includes(el.type);
}

function DimBlockers({ hole, onBlock }: { hole: Hole; onBlock: () => void }) {
  const { top, left, width, height } = hole;
  const cls = "pointer-events-auto absolute bg-slate-900/55 transition-opacity duration-200";
  return (
    <>
      <div className={cls} style={{ top: 0, left: 0, right: 0, height: top }} onClick={onBlock} aria-hidden />
      <div className={cls} style={{ top: top + height, left: 0, right: 0, bottom: 0 }} onClick={onBlock} aria-hidden />
      <div className={cls} style={{ top, left: 0, width: left, height }} onClick={onBlock} aria-hidden />
      <div className={cls} style={{ top, left: left + width, right: 0, height }} onClick={onBlock} aria-hidden />
    </>
  );
}

function HandPointer({ hand, visible }: { hand: HandPos | null; visible: boolean }) {
  if (!hand || !visible) return null;
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute z-[2147483003]"
      width="40"
      height="40"
      viewBox="0 0 24 24"
      style={{
        top: hand.y,
        left: hand.x,
        filter: "drop-shadow(0 2px 4px rgba(15,23,42,0.28))",
        animation: "guidedDemoHandNudge 1.05s ease-in-out infinite",
        ["--hand-dx" as string]: `${hand.dx}px`,
        ["--hand-dy" as string]: `${hand.dy}px`,
        ["--hand-flip" as string]: hand.flip ? "-1" : "1",
        ["--hand-rot" as string]: `${hand.rotation}deg`,
        transformOrigin: "center",
      }}
    >
      <path
        fill="#fff"
        stroke={BRAND}
        strokeWidth="1.3"
        strokeLinejoin="round"
        d="M8 13.2V6.4a1.4 1.4 0 012.8 0V12h.2V7.2a1.4 1.4 0 012.8 0V12h.2V8.4a1.4 1.4 0 012.8 0v6.1c0 2.3-1.5 4.3-3.7 4.9l-.7.2H11a3.2 3.2 0 01-3.1-2.4L6.2 13.8A1.8 1.8 0 018 13.2z"
      />
    </svg>
  );
}

export default function GuidedDemoEngine() {
  const { t, i18n } = useTranslation();
  const pageDir = getTextDirection(i18n.language);
  const { user, loginWithToken, logout } = useAuth() as {
    user: { businessId?: string; isGuidedDemo?: boolean } | null;
    loginWithToken: (
      userFromServer: unknown,
      accessToken: string,
      options?: { skipRedirect?: boolean; rememberMe?: boolean }
    ) => void;
    logout: (options?: { callServer?: boolean; redirect?: boolean }) => Promise<void>;
  };
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState(() => readGuidedDemoSession());
  const [hole, setHole] = useState<Hole | null>(null);
  const [hand, setHand] = useState<HandPos | null>(null);
  const [handHidden, setHandHidden] = useState(false);
  const [cardPos, setCardPos] = useState<CardPos | null>(null);
  const [toast, setToast] = useState<ToastState>(null);
  const [introOpen, setIntroOpen] = useState(false);
  const [trackPending, setTrackPending] = useState(false);
  const [tourMinimized, setTourMinimized] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      const raw = sessionStorage.getItem("guidedDemo.session");
      const stored = raw ? JSON.parse(raw) : null;
      const id = stored?.sessionId || stored?._id || stored?.id;
      return Boolean(id && sessionStorage.getItem(`guidedDemo.tourMinimized.${id}`) === "1");
    } catch {
      return false;
    }
  });
  const tourSessionId = String(
    (session as { _id?: string; id?: string; sessionId?: string } | null)?._id ||
      (session as { _id?: string; id?: string; sessionId?: string } | null)?.id ||
      (session as { sessionId?: string } | null)?.sessionId ||
      ""
  );
  const [finishConfirm, setFinishConfirm] = useState(false);
  const [inputReady, setInputReady] = useState(false);
  const [leadNotice, setLeadNotice] = useState("");
  const leadSubmitLock = useRef(false);
  const [overlayReady, setOverlayReady] = useState(false);
  const [postDemoHidden, setPostDemoHidden] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const retryRef = useRef(0);
  const skipLockRef = useRef(false);
  const ackLockRef = useRef(false);
  const ackAtRef = useRef(0);
  const initialInputRef = useRef("");

  useEffect(() => {
    if (!tourSessionId || typeof window === "undefined") return;
    const key = `guidedDemo.tourMinimized.${tourSessionId}`;
    if (sessionStorage.getItem(key) === "1") setTourMinimized(true);
  }, [tourSessionId]);

  useEffect(() => {
    if (!tourSessionId || typeof window === "undefined") return;
    const key = `guidedDemo.tourMinimized.${tourSessionId}`;
    if (!tourMinimized && sessionStorage.getItem(key) === "1") return;
    sessionStorage.setItem(key, tourMinimized ? "1" : "0");
  }, [tourMinimized, tourSessionId]);

  const step = currentStep(session);
  const stepText = resolveGuidedDemoStepText(step, t, i18n.language);
  const suggestedText = step ? demoStepSuggestion(step.id, step.suggestedValue) : "";
  const progress = useMemo(() => moduleProgress(session), [session]);
  const currentModule = progress.find((m: any) => m.current);
  const currentModuleTitle = resolveGuidedDemoModuleTitle(currentModule, t, i18n.language);
  const modSteps = useMemo(() => moduleSteps(session, currentModule?.key), [session, currentModule?.key]);
  const modStepIndex = step ? modSteps.findIndex((s: any) => s.id === step.id) : -1;
  const modStepNum = modStepIndex >= 0 ? modStepIndex + 1 : (currentModule?.done || 0) + 1;
  const modStepTotal = modSteps.length || currentModule?.total || 0;
  const nextPreview = step ? nextStepInModule(session, step) : null;
  const nextPreviewText = resolveGuidedDemoStepText(nextPreview, t, i18n.language);
  const stepKind = resolveStepKind(step);
  const moduleIndex = progress.findIndex((m: any) => m.current);
  const globalStepIndex = Math.max(0, Number(session?.currentStepIndex || 0));
  const globalStepTotal = session?.totalSteps || (session?.steps || []).length || 0;
  const globalStepNum = Math.min(globalStepIndex + 1, globalStepTotal || 1);
  const isFullDemo = (session?.modules || []).length > 1;
  const isComplete = session?.status === "completed";
  const questionnaire = session?.questionnaire;
  const questionnaireStatus = questionnaire?.status || "not_started";
  const showPostDemoFlow = isComplete && !postDemoHidden;
  const canResumePostDemo =
    isComplete &&
    postDemoHidden &&
    questionnaireStatus !== "proposal_requested";
  const businessId = user?.businessId;
  const showPanel = !introOpen && !trackPending && !isComplete && !!step && !tourMinimized && !finishConfirm;
  const showWebsiteHero =
    showPanel &&
    !isWebsiteEditorPath(location.pathname) &&
    (step?.target === "website-headline" || step?.target === "website-cta") &&
    !findDemoTarget(step?.target, "acknowledge");

  const pushToast = useCallback((raw: string, kind: ToastState["kind"]) => {
    const message = guardDemoText(raw, "tour toast");
    if (!message) return;
    setToast({ message, kind });
    window.setTimeout(() => setToast(null), kind === "success" ? 3200 : 2400);
  }, []);

  useEffect(() => {
    if (!isComplete) {
      setPostDemoHidden(false);
    }
  }, [isComplete]);

  useEffect(() => {
    if (!isGuidedDemoActive()) return undefined;
    startDemoProgressBridge();
    const unsub = demoProgress.subscribe(setSession);
    const onNudge = (event: Event) => pushToast((event as CustomEvent).detail?.message || "", "nudge");
    const onSuccess = (event: Event) => pushToast((event as CustomEvent).detail?.message || "", "success");
    window.addEventListener("guided-demo:nudge", onNudge);
    window.addEventListener("guided-demo:toast", onSuccess);
    if (!readGuidedDemoSession()?.introSeenAt) setIntroOpen(true);
    void fetchGuidedDemoSession()
      .then((data) => {
        if (data?.session) demoProgress.emit(data.session);
      })
      .catch(() => undefined);
    return () => {
      unsub();
      stopDemoProgressBridge();
      window.removeEventListener("guided-demo:nudge", onNudge);
      window.removeEventListener("guided-demo:toast", onSuccess);
    };
  }, [pushToast]);

  const goToMySites = useCallback(() => {
    if (!businessId) return;
    const dest = `/business/${businessId}/dashboard/website`;
    if (location.pathname.replace(/\/$/, "") !== dest) navigate(dest);
  }, [businessId, location.pathname, navigate]);

  const goToStepRoute = useCallback(
    (nextStep: any) => {
      if (
        isRegisterPath(location.pathname) ||
        (typeof window !== "undefined" && isRegisterPath(window.location.pathname))
      ) {
        return;
      }
      if (!nextStep?.route || !businessId) return;
      if (isWebsiteEditorStayStep(nextStep)) return;
      const dest = `/business/${businessId}${nextStep.route}`.split("?")[0];
      const here = location.pathname.replace(/\/$/, "");
      const there = dest.replace(/\/$/, "");
      if (nextStep.forceRoute) {
        if (here !== there) navigate(there);
        return;
      }
      if (!here.startsWith(there)) navigate(dest);
    },
    [businessId, location.pathname, navigate]
  );

  const openSelectedTemplateEditor = useCallback(() => {
    const siteId = String(session?.seed?.siteId || "").trim();
    if (siteId && businessId) {
      const editorPath = `/business/${businessId}/dashboard/website/sites/${siteId}/edit`;
      if (!location.pathname.startsWith(editorPath)) {
        navigate(`${editorPath}?template=studiora`);
      }
      return true;
    }
    if (isWebsiteEditorPath(location.pathname)) return true;
    return false;
  }, [businessId, location.pathname, navigate, session?.seed?.siteId]);

  useEffect(() => {
    if (!step || introOpen || isComplete || tourMinimized) return;
    const seededSiteId = String(session?.seed?.siteId || "").trim();
    if (
      step.id === "sales-site-open" &&
      seededSiteId &&
      location.pathname.includes(`/website/sites/${seededSiteId}/`)
    ) {
      void demoProgress.completeStep("DEMO_CLICK", { target: step.target, reason: "editor_open" });
      return;
    }
    if (isWebsiteEditorStayStep(step)) {
      if (!isWebsiteEditorPath(location.pathname)) openSelectedTemplateEditor();
      return;
    }
    goToStepRoute(step);
  }, [step?.id, introOpen, isComplete, tourMinimized, location.pathname, goToStepRoute, openSelectedTemplateEditor, session?.seed?.siteId]);

  useEffect(() => {
    if (!step || introOpen || isComplete) return;
    resetPageScroll();
  }, [location.pathname, step?.module, introOpen, isComplete]);

  useEffect(() => {
    if (!isWebsiteHeadlineStep(step)) return undefined;
    let cancelled = false;
    const tag = () => {
      const heading = findWebsiteHeadline();
      if (!heading || cancelled) return Boolean(heading);
      if (heading.getAttribute("data-demo-target") !== "website-headline") {
        heading.setAttribute("data-demo-target", "website-headline");
      }
      if (!initialInputRef.current) {
        initialInputRef.current = readDemoInputValue(heading);
      }
      return true;
    };
    if (tag()) return undefined;
    const timer = window.setInterval(() => {
      if (tag()) window.clearInterval(timer);
    }, 250);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [step?.id, step?.target, location.pathname]);

  useEffect(() => {
    setHandHidden(false);
    skipLockRef.current = false;
    ackLockRef.current = false;
    retryRef.current += 1;
    initialInputRef.current = "";
    setInputReady(false);
    setLeadNotice("");
    leadSubmitLock.current = false;
    setOverlayReady(false);
    setHole(null);
    setHand(null);
    if (step) {
      window.dispatchEvent(new CustomEvent("guided-demo:step-change", { detail: { step } }));
    }
  }, [step?.id]);

  const layoutCardRef = useRef<() => void>(() => {});
  const layoutCard = useCallback(() => {
    const el = cardRef.current;
    const h = Math.max(el?.offsetHeight || 0, 180);
    const w = Math.max(el?.offsetWidth || 0, Math.min(420, window.innerWidth - 16));
    const next = placeDemoCard(
      hole,
      w,
      h,
      { width: window.innerWidth, height: window.innerHeight },
      isWebsitePublishStep(step)
    );
    setCardPos((prev) => {
      if (!prev || !hole || !next) return next;
      const width = prev.width || w;
      const offscreen =
        prev.left < 4 ||
        prev.top < 4 ||
        prev.left + width > window.innerWidth - 4 ||
        prev.top + h > window.innerHeight - 4;
      const overlaps =
        prev.left < hole.left + hole.width &&
        prev.left + width > hole.left &&
        prev.top < hole.top + hole.height &&
        prev.top + h > hole.top;
      return !overlaps && !offscreen ? prev : next;
    });
  }, [hole, step?.id]);
  layoutCardRef.current = layoutCard;

  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el || !hole || !cardPos) return;
    const rect = el.getBoundingClientRect();
    const overlaps =
      rect.left < hole.left + hole.width &&
      rect.right > hole.left &&
      rect.top < hole.top + hole.height &&
      rect.bottom > hole.top;
    if (!overlaps) return;
    const height = Math.max(rect.height, 180);
    const width = Math.min(rect.width, window.innerWidth - 16);
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    const below = hole.top + hole.height + 12;
    const above = hole.top - height - 12;
    const top = below + height <= window.innerHeight - 8
      ? below
      : above >= 8
        ? above
        : Math.max(8, window.innerHeight - height - 8);
    if (Math.abs(rect.top - top) <= 4 && Math.abs(rect.left - left) <= 4) return;
    setCardPos({ top, left, width });
  }, [cardPos, hole, step?.id]);

  const skipMissingTarget = useCallback(
    async (target?: string | null) => {
      if (skipLockRef.current) return;
      skipLockRef.current = true;
      console.warn("[guided-demo] target missing, skipping step", {
        stepId: step?.id,
        target,
        path: location.pathname,
      });
      await demoProgress.report("DEMO_STEP_FAILED", { reason: "target_missing", target, skipped: true });
      await demoProgress.report("DEMO_STEP_SKIPPED", { reason: "target_missing", target });
    },
    [step?.id, location.pathname]
  );

  useEffect(() => {
    if (!step || introOpen || isComplete || tourMinimized) {
      setHole(null);
      setHand(null);
      setOverlayReady(false);
      return undefined;
    }

    let cancelled = false;
    let ro: ResizeObserver | null = null;
    let removeScroll: (() => void) | undefined;
    const token = ++retryRef.current;
    let lastKey = "";
    let stableHits = 0;
    let scrolled = false;
    let reResolving = false;

    const sync = (el: Element) => {
      if (cancelled || token !== retryRef.current) return;
      if (step.target && !isWebsiteEditorStayStep(step) && !isTargetReady(el)) {
        if (isDemoPageLoading()) return;
        // Target re-rendered away (or emptied): never keep an empty hole on screen.
        setHole(null);
        setHand(null);
        if (!reResolving) {
          reResolving = true;
          ro?.disconnect();
          removeScroll?.();
          lastKey = "";
          stableHits = 0;
          window.setTimeout(() => poll(Date.now(), true), POLL_MS);
        }
        return;
      }
      const kind = resolveStepKind(step);
      const rect = padHole(
        el.getBoundingClientRect(),
        window.innerWidth,
        window.innerHeight,
        holeOptionsForKind(kind, step.target)
      );
      setHole(rect);
      setHand(calcHand(rect, window.innerWidth, window.innerHeight));
      setOverlayReady(true);
    };

    const attach = (el: Element) => {
      if (step?.target === "website-headline" && !initialInputRef.current) {
        initialInputRef.current = readDemoInputValue(el);
      }
      if (!scrolled) {
        scrolled = true;
        scrollTargetFullyVisible(el, DEMO_HEADER_OFFSET);
      }
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (cancelled || token !== retryRef.current) return;
          if (!isTargetReady(el)) return;
          sync(el);
          const timers = [180, 420].map((ms) => window.setTimeout(() => sync(el), ms));
          ro = new ResizeObserver(() => sync(el));
          ro.observe(el);
          const onMove = () => sync(el);
          window.addEventListener("resize", onMove);
          window.addEventListener("scroll", onMove, true);
          removeScroll = () => {
            timers.forEach((id) => window.clearTimeout(id));
            window.removeEventListener("resize", onMove);
            window.removeEventListener("scroll", onMove, true);
          };
        });
      });
    };

    const poll = (started: number, navigated = false) => {
      if (cancelled || token !== retryRef.current) return;
      if (isDemoPageLoading()) {
        lastKey = "";
        stableHits = 0;
        setOverlayReady(false);
        setHole(null);
        setHand(null);
        window.setTimeout(() => poll(started, navigated), POLL_MS);
        return;
      }

      if (!step.target) {
        setHole(null);
        setHand(null);
        setOverlayReady(true);
        layoutCardRef.current();
        return;
      }

      const el = findDemoTarget(step.target, resolveStepKind(step));
      if (el && isTargetReady(el)) {
        reResolving = false;
        const key = targetLayoutKey(el);
        if (key !== lastKey) {
          lastKey = key;
          stableHits = 0;
          if (!scrolled) {
            scrolled = true;
            scrollTargetFullyVisible(el, DEMO_HEADER_OFFSET);
          }
        } else {
          stableHits += 1;
        }
        if (stableHits >= 3) {
          attach(el);
          return;
        }
      } else {
        lastKey = "";
        stableHits = 0;
        // Never leave the previous step's highlight on screen while this target is missing.
        setHole(null);
        setHand(null);
      }

      const loadingGrace = isDemoPageLoading() ? TARGET_WAIT_MS : 0;
      if (Date.now() - started > TARGET_WAIT_MS + loadingGrace) {
        if (isWebsiteEditorStayStep(step)) {
          setHole(null);
          setHand(null);
          setOverlayReady(true);
          return;
        }
        if (!navigated && step.route) {
          goToStepRoute(step);
          window.setTimeout(() => poll(Date.now(), true), 400);
          return;
        }
        setHole(null);
        setHand(null);
        void skipMissingTarget(step.target);
        return;
      }
      window.setTimeout(() => poll(started, navigated), POLL_MS);
    };

    const start = window.setTimeout(() => poll(Date.now()), 40);
    return () => {
      cancelled = true;
      window.clearTimeout(start);
      ro?.disconnect();
      removeScroll?.();
    };
  }, [step?.id, step?.target, introOpen, isComplete, tourMinimized, location.pathname, goToStepRoute, skipMissingTarget]);

  useEffect(() => {
    layoutCard();
    const onMove = () => layoutCard();
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [hole, step?.id, showPanel, layoutCard]);

  useEffect(() => {
    if (!step || introOpen || isComplete) return undefined;
    const kind = resolveStepKind(step);
    const onClick = (event: MouseEvent) => {
      const targetEl = (event.target as HTMLElement)?.closest?.("[data-demo-target]");
      const key = targetEl?.getAttribute?.("data-demo-target");
      const workflowId = targetEl?.getAttribute?.("data-demo-workflow-id");
      if (workflowId && (key === "automations-demo-toggle" || key === "automations-demo-flow")) {
        sessionStorage.setItem("guidedDemo.salesWorkflowId", workflowId);
      }
      const clickedHighlighted =
        kind === "navigation" &&
        Boolean(hole) &&
        event.clientX >= hole.left &&
        event.clientX <= hole.left + hole.width &&
        event.clientY >= hole.top &&
        event.clientY <= hole.top + hole.height;
      if ((key && key === step.target) || clickedHighlighted) {
        setHandHidden(true);
        if (ackLockRef.current) return;
        ackLockRef.current = true;
        if (SPECIAL_TARGETS.has(step.target)) {
          event.preventDefault();
          event.stopPropagation();
          void runDemoSpecialAction(step)
            .then(() => demoProgress.completeStep("DEMO_CLICK", { target: step.target }))
            .catch(() => {
              ackLockRef.current = false;
            });
          return;
        }
        if (kind === "navigation") {
          if (key === "website-template-edit") {
            openSelectedTemplateEditor();
          }
          if (key === "website-publish") {
            goToMySites();
          }
          void demoProgress.completeStep("DEMO_CLICK", { target: step.target }).catch(() => {
            ackLockRef.current = false;
          });
        } else {
          ackLockRef.current = false;
        }
        return;
      }
      if (kind === "navigation" && step.target && key !== step.target) {
        const blocked = (event.target as HTMLElement)?.closest?.("a,button,select,input,textarea");
        if (blocked) demoProgress.notifyWrongAction();
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [step?.id, step?.target, introOpen, isComplete, openSelectedTemplateEditor, goToMySites, hole, stepKind]);

  useEffect(() => {
    if (!step || introOpen || isComplete) return undefined;
    if (String(step?.completionRule?.type) !== "input") return undefined;
    const headlineStep = isWebsiteHeadlineStep(step);
    const rule = {
      ...(step.completionRule || {}),
      requireChange: Boolean(step.completionRule?.requireChange) || headlineStep,
    };
    let completed = false;
    const readFromEvent = (event: Event) => {
      const raw = event.target as HTMLElement | null;
      if (headlineStep) {
        if (
          raw?.closest?.("[data-demo-target='website-headline'], [data-visual-edit-id='hero.title'], [data-visual-inline-editing='true']") ||
          raw?.closest?.("h1, h2")
        ) {
          return findWebsiteHeadline() || raw;
        }
        return null;
      }
      const scoped = raw?.closest?.("[data-demo-target]") as HTMLElement | null;
      const key = scoped?.getAttribute?.("data-demo-target");
      if (step.target && key === step.target) return scoped;
      return null;
    };
    const finishIfReady = (el: Element | null, autoComplete: boolean) => {
      if (!el || completed) return;
      if (!initialInputRef.current) initialInputRef.current = readDemoInputValue(el);
      const value = readDemoInputValue(el);
      const satisfied = inputValueSatisfied(rule, value, initialInputRef.current);
      setInputReady(satisfied);
      if (autoComplete && satisfied) {
        completed = true;
        void demoProgress.completeStep("DEMO_INPUT", { target: step.target, value });
      }
    };
    const evaluate = (event: Event, autoComplete: boolean) => {
      finishIfReady(readFromEvent(event), autoComplete);
    };
    const onInput = (event: Event) => evaluate(event, false);
    const onChange = (event: Event) => {
      const el = readFromEvent(event);
      evaluate(event, headlineStep || isDiscreteInput(el));
    };
    const onBlur = (event: Event) => evaluate(event, true);
    document.addEventListener("input", onInput, true);
    document.addEventListener("change", onChange, true);
    document.addEventListener("blur", onBlur, true);
    document.addEventListener("focusout", onBlur, true);
    const current = findDemoTarget(step.target, "input") || (headlineStep ? findWebsiteHeadline() : null);
    if (current) {
      if (!initialInputRef.current) initialInputRef.current = readDemoInputValue(current);
      setInputReady(inputValueSatisfied(rule, readDemoInputValue(current), initialInputRef.current));
    }
    const poll = headlineStep
      ? window.setInterval(() => {
          const el = findWebsiteHeadline();
          if (!el) return;
          if (!initialInputRef.current) initialInputRef.current = readDemoInputValue(el);
          const stillEditing = Boolean(
            el.closest("[data-visual-inline-editing='true'], [contenteditable='true']") ||
              el.matches("[data-visual-inline-editing='true'], [contenteditable='true']")
          );
          finishIfReady(el, !stillEditing);
        }, 400)
      : 0;
    return () => {
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("change", onChange, true);
      document.removeEventListener("blur", onBlur, true);
      document.removeEventListener("focusout", onBlur, true);
      if (poll) window.clearInterval(poll);
    };
  }, [step?.id, step?.target, introOpen, isComplete]);

  useEffect(() => {
    if (step?.id) void demoProgress.report("DEMO_STEP_STARTED", { stepId: step.id });
  }, [step?.id]);

  useEffect(() => {
    if (!isGuidedDemoActive()) return undefined;
    const locale = readGuidedDemoLocaleLock();
    if (locale && !String(i18n.language || "").toLowerCase().startsWith(locale)) {
      void i18n.changeLanguage(locale);
    }
  }, [i18n]);

  useEffect(() => {
    if (!isGuidedDemoActive()) return undefined;
    const onSubmit = (event: Event) => {
      const form = (event.target as HTMLElement | null)?.closest?.("form[data-bizuply-crm-lead='true']");
      if (!form) return;
      event.preventDefault();
      event.stopPropagation();
      if (leadSubmitLock.current) return;
      leadSubmitLock.current = true;
      const data = new FormData(form as HTMLFormElement);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const phone = String(data.get("phone") || data.get("tel") || "").trim();
      const message = String(data.get("message") || "").trim();
      const select = (form as HTMLFormElement).querySelector("select");
      const sessionType = select?.selectedOptions?.[0]?.textContent?.trim() || "";
      void submitGuidedDemoWebsiteLead({ name, email, phone, message, sessionType }).then((result) => {
        const savedName = String(result?.name || name || "").trim();
        const notice = savedName
          ? t("leftover.guided.leadSaved", { name: savedName })
          : t("leftover.guided.leadSavedGeneric");
        setLeadNotice(notice);
        pushToast(notice, "success");
        let status = form.querySelector("[data-demo-form-status]");
        if (!status) {
          status = document.createElement("p");
          status.setAttribute("data-demo-form-status", "saved");
          status.className = "mt-3 text-sm font-bold text-emerald-700";
          form.appendChild(status);
        }
        status.textContent = notice;
      }).catch(() => {
        leadSubmitLock.current = false;
        pushToast(t("leftover.guided.leadSaveFailed"), "nudge");
      });
    };
    document.addEventListener("submit", onSubmit, true);
    return () => document.removeEventListener("submit", onSubmit, true);
  }, [i18n, pushToast, t]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (introOpen || isComplete) {
        event.preventDefault();
        return;
      }
      if (isAcknowledge(step)) {
        if (step?.target === "website-lead-form" && !leadNotice) {
          event.preventDefault();
          return;
        }
        event.preventDefault();
        void demoProgress.completeStep("DEMO_ACKNOWLEDGE");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [introOpen, isComplete, leadNotice, step?.id, step?.target]);

  function acknowledgeCurrent(event?: { preventDefault?: () => void; stopPropagation?: () => void }) {
    event?.preventDefault?.();
    event?.stopPropagation?.();
    const now = Date.now();
    if (ackLockRef.current || now - ackAtRef.current < 500) return;
    ackLockRef.current = true;
    ackAtRef.current = now;
    const stepId = step?.id;
    void demoProgress.completeStep("DEMO_ACKNOWLEDGE").then((session) => {
      if (!session || session.currentStepId === stepId) ackLockRef.current = false;
    }).catch(() => {
      ackLockRef.current = false;
    });
  }

  async function handleExit() {
    try {
      await exitGuidedDemoSession();
    } catch {
      /* ignore */
    }
    const prev = restorePreviousAuth();
    clearGuidedDemoLocal();
    if (prev.token && prev.user) {
      loginWithToken(prev.user, prev.token, { skipRedirect: true });
      const role = prev.user.role;
      if (role === "admin") navigate("/admin/dashboard", { replace: true });
      else navigate("/", { replace: true });
      return;
    }
    logout?.();
    navigate("/", { replace: true });
  }

  async function handleChooseTrack(track: "sales" | "detailed", moduleKey?: string) {
    setTrackPending(true);
    setTourMinimized(false);
    try {
      const next = await demoProgress.report("DEMO_CHOOSE_TRACK", {
        track,
        moduleKey: moduleKey || "",
      });
      if (next) setSession(next);
    } finally {
      setIntroOpen(false);
      setTrackPending(false);
    }
  }

  async function handleExploreAlone() {
    setIntroOpen(false);
    setTourMinimized(true);
    await demoProgress.report("DEMO_INTRO_SEEN");
    await demoProgress.report("DEMO_EXPLORE_FREE");
  }

  async function handleBack() {
    await demoProgress.report("DEMO_BACK");
  }

  async function handleSkipModule() {
    await demoProgress.report("DEMO_MODULE_SKIP", { moduleKey: session?.currentModule });
  }

  async function handleFinishDemo() {
    setFinishConfirm(false);
    await demoProgress.report("DEMO_FINISH");
  }

  async function handleHeadlineBlur(event: React.FocusEvent<HTMLHeadingElement>) {
    const text = String(event.currentTarget.textContent || "").trim();
    if (!text) return;
    await demoProgress.report("WEBSITE_TEXT_CHANGED", { text, value: text });
  }

  async function handleInputContinue() {
    const el =
      findDemoTarget(step?.target, "input") ||
      (isWebsiteHeadlineStep(step) ? findWebsiteHeadline() : null);
    const value = readDemoInputValue(el);
    const rule = {
      ...(step?.completionRule || {}),
      requireChange: Boolean(step?.completionRule?.requireChange) || isWebsiteHeadlineStep(step),
    };
    if (!inputValueSatisfied(rule, value, initialInputRef.current) && !step?.allowSkip) return;
    if (!inputValueSatisfied(rule, value, initialInputRef.current) && step?.allowSkip) {
      await demoProgress.report("DEMO_STEP_SKIPPED", { reason: "optional_input" });
      return;
    }
    await demoProgress.completeStep("DEMO_INPUT", { target: step?.target, value });
  }

  if (!isGuidedDemoActive() || !session) return null;

  const modProgressPct = modStepTotal ? Math.round((Math.max(0, modStepNum - 1) / modStepTotal) * 100) : 0;
  const globalProgressPct = globalStepTotal ? Math.round((Math.max(0, globalStepNum - 1) / globalStepTotal) * 100) : 0;

  const overlay = (
    <div dir={pageDir} className="pointer-events-none fixed inset-0 z-[2147483000]">
      <style>{`
        @keyframes guidedDemoHandNudge {
          0%, 100% { transform: translate(0, 0) scaleX(var(--hand-flip, 1)) rotate(var(--hand-rot, 0deg)); }
          50% { transform: translate(var(--hand-dx, 0), var(--hand-dy, 0)) scaleX(var(--hand-flip, 1)) rotate(var(--hand-rot, 0deg)); }
        }
      `}</style>

      {hole && showPanel && stepKind === "navigation" && !isWebsiteEditorStayStep(step) ? (
        <DimBlockers
          hole={hole}
          onBlock={() => {
            demoProgress.notifyWrongAction();
          }}
        />
      ) : showPanel && !hole && !showWebsiteHero && !isWebsiteEditorStayStep(step) ? (
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-slate-900/30 transition-opacity duration-200" />
      ) : null}

      {hole && showPanel ? (
        <div
          aria-hidden
          className="pointer-events-none absolute"
          style={{
            top: hole.top,
            left: hole.left,
            width: hole.width,
            height: hole.height,
            borderRadius: hole.height < 56 ? 10 : 14,
            boxShadow: `0 0 0 2px ${BRAND}, 0 0 0 9999px rgba(15,23,42,0.45), 0 0 24px rgba(109,40,217,0.35)`,
          }}
        />
      ) : null}

      <HandPointer
        hand={
          hand
            ? ({
                ...hand,
              } as HandPos)
            : null
        }
        visible={Boolean(
          hole &&
            !handHidden &&
            (stepKind === "navigation" || stepKind === "commit" || isWebsiteHeadlineStep(step))
        )}
      />

      {tourMinimized && !introOpen && !isComplete ? (
        <button
          type="button"
          onClick={() => setTourMinimized(false)}
          className="pointer-events-auto absolute bottom-4 left-1/2 z-[2147483005] -translate-x-1/2 rounded-full border border-violet-200 bg-white px-5 py-2.5 text-sm font-black text-violet-800 shadow-lg"
        >
          {t("leftover.guided.resume", "Continue the demo")}
        </button>
      ) : null}

      {!tourMinimized ? (
        <div
          className={`pointer-events-auto absolute z-[2147483005] flex gap-1.5 ${
            isWebsiteEditorStayStep(step) ? "right-3 top-20" : "left-3 top-3"
          }`}
        >
          {showPanel ? (
            <button
              type="button"
              onClick={() => setTourMinimized(true)}
              className="rounded-full border border-slate-200/90 bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm backdrop-blur"
            >
              {t("leftover.guided.hide", "Hide")}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setFinishConfirm(true)}
            className="rounded-full border border-slate-200/90 bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm backdrop-blur"
          >
            {t("leftover.guided.finish", "End demo")}
          </button>
        </div>
      ) : null}

      {showPanel && !isWebsiteEditorStayStep(step) ? (
        <div className="pointer-events-auto absolute inset-x-0 top-3 z-[2147483004] flex justify-center px-3">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-violet-100 bg-white/95 shadow-lg backdrop-blur">
            <div className="px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold text-violet-700">{currentModuleTitle || "Bizuply"}</p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-500">
                    {isFullDemo
                      ? t("leftover.guided.stepOf", "Step {{current}} of {{total}}", {
                          current: globalStepNum,
                          total: globalStepTotal || "—",
                        })
                      : t("leftover.guided.stepOf", "Step {{current}} of {{total}}", {
                          current: modStepNum,
                          total: modStepTotal || "—",
                        })}
                  </p>
                  {isFullDemo && modStepTotal ? (
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                      {t("leftover.guided.moduleStep", "{{title}} · step {{current}} of {{total}} in this module", {
                        title: currentModuleTitle,
                        current: modStepNum,
                        total: modStepTotal,
                      })}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${isFullDemo ? globalProgressPct : modProgressPct}%`, background: BRAND }}
                />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="pointer-events-none absolute inset-x-0 top-[4.5rem] z-[2147483005] flex justify-center px-4 sm:top-20">
          <div
            className={`max-w-md rounded-2xl px-4 py-2.5 text-sm font-bold shadow-lg ring-1 transition-all duration-200 ${
              toast.kind === "success"
                ? "bg-emerald-50 text-emerald-900 ring-emerald-200"
                : "bg-amber-50 text-amber-900 ring-amber-200"
            }`}
          >
            {toast.message}
          </div>
        </div>
      ) : null}

      {showWebsiteHero ? (
        <div className="pointer-events-auto absolute left-1/2 top-[22%] z-[2147483002] w-[min(92vw,560px)] -translate-x-1/2 rounded-[28px] bg-white p-8 text-center shadow-2xl">
          <p className="text-xs font-black tracking-[0.2em] text-violet-500">
            {t("leftover.guided.studioKicker", "Photography studio · Tel Aviv")}
          </p>
          <h1
            data-demo-target="website-headline"
            contentEditable
            suppressContentEditableWarning
            onBlur={handleHeadlineBlur}
            className="mt-3 text-3xl font-black text-slate-900 outline-none focus:ring-2 focus:ring-violet-300"
          >
            {suggestedText || t("leftover.guided.studioHeadline", "Noa Studio — moments that stay")}
          </h1>
          <button
            type="button"
            data-demo-target="website-cta"
            className="mt-6 rounded-full px-6 py-3 text-sm font-black text-white"
            style={{ background: BRAND }}
          >
            {t("leftover.guided.bookConsult", "Book a consultation")}
          </button>
        </div>
      ) : null}

      {introOpen ? (
        <div className="pointer-events-auto absolute inset-0 z-[2147483006] flex items-center justify-center bg-slate-950/55 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="guided-demo-intro-title"
            className={[
              "max-h-[100dvh] w-full max-w-xl overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl sm:p-8",
              pageDir === "rtl" ? "text-right" : "text-left",
            ].join(" ")}
          >
            <p className="text-xs font-black tracking-[0.16em] text-violet-500">Bizuply</p>
            <h2 id="guided-demo-intro-title" className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
              {t("leftover.guided.salesTitle", "See how Bizuply wins a customer")}
            </h2>
            <p className="mt-3 text-sm font-semibold leading-7 text-slate-600">
              {t(
                "leftover.guided.salesBody",
                "A short tour follows one lead from a Meta campaign into the CRM, an automatic WhatsApp reply, and a booked meeting. You can also open the full tour or look around on your own."
              )}
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => void handleChooseTrack("sales")}
              className="mt-6 w-full rounded-2xl px-4 py-3 text-sm font-black text-white"
              style={{ background: BRAND }}
            >
              {t("leftover.guided.salesStart", "Start the short tour")}
            </button>
            <button
              type="button"
              onClick={() => void handleChooseTrack("detailed")}
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-black text-slate-700"
            >
              {t("leftover.guided.detailedStart", "Open the full tour")}
            </button>
            <button
              type="button"
              onClick={() => void handleExploreAlone()}
              className="mt-2 w-full rounded-2xl px-4 py-3 text-sm font-black text-slate-500"
            >
              {t("leftover.guided.exploreAlone", "I'll look around myself")}
            </button>
            <p className="mt-5 text-xs font-black text-slate-400">
              {t("leftover.guided.pickModule", "Or start from a module")}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {INTRO_CATEGORIES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => void handleChooseTrack("sales", item.moduleKey)}
                  className="min-h-11 rounded-full border border-violet-100 bg-violet-50 px-3 py-2 text-sm font-black text-slate-800"
                >
                  {item.titleKey ? t(item.titleKey, item.title) : item.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {finishConfirm && !isComplete ? (
        <div className="pointer-events-auto absolute inset-0 z-[2147483006] flex items-center justify-center bg-slate-950/55 p-4">
          <div
            role="dialog"
            aria-modal="true"
            className={[
              "w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl",
              pageDir === "rtl" ? "text-right" : "text-left",
            ].join(" ")}
          >
            <h2 className="text-xl font-black text-slate-900">
              {t("leftover.guided.finishTitle", "End the demo?")}
            </h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">
              {t(
                "leftover.guided.finishBody",
                "Progress is saved by step. Ending only shows the finish screen — it does not affect a real account."
              )}
            </p>
            <button
              type="button"
              onClick={() => void handleFinishDemo()}
              className="mt-5 w-full rounded-2xl px-4 py-3 text-sm font-black text-white"
              style={{ background: BRAND }}
            >
              {t("leftover.guided.finish", "End demo")}
            </button>
            <button
              type="button"
              onClick={() => setFinishConfirm(false)}
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-black text-slate-600"
            >
              {t("leftover.guided.keepGoing", "Stay on the path")}
            </button>
          </div>
        </div>
      ) : null}

      {showPostDemoFlow ? (
        <PostDemoFlow
          initialQuestionnaire={questionnaire}
          onDefer={() => setPostDemoHidden(true)}
          onDone={() => setPostDemoHidden(true)}
        />
      ) : null}

      {canResumePostDemo ? (
        <button
          type="button"
          onClick={() => setPostDemoHidden(false)}
          className="pointer-events-auto absolute bottom-4 left-1/2 z-[2147483005] min-h-11 -translate-x-1/2 rounded-full bg-[#6D28D9] px-5 py-3 text-sm font-black text-white shadow-lg"
        >
          {t("leftover.guided.continueMatch", "Continue personalization")}
        </button>
      ) : null}

      {showPanel ? (
        <div
          ref={cardRef}
          role="status"
          aria-live="polite"
          className={[
            "pointer-events-auto absolute z-[2147483004] max-h-[46vh] overflow-y-auto rounded-2xl border border-violet-100 bg-white/95 p-4 shadow-xl backdrop-blur min-[720px]:max-h-none min-[720px]:overflow-visible",
            pageDir === "rtl" ? "text-right" : "text-left",
          ].join(" ")}
          style={
            cardPos
              ? { top: cardPos.top, left: cardPos.left, width: cardPos.width, maxWidth: "calc(100vw - 16px)" }
              : { bottom: 16, left: "50%", transform: "translateX(-50%)", width: "min(92vw, 420px)" }
          }
        >
          <p className="text-[11px] font-bold text-violet-700">
            {currentModuleTitle || t("leftover.guided.demoFallback", "Demo")}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
            {t("leftover.guided.stepOf", "Step {{current}} of {{total}}", {
              current: modStepNum,
              total: modStepTotal || "—",
            })}
          </p>
          <h3 className="mt-2 text-base font-black text-slate-900">{stepText.title}</h3>
          <p className="mt-1 text-sm font-semibold leading-6 text-slate-600">{stepText.instruction}</p>
          {leadNotice ? (
            <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold leading-5 text-emerald-800">{leadNotice}</p>
          ) : null}
          {suggestedText ? (
            <p className="mt-2 rounded-xl bg-violet-50 px-3 py-2 text-xs font-bold text-violet-800">
              {t("leftover.guided.suggested", "Suggested text: {{value}}", { value: suggestedText })}
            </p>
          ) : null}
          {nextPreview && stepKind !== "input" ? (
            <p className="mt-2 text-[11px] font-bold text-slate-400">
              {t("leftover.guided.next", "Next: {{title}}", { title: nextPreviewText.title })}
            </p>
          ) : null}
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full transition-all duration-300" style={{ width: `${modProgressPct}%`, background: BRAND }} />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              {step?.allowBack !== false && (session.currentStepIndex || 0) > 0 ? (
                <button
                  type="button"
                  onClick={() => void handleBack()}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-slate-600"
                >
                  {t("leftover.guided.previous", "Previous step")}
                </button>
              ) : null}
              {currentModule && session.modules?.find((m: any) => m.key === currentModule.key)?.skipAllowed !== false ? (
                <button
                  type="button"
                  onClick={() => void handleSkipModule()}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-slate-500"
                >
                  {t("leftover.guided.skipModule", "Skip this module")}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setTourMinimized(true)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-slate-500"
              >
                {t("leftover.guided.skipTour", "Skip tour")}
              </button>
            </div>
            {isAcknowledge(step) && (step?.target !== "website-lead-form" || leadNotice) ? (
              <button
                type="button"
                onPointerDown={(event) => acknowledgeCurrent(event)}
                onClick={(event) => acknowledgeCurrent(event)}
                className="rounded-xl px-4 py-2 text-xs font-black text-white"
                style={{ background: BRAND }}
              >
                {t("leftover.guided.continue", "Continue")}
              </button>
            ) : step?.completionRule?.type === "input" && (inputReady || step?.allowSkip) ? (
              <button
                type="button"
                onClick={() => void handleInputContinue()}
                className="rounded-xl px-4 py-2 text-xs font-black text-white"
                style={{ background: BRAND }}
              >
                {inputReady ? t("leftover.guided.continue", "Continue") : t("leftover.guided.skip", "Skip")}
              </button>
            ) : step?.target === "website-template-edit" ? (
              <button
                type="button"
                onClick={() => {
                  openSelectedTemplateEditor();
                  void demoProgress.completeStep("DEMO_CLICK", { target: "website-template-edit" });
                }}
                className="rounded-xl px-4 py-2 text-xs font-black text-white"
                style={{ background: BRAND }}
              >
                {t("leftover.guided.edit", "Edit")}
              </button>
            ) : step?.target === "website-publish" ? (
              <button
                type="button"
                onClick={() => {
                  const publishBtn = findDemoTarget("website-publish", "navigation") as HTMLElement | null;
                  publishBtn?.click();
                  goToMySites();
                  void demoProgress.completeStep("DEMO_CLICK", { target: "website-publish" });
                }}
                className="rounded-xl px-4 py-2 text-xs font-black text-white"
                style={{ background: BRAND }}
              >
                {t("leftover.guided.publish", "Publish")}
              </button>
            ) : (
              <span className="text-[11px] font-bold text-slate-400">
                {t("leftover.guided.waitAction", "The demo continues after you take the highlighted action")}
              </span>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );

  if (typeof document === "undefined") return overlay;
  return createPortal(overlay, document.body);
}
