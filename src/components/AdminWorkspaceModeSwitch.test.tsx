import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import i18n from "../i18n/i18n";
import AdminWorkspaceModeSwitch from "./AdminWorkspaceModeSwitch";

const enterBizuplyWorkspace = vi.fn();
const authState = {
  user: { role: "admin" } as { role?: string } | null,
  refreshUser: vi.fn().mockResolvedValue(undefined),
};

vi.mock("../context/AuthContext", () => ({
  useAuth: () => authState,
}));

vi.mock("../utils/bizuplyWorkspace", () => ({
  enterBizuplyWorkspace: (...args: unknown[]) => enterBizuplyWorkspace(...args),
  getBizuplyWorkspaceMode: () => "admin",
  leaveBizuplyWorkspace: vi.fn(),
}));

function renderSwitch() {
  return render(
    <MemoryRouter>
      <AdminWorkspaceModeSwitch
        systemLabel="ניהול המערכת"
        workspaceLabel="סביבת העבודה של Bizuply"
      />
    </MemoryRouter>
  );
}

describe("AdminWorkspaceModeSwitch", () => {
  beforeEach(() => {
    authState.user = { role: "admin" };
    enterBizuplyWorkspace.mockReset();
    authState.refreshUser.mockClear();
  });

  it("keeps the workspace button visible for an admin before the workspace request finishes", () => {
    enterBizuplyWorkspace.mockReturnValue(new Promise(() => {}));
    renderSwitch();
    expect(screen.getByRole("button", { name: "סביבת העבודה של Bizuply" })).toBeInTheDocument();
  });

  it("translates the missing primary admin error into the interface language", async () => {
    await i18n.changeLanguage("he");
    const error = Object.assign(new Error("Primary admin was not found for the Bizuply workspace"), {
      code: "BIZUPLY_WORKSPACE_OWNER_MISSING",
    });
    enterBizuplyWorkspace.mockRejectedValue(error);
    renderSwitch();
    fireEvent.click(screen.getByRole("button", { name: "סביבת העבודה של Bizuply" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("לא נמצא אדמין ראשי לסביבת העבודה של Bizuply");
  });

  it("shows the server error and stays on the admin screen when the workspace request is denied", async () => {
    enterBizuplyWorkspace.mockRejectedValue(new Error("אין הרשאה לסביבת העבודה של Bizuply"));
    renderSwitch();
    fireEvent.click(screen.getByRole("button", { name: "סביבת העבודה של Bizuply" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("אין הרשאה לסביבת העבודה של Bizuply");
    expect(screen.getByRole("button", { name: "סביבת העבודה של Bizuply" })).toBeInTheDocument();
  });

  it("hides the control when the signed-in user is not an admin", () => {
    authState.user = { role: "business" };
    renderSwitch();
    expect(screen.queryByRole("button", { name: "סביבת העבודה של Bizuply" })).not.toBeInTheDocument();
  });

  it("opens the workspace only after the server returns a business id", async () => {
    enterBizuplyWorkspace.mockResolvedValue({
      businessId: "biz-workspace",
      dashboardPath: "/business/biz-workspace/dashboard/dashboard",
    });
    renderSwitch();
    fireEvent.click(screen.getByRole("button", { name: "סביבת העבודה של Bizuply" }));
    await waitFor(() => {
      expect(enterBizuplyWorkspace).toHaveBeenCalledTimes(1);
      expect(authState.refreshUser).toHaveBeenCalledWith(true);
    });
  });
});
