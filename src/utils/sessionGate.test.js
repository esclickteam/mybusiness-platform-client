import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import {
  LOGOUT_STORAGE_KEY,
  __sessionGateTestUtils,
  beginCredentialShutdown,
  finishCredentialShutdown,
  isCredentialSessionOpen,
  openCredentialSession,
  registerSessionQueryClient,
  requestBlockedBySession,
  trackSessionSocket,
} from "./sessionGate";

describe("session gate", () => {
  beforeEach(() => {
    __sessionGateTestUtils.reset();
    localStorage.clear();
  });

  it("blocks private calls after logout and allows the next login", () => {
    expect(requestBlockedBySession("/admin/softphone/presence")).toBe(false);
    beginCredentialShutdown();
    expect(isCredentialSessionOpen()).toBe(false);
    expect(requestBlockedBySession("/admin/softphone/presence")).toBe(true);
    expect(requestBlockedBySession("/auth/refresh-token")).toBe(true);
    expect(requestBlockedBySession("/auth/logout")).toBe(false);
    finishCredentialShutdown();
    expect(requestBlockedBySession("/search-visibility/scans")).toBe(true);
    expect(requestBlockedBySession("/search-visibility/preview")).toBe(false);
    expect(requestBlockedBySession("/public/pricing")).toBe(false);
    openCredentialSession();
    expect(isCredentialSessionOpen()).toBe(true);
    expect(requestBlockedBySession("/auth/me")).toBe(false);
    expect(localStorage.getItem(LOGOUT_STORAGE_KEY)).toBeNull();
  });

  it("clears the registered query cache and disconnects tracked sockets", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(["business", "secret"], { name: "previous" });
    registerSessionQueryClient(queryClient);
    const socket = { disconnect: vi.fn(), io: { reconnection: vi.fn() } };
    trackSessionSocket(socket);

    beginCredentialShutdown({ broadcast: false });

    expect(queryClient.getQueryData(["business", "secret"])).toBeUndefined();
    expect(socket.disconnect).toHaveBeenCalled();
    expect(socket.io.reconnection).toHaveBeenCalledWith(false);
  });
});
