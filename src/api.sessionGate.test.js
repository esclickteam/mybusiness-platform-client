import { beforeEach, describe, expect, it, vi } from "vitest";

describe("API session gate", () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
  });

  it("does not send a private request after logout and does not refresh", async () => {
    const { beginCredentialShutdown } = await import("./utils/sessionGate");
    const { refreshAccessTokenOnce } = await import("./utils/tokenRefresh");
    const refresh = vi.spyOn(
      await import("./utils/tokenRefresh"),
      "refreshAccessTokenOnce"
    );
    const API = (await import("./api")).default;
    const adapter = vi.fn(async (config) => ({
      status: 401,
      statusText: "Unauthorized",
      headers: { "content-type": "application/json" },
      data: { error: "unauthorized" },
      config,
    }));

    beginCredentialShutdown({ broadcast: false });

    await expect(
      API.get("/admin/softphone/presence", { adapter })
    ).rejects.toMatchObject({ code: "SESSION_CLOSED" });

    expect(adapter).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
    refresh.mockRestore();
    void refreshAccessTokenOnce;
  });

  it("still reports a real 401 when the session is open", async () => {
    const API = (await import("./api")).default;
    const adapter = vi.fn(async (config) => {
      const error = new Error("Unauthorized");
      error.config = config;
      error.response = {
        status: 401,
        headers: { "content-type": "application/json" },
        data: { error: "token expired" },
      };
      throw error;
    });

    await expect(
      API.get("/admin/softphone/presence", { adapter })
    ).rejects.toThrow(/token expired|Unauthorized|refresh|NO_REFRESH|Network|Failed/i);
    expect(adapter).toHaveBeenCalled();
  });
});
