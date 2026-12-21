import { afterEach, describe, expect, it } from "vitest";
import {
  clearGuidedDemoLocal,
  discardGuidedDemoAuth,
  isGuidedDemoActive,
  readGuidedDemoLocaleLock,
  readGuidedDemoSession,
  writeGuidedDemoSession,
} from "./sessionStore";

afterEach(() => {
  clearGuidedDemoLocal();
  sessionStorage.clear();
  localStorage.removeItem("token");
  localStorage.removeItem("businessDetails");
  localStorage.removeItem("bizuply_sales_lead");
});

describe("guided demo session store", () => {
  it("is inactive until a session is written", () => {
    expect(isGuidedDemoActive()).toBe(false);
    expect(readGuidedDemoSession()).toBeNull();
  });

  it("persists progress so reload can resume", () => {
    writeGuidedDemoSession({
      currentStepId: "crm-status-contacted",
      currentStepIndex: 3,
      completedStepIds: ["crm-intro", "crm-open-leads", "crm-open-daniel"],
    });
    expect(isGuidedDemoActive()).toBe(true);
    expect(readGuidedDemoSession().currentStepId).toBe("crm-status-contacted");
    expect(readGuidedDemoSession().completedStepIds).toHaveLength(3);
  });

  it("keeps the redeem locale when later payloads for the same invitation disagree", () => {
    writeGuidedDemoSession({ invitationId: "inv1", locale: "en" });
    writeGuidedDemoSession({ invitationId: "inv1", locale: "he", currentStepIndex: 4 });
    writeGuidedDemoSession({ invitationId: "inv1", locale: null, currentStepIndex: 5 });
    expect(readGuidedDemoLocaleLock()).toBe("en");
    expect(readGuidedDemoSession().locale).toBe("en");
    expect(readGuidedDemoSession().currentStepIndex).toBe(5);
  });

  it("stays active from a guided-demo access token when this tab has no tour storage", () => {
    const payload = btoa(JSON.stringify({ isGuidedDemo: true, guidedDemoLocale: "he" }));
    localStorage.setItem("token", `header.${payload}.sig`);
    expect(isGuidedDemoActive()).toBe(true);
    expect(readGuidedDemoLocaleLock()).toBe("he");
  });

  it("does not treat the invitation link itself as an already-open demo", () => {
    const payload = btoa(JSON.stringify({ isGuidedDemo: true, guidedDemoLocale: "he" }));
    localStorage.setItem("token", `header.${payload}.sig`);
    sessionStorage.setItem("guidedDemo.active", "1");
    window.history.pushState({}, "", "/demo/new-token");
    expect(isGuidedDemoActive()).toBe(false);
    window.history.pushState({}, "", "/");
  });

  it("does not treat a register URL as an already-open demo", () => {
    const payload = btoa(JSON.stringify({ isGuidedDemo: true, guidedDemoLocale: "he" }));
    localStorage.setItem("token", `header.${payload}.sig`);
    sessionStorage.setItem("guidedDemo.active", "1");
    window.history.pushState({}, "", "/register/monthly");
    expect(isGuidedDemoActive()).toBe(false);
    window.history.pushState({}, "", "/he/register/choose/6b28f3024a510f8aaef47b86");
    expect(isGuidedDemoActive()).toBe(false);
    window.history.pushState({}, "", "/");
  });

  it("drops a leftover demo token on register without clearing the sales lead", () => {
    const payload = btoa(JSON.stringify({ isGuidedDemo: true, guidedDemoSessionId: "sess-1" }));
    localStorage.setItem("token", `header.${payload}.sig`);
    localStorage.setItem("businessDetails", JSON.stringify({ role: "business", isGuidedDemo: true }));
    sessionStorage.setItem("guidedDemo.active", "1");
    sessionStorage.setItem("bizuply_sales_lead", "6b28f3024a510f8aaef47b86");
    localStorage.setItem("bizuply_sales_lead", "6b28f3024a510f8aaef47b86");
    const result = discardGuidedDemoAuth();
    expect(result.discarded).toBe(true);
    expect(result.droppedToken).toBe(true);
    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("businessDetails")).toBeNull();
    expect(isGuidedDemoActive()).toBe(false);
    expect(sessionStorage.getItem("bizuply_sales_lead")).toBe("6b28f3024a510f8aaef47b86");
    expect(localStorage.getItem("bizuply_sales_lead")).toBe("6b28f3024a510f8aaef47b86");
  });

  it("takes the new locale when a different invitation is redeemed", () => {
    writeGuidedDemoSession({ invitationId: "inv1", locale: "en" });
    writeGuidedDemoSession({ invitationId: "inv2", locale: "ar" });
    expect(readGuidedDemoLocaleLock()).toBe("ar");
  });
});
