import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  isMetaCampaignsKnownChildPath,
  META_AI_CAMPAIGN_STUDIO_FROM,
  META_CAMPAIGNS_CREATE_AI_PATH,
  META_CAMPAIGNS_CREATE_PATH,
  metaAiCampaignStudioDeepLink,
  metaCampaignsChildPath,
  parseMetaAiCampaignStudioSeed,
} from "./campaignCreationMode";

describe("campaignCreationMode helpers", () => {
  it("builds manual and AI child paths", () => {
    expect(
      metaCampaignsChildPath(
        "/business/biz-1/dashboard/meta-campaigns",
        META_CAMPAIGNS_CREATE_PATH
      )
    ).toBe("/business/biz-1/dashboard/meta-campaigns/create");
    expect(
      metaCampaignsChildPath(
        "/business/biz-1/dashboard/meta-campaigns/",
        META_CAMPAIGNS_CREATE_AI_PATH
      )
    ).toBe("/business/biz-1/dashboard/meta-campaigns/create-ai");
  });

  it("builds an AI Studio deep-link into the existing /create-ai wizard", () => {
    expect(metaAiCampaignStudioDeepLink("biz-9", { objective: "LEADS" })).toBe(
      `/business/biz-9/dashboard/meta-campaigns/create-ai?from=${META_AI_CAMPAIGN_STUDIO_FROM}&objective=LEADS`
    );
  });

  it("parses Studio seed query params for the existing wizard boot", () => {
    expect(parseMetaAiCampaignStudioSeed("")).toEqual({ fromStudio: false });
    expect(
      parseMetaAiCampaignStudioSeed(
        `from=${META_AI_CAMPAIGN_STUDIO_FROM}&objective=WHATSAPP&destination=WHATSAPP`
      )
    ).toEqual({
      fromStudio: true,
      seed: { objective: "WHATSAPP", destination: "WHATSAPP" },
    });
    expect(parseMetaAiCampaignStudioSeed("objective=TRAFFIC")).toEqual({
      fromStudio: false,
      seed: { objective: "TRAFFIC" },
    });
  });

  it("treats create-ai as a known Meta Campaigns child", () => {
    expect(isMetaCampaignsKnownChildPath("create")).toBe(true);
    expect(isMetaCampaignsKnownChildPath("create-ai")).toBe(true);
    expect(isMetaCampaignsKnownChildPath("overview")).toBe(true);
    expect(isMetaCampaignsKnownChildPath("settings")).toBe(true);
    expect(isMetaCampaignsKnownChildPath("rules")).toBe(false);
    expect(isMetaCampaignsKnownChildPath("goals")).toBe(true);
    expect(isMetaCampaignsKnownChildPath("recommendations")).toBe(true);
    expect(isMetaCampaignsKnownChildPath("portfolio")).toBe(true);
    expect(isMetaCampaignsKnownChildPath("copilot")).toBe(false);
    expect(isMetaCampaignsKnownChildPath("campaigns")).toBe(true);
    expect(isMetaCampaignsKnownChildPath("automations")).toBe(false);
    expect(isMetaCampaignsKnownChildPath("library")).toBe(true);
    expect(isMetaCampaignsKnownChildPath("mystery")).toBe(false);
  });
});

describe("BusinessDashboardRoutes wiring", () => {
  it("keeps /create on MetaAdsManagerPage and sends /create-ai there", () => {
    const source = fs.readFileSync(
      path.resolve(__dirname, "../../BusinessDashboardRoutes.jsx"),
      "utf8"
    );

    expect(source).toMatch(
      /path="create"\s+element=\{<MetaAdsManagerPage/
    );
    expect(source).toMatch(
      /path="create-ai"\s+element=\{<Navigate to="\.\.\/create" replace/
    );
    expect(source).toMatch(
      /path="overview"\s+element=\{<MetaCampaignsOverviewTab/
    );
    expect(source).toMatch(
      /path="settings"\s+element=\{<MetaCampaignsSettingsTab/
    );
    expect(source).toMatch(
      /path="rules"\s+element=\{<Navigate to="overview"/
    );
    expect(source).toMatch(
      /path="automations"\s+element=\{<Navigate to="overview"/
    );
    expect(source).toMatch(
      /path="goals"\s+element=\{<Navigate to="overview"/
    );
    expect(source).toMatch(
      /path="recommendations"\s+element=\{<Navigate to="overview"/
    );
    expect(source).toMatch(
      /path="health"\s+element=\{<Navigate to="overview"/
    );
    expect(source).toMatch(
      /path="portfolio"\s+element=\{<Navigate to="overview"/
    );
    expect(source).toMatch(
      /path="copilot"\s+element=\{<Navigate to="overview"/
    );
    expect(source).toMatch(
      /path="campaigns"\s+element=\{<MetaCampaignsCampaignsPage/
    );
    expect(source).toMatch(
      /path="edit\/:campaignId"\s+element=\{<MetaAdsManagerPage/
    );
    expect(source).not.toMatch(/MetaMediaLibraryTab/);
    expect(source).toMatch(/path="library"\s+element=\{<Navigate to="overview"/);
    const shell = fs.readFileSync(
      path.resolve(__dirname, "./MetaCampaignsMain.tsx"),
      "utf8"
    );
    expect(shell).not.toMatch(/path: "create"/);
    expect(shell).not.toMatch(/path: "library"/);
    expect(shell).not.toMatch(/path: "rules"/);
    expect(shell).not.toMatch(/path: "copilot"/);
    expect(shell).not.toMatch(/path: "goals"/);
    expect(shell).not.toMatch(/path: "recommendations"/);
    expect(shell).not.toMatch(/path: "portfolio"/);
    const goals = fs.readFileSync(
      path.resolve(__dirname, "./MetaCampaignGoalsPage.tsx"),
      "utf8"
    );
    const overview = fs.readFileSync(
      path.resolve(__dirname, "./MetaCampaignsOverviewTab.tsx"),
      "utf8"
    );
    const portfolio = fs.readFileSync(
      path.resolve(__dirname, "./MetaPortfolioPage.tsx"),
      "utf8"
    );
    const drawer = fs.readFileSync(
      path.resolve(__dirname, "./MetaCampaignDetailsDrawer.tsx"),
      "utf8"
    );
    const campaigns = fs.readFileSync(
      path.resolve(__dirname, "./MetaCampaignsCampaignsPage.tsx"),
      "utf8"
    );
    for (const file of [goals, overview, portfolio, drawer, campaigns]) {
      expect(file).not.toMatch(/\/copilot/);
      expect(file).not.toMatch(/askAi/);
    }
    expect(overview).not.toMatch(/\/recommendations/);
    expect(overview).not.toMatch(/\/goals/);
    expect(overview).not.toMatch(/\/portfolio/);
    expect(overview).not.toMatch(/MetaAdsOverviewSignals/);
    expect(overview).not.toMatch(/what-needs-attention/);
    expect(overview).not.toMatch(/insights\.title/);
    expect(overview).not.toMatch(/attentionOk/);
  });
});
