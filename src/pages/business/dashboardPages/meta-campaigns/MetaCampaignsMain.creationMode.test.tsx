import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Navigate, Route, Routes } from "react-router-dom";

vi.mock("../../../../context/AuthContext", () => ({
  useAuth: () => ({ user: { businessId: "biz-1" } }),
}));

vi.mock("../../../../hooks/useLocaleDir", () => ({
  useLocaleDir: () => "rtl",
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "he", changeLanguage: vi.fn() },
  }),
  initReactI18next: { type: "3rdParty", init: () => {} },
}));

import MetaCampaignsMain from "./MetaCampaignsMain";

function renderCampaigns(initial: string) {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <Routes>
        <Route
          path="/business/:businessId/dashboard/meta-campaigns"
          element={<MetaCampaignsMain />}
        >
          <Route index element={<div>index-should-redirect</div>} />
          <Route path="overview" element={<div>overview-page</div>} />
          <Route path="create" element={<div>manual-ads-manager</div>} />
          <Route path="create-ai" element={<Navigate to="../create" replace />} />
          <Route path="rules" element={<div>rules-page</div>} />
          <Route path="goals" element={<div>goals-page</div>} />
          <Route path="settings" element={<div>settings-page</div>} />
          <Route path="edit/:campaignId" element={<div>edit-page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe("Meta Campaigns creation-mode routing", () => {
  it("sends the Meta Campaigns root to overview", async () => {
    renderCampaigns("/business/biz-1/dashboard/meta-campaigns");
    await waitFor(() => expect(screen.getByText("overview-page")).toBeTruthy());
    expect(screen.queryByText("manual-ads-manager")).toBeNull();
    expect(screen.queryByText("index-should-redirect")).toBeNull();
  });

  it("keeps direct navigation to /create on the Ads Manager page", () => {
    renderCampaigns("/business/biz-1/dashboard/meta-campaigns/create");
    expect(screen.getByText("manual-ads-manager")).toBeTruthy();
    expect(screen.queryByText("overview-page")).toBeNull();
  });

  it("sends /create-ai to the objective editor", async () => {
    renderCampaigns("/business/biz-1/dashboard/meta-campaigns/create-ai");
    await waitFor(() => expect(screen.getByText("manual-ads-manager")).toBeTruthy());
    expect(screen.queryByText("overview-page")).toBeNull();
  });

  it("keeps settings and edit routes working", () => {
    const settings = renderCampaigns(
      "/business/biz-1/dashboard/meta-campaigns/settings"
    );
    expect(settings.getByText("settings-page")).toBeTruthy();
    settings.unmount();

    renderCampaigns("/business/biz-1/dashboard/meta-campaigns/edit/123");
    expect(screen.getByText("edit-page")).toBeTruthy();
  });

  it("redirects legacy automation routes to overview", async () => {
    renderCampaigns("/business/biz-1/dashboard/meta-campaigns/rules");
    await waitFor(() => expect(screen.getByText("overview-page")).toBeTruthy());
    expect(screen.queryByText("rules-page")).toBeNull();
  });

  it("redirects goals to overview and keeps only three primary tabs", async () => {
    renderCampaigns("/business/biz-1/dashboard/meta-campaigns/goals");
    await waitFor(() => expect(screen.getByText("overview-page")).toBeTruthy());
    expect(screen.queryByText("goals-page")).toBeNull();
    expect(screen.getByRole("navigation").textContent).toMatch(/metaCampaigns.nav.overview/);
    expect(screen.getByRole("navigation").textContent).toMatch(/metaCampaigns.nav.campaigns/);
    expect(screen.getByRole("navigation").textContent).toMatch(/metaCampaigns.nav.settings/);
    expect(screen.getByRole("navigation").textContent).not.toMatch(/metaCampaigns.nav.goals/);
    expect(screen.getByRole("navigation").textContent).not.toMatch(/metaCampaigns.nav.recommendations/);
    expect(screen.getByRole("navigation").textContent).not.toMatch(/metaCampaigns.nav.portfolio/);
  });
});
