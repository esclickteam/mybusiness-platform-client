import React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import AdIdentitySection from "./AdIdentitySection";
import { createDefaultAd } from "../adsManagerDefaults";

const listMetaAdIdentity = vi.fn();
const createMetaPageBackedInstagram = vi.fn();
const refreshMetaAdAccounts = vi.fn();

vi.mock("react-toastify", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en", dir: () => "ltr" },
  }),
}));

vi.mock("../../../../../../api/metaCampaignsApi", () => ({
  listMetaAdIdentity: (...args: unknown[]) => listMetaAdIdentity(...args),
  createMetaPageBackedInstagram: (...args: unknown[]) => createMetaPageBackedInstagram(...args),
  refreshMetaAdAccounts: (...args: unknown[]) => refreshMetaAdAccounts(...args),
}));

const assets = {
  demoSafe: false,
  page: { id: "1222199210985216", name: "Bizuply", pictureUrl: "https://cdn.example/page.jpg" },
  instagramAccounts: [
    {
      id: "17841400000000000",
      username: "bizuply",
      profilePictureUrl: "https://cdn.example/ig.jpg",
      useFacebookPage: false,
      source: "page_connected",
    },
    {
      id: "17841400000000099",
      username: "bizuplypage",
      profilePictureUrl: "",
      useFacebookPage: true,
      source: "page_backed",
    },
  ],
  threadsProfiles: [
    {
      id: "333444555",
      instagramUserId: "17841400000000000",
      username: "bizuply",
      profilePictureUrl: "https://cdn.example/ig.jpg",
      useFacebookPage: false,
      source: "instagram_threads",
    },
  ],
  threadsConnected: true,
  whatsappNumbers: [
    {
      id: "12109444809",
      phone: "12109444809",
      displayNumber: "+1 210-944-4809",
      businessName: "Bizuply",
      pictureUrl: "",
      linkedToPage: true,
    },
  ],
  whatsappMode: "optional",
};

describe("AdIdentitySection", () => {
  beforeEach(() => {
    listMetaAdIdentity.mockReset();
    createMetaPageBackedInstagram.mockReset();
    refreshMetaAdAccounts.mockReset();
    listMetaAdIdentity.mockResolvedValue(assets);
    refreshMetaAdAccounts.mockResolvedValue({ pages: [] });
  });

  it("loads Meta assets, switches instagram, and keeps threads tied to that account", async () => {
    const onChange = vi.fn();
    const onWhatsAppSelect = vi.fn();
    const ad = {
      ...createDefaultAd("Leads"),
      facebookPageId: "1222199210985216",
      facebookPageName: "Bizuply",
    };
    render(
      <AdIdentitySection
        ad={ad}
        pages={[{ id: "1222199210985216", name: "Bizuply" }, { id: "222222222222222", name: "Other" }]}
        businessId="biz-a"
        objective="OUTCOME_LEADS"
        conversionLocation="Instant forms"
        whatsappPhone=""
        onChange={onChange}
        onWhatsAppSelect={onWhatsAppSelect}
      />
    );

    await waitFor(() => expect(listMetaAdIdentity).toHaveBeenCalledWith(
      "biz-a",
      "1222199210985216",
      expect.objectContaining({ objective: "OUTCOME_LEADS" })
    ));
    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          instagramAccountId: "17841400000000000",
          instagramUsername: "bizuply",
          threadsAccountId: "333444555",
          facebookPagePictureUrl: "https://cdn.example/page.jpg",
        })
      )
    );

    fireEvent.click(screen.getByTestId("ad-identity-instagram").querySelector("button")!);
    fireEvent.click(screen.getByText("metaCampaigns.adsManager.chrome.identityUseFacebookPage"));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        instagramAccountId: "17841400000000099",
        instagramUseFacebookPage: true,
        threadsAccountId: "",
      })
    );

    fireEvent.click(screen.getByTestId("ad-identity-whatsapp").querySelector("button")!);
    fireEvent.click(screen.getByText("Bizuply +1 210-944-4809"));
    expect(onWhatsAppSelect).toHaveBeenCalledWith({
      phone: "12109444809",
      displayNumber: "+1 210-944-4809",
    });
  });

  it("explains a missing threads profile and hides whatsapp for awareness", async () => {
    listMetaAdIdentity.mockResolvedValue({
      ...assets,
      threadsProfiles: [],
      threadsConnected: false,
      instagramAccounts: [assets.instagramAccounts[0]],
    });
    render(
      <AdIdentitySection
        ad={{
          ...createDefaultAd("Reach"),
          facebookPageId: "1222199210985216",
          facebookPageName: "Bizuply",
          instagramAccountId: "17841400000000000",
          instagramUsername: "bizuply",
        }}
        pages={[{ id: "1222199210985216", name: "Bizuply" }]}
        businessId="biz-a"
        objective="OUTCOME_AWARENESS"
        conversionLocation="Reach"
        onChange={vi.fn()}
      />
    );
    expect(await screen.findByTestId("ad-identity-threads-empty")).toBeTruthy();
    expect(screen.queryByTestId("ad-identity-whatsapp")).toBeNull();
  });

  it("clears the previous page identity when the facebook page changes", async () => {
    const onChange = vi.fn();
    const onWhatsAppSelect = vi.fn();
    render(
      <AdIdentitySection
        ad={{
          ...createDefaultAd("Leads"),
          facebookPageId: "1222199210985216",
          facebookPageName: "Bizuply",
          instagramAccountId: "17841400000000000",
          threadsAccountId: "333444555",
        }}
        pages={[{ id: "1222199210985216", name: "Bizuply" }, { id: "222222222222222", name: "Other" }]}
        businessId="biz-a"
        objective="OUTCOME_LEADS"
        conversionLocation="Instant forms"
        whatsappPhone="12109444809"
        onChange={onChange}
        onWhatsAppSelect={onWhatsAppSelect}
      />
    );
    await screen.findByTestId("ad-identity-page");
    fireEvent.click(screen.getByTestId("ad-identity-page").querySelector("button")!);
    fireEvent.click(screen.getByText("Other"));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        facebookPageId: "222222222222222",
        instagramAccountId: "",
        threadsAccountId: "",
      })
    );
    expect(onWhatsAppSelect).toHaveBeenCalledWith({ phone: "", displayNumber: "" });
  });

  it("refreshes assets after a Meta account change", async () => {
    const onConnectionRefresh = vi.fn();
    render(
      <AdIdentitySection
        ad={{
          ...createDefaultAd("Leads"),
          facebookPageId: "1222199210985216",
        }}
        pages={[{ id: "1222199210985216", name: "Bizuply" }]}
        businessId="biz-b"
        objective="OUTCOME_LEADS"
        onChange={vi.fn()}
        onConnectionRefresh={onConnectionRefresh}
      />
    );
    await waitFor(() => expect(listMetaAdIdentity).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByText("metaCampaigns.adsManager.chrome.identityRefresh"));
    await waitFor(() => expect(refreshMetaAdAccounts).toHaveBeenCalledWith("biz-b"));
    expect(onConnectionRefresh).toHaveBeenCalled();
    await waitFor(() => expect(listMetaAdIdentity.mock.calls.length).toBeGreaterThan(1));
  });
});
