import { describe, expect, it } from "vitest";
import { createDefaultAdsManagerState } from "./adsManagerDefaults";
import { buildPublishPayloadFromAdsManager } from "./buildPublishPayload";
import { buildEditorDraft, stateFromSavedDraft } from "./editorDraft";
import { buildAdUpdateFromDiff, buildAdSetUpdateFromDiff } from "./adsManagerEditPayloads";
import { diffAdsManagerState } from "./adsManagerDiff";
import {
  previewIdentityForFormat,
  publishableMetaActorId,
  whatsappIdentityMode,
} from "./adIdentity";

describe("ad identity", () => {
  it("keeps only numeric actor ids", () => {
    expect(publishableMetaActorId("ig_1")).toBe("");
    expect(publishableMetaActorId("17841400000000000")).toBe("17841400000000000");
  });

  it("shows whatsapp for messaging objectives and hides it for awareness", () => {
    expect(whatsappIdentityMode("OUTCOME_LEADS", "WhatsApp")).toBe("required");
    expect(whatsappIdentityMode("OUTCOME_LEADS", "Instant forms")).toBe("optional");
    expect(whatsappIdentityMode("OUTCOME_AWARENESS", "Reach")).toBe("hidden");
  });

  it("saves and restores the selected identity ids", () => {
    const state = createDefaultAdsManagerState();
    state.ads[0] = {
      ...state.ads[0],
      facebookPageId: "1222199210985216",
      facebookPageName: "Bizuply",
      facebookPagePictureUrl: "https://cdn.example/page.jpg",
      instagramAccountId: "17841400000000000",
      instagramUsername: "bizuply",
      instagramProfilePictureUrl: "https://cdn.example/ig.jpg",
      threadsAccountId: "333444555",
      useInstagramForThreads: true,
    };
    const restored = stateFromSavedDraft(buildEditorDraft(state));
    expect(restored.ads[0].instagramAccountId).toBe("17841400000000000");
    expect(restored.ads[0].instagramUsername).toBe("bizuply");
    expect(restored.ads[0].threadsAccountId).toBe("333444555");
    expect(restored.ads[0].facebookPagePictureUrl).toBe("https://cdn.example/page.jpg");
  });

  it("drops placeholder instagram ids from the publish payload and sends real ones", () => {
    const state = createDefaultAdsManagerState();
    state.ads[0].facebookPageId = "1222199210985216";
    state.ads[0].instagramAccountId = "ig_1";
    state.ads[0].threadsAccountId = "333444555";
    state.ads[0].primaryText = "Hello";
    state.ads[0].headline = "Hi";
    state.ads[0].websiteUrl = "https://example.com";
    expect(buildPublishPayloadFromAdsManager(state).instagramUserId).toBeUndefined();
    expect(buildPublishPayloadFromAdsManager(state).threadsUserId).toBeUndefined();

    state.ads[0].instagramAccountId = "17841400000000000";
    const publish = buildPublishPayloadFromAdsManager(state);
    expect(publish.instagramUserId).toBe("17841400000000000");
    expect(publish.threadsUserId).toBe("333444555");
    expect(publish.whatsappPhone).toBeUndefined();
  });

  it("sends the whatsapp number only for a whatsapp destination", () => {
    const state = createDefaultAdsManagerState();
    state.campaign.objective = "OUTCOME_LEADS";
    state.adSets[0].conversionLocation = "WhatsApp";
    state.adSets[0].whatsappPhone = "12109444809";
    state.adSets[0].facebookPageId = "1222199210985216";
    state.ads[0].facebookPageId = "1222199210985216";
    state.ads[0].primaryText = "Hello";
    state.ads[0].headline = "Hi";
    expect(buildPublishPayloadFromAdsManager(state).whatsappPhone).toBe("12109444809");
  });

  it("includes threads and whatsapp when an existing ad is edited", () => {
    const before = createDefaultAdsManagerState();
    const after = createDefaultAdsManagerState();
    before.ads[0].facebookPageId = "1222199210985216";
    after.ads[0].facebookPageId = "1222199210985216";
    after.ads[0].instagramAccountId = "17841400000000000";
    after.ads[0].threadsAccountId = "333444555";
    after.adSets[0].conversionLocation = "WhatsApp";
    after.adSets[0].facebookPageId = "1222199210985216";
    after.adSets[0].whatsappPhone = "12109444809";
    const changes = diffAdsManagerState(before, after);
    const adPatch = buildAdUpdateFromDiff(after.ads[0], changes);
    expect(adPatch?.instagramUserId).toBe("17841400000000000");
    expect(adPatch?.threadsUserId).toBe("333444555");
    const adSetPatch = buildAdSetUpdateFromDiff(after.adSets[0], after.campaign, changes);
    expect(adSetPatch?.whatsappPhone).toBe("12109444809");
    expect(adSetPatch?.destinationType).toBe("WHATSAPP");
  });

  it("uses the instagram profile on instagram and threads previews", () => {
    const ad = {
      ...createDefaultAdsManagerState().ads[0],
      facebookPageName: "Bizuply",
      facebookPagePictureUrl: "https://cdn.example/page.jpg",
      instagramAccountId: "17841400000000000",
      instagramUsername: "bizuply",
      instagramProfilePictureUrl: "https://cdn.example/ig.jpg",
      threadsAccountId: "333444555",
    };
    expect(previewIdentityForFormat("DESKTOP_FEED_STANDARD", ad, "Page").name).toBe("Bizuply");
    expect(previewIdentityForFormat("DESKTOP_FEED_STANDARD", ad, "Page").avatarUrl).toContain("page.jpg");
    expect(previewIdentityForFormat("INSTAGRAM_STANDARD", ad, "Page")).toEqual({
      name: "@bizuply",
      avatarUrl: "https://cdn.example/ig.jpg",
    });
    expect(previewIdentityForFormat("THREADS_STREAM", ad, "Page").name).toBe("@bizuply");
    const pageOnly = { ...ad, instagramAccountId: "", threadsAccountId: "" };
    expect(previewIdentityForFormat("INSTAGRAM_STANDARD", pageOnly, "Page").name).toBe("Bizuply");
  });
});
