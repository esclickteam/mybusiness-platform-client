import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

const ALLOWED_BUSINESS_ID = "6a452720016d081ad1d6e328";
/** bdika — private WhatsApp connect allowlisted alongside Managed mode. */
const BDIKA_BUSINESS_ID = "6a1c7b9c17abeea4a444f6fa";
/** The owning user's _id, which is deliberately NOT the allowlist key. */
const ALLOWED_BUSINESS_OWNER_USER_ID = "6a452720016d081ad1d6e325";
const OTHER_BUSINESS_ID = "6600000000000000000000ff";
const FUTURE_BUSINESS_ID = "77aaaaaaaaaaaaaaaaaaaaaa";

const mockUser = vi.fn();

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: mockUser() }),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "he" },
  }),
  initReactI18next: { type: "3rdParty", init: () => undefined },
}));

afterEach(() => {
  cleanup();
  vi.resetModules();
});

function NavPath() {
  const { pathname } = useLocation();
  return <div data-testid="nav-path">{pathname}</div>;
}

async function renderNav({
  user,
  urlBusinessId,
  path = "dashboard",
}: {
  user: Record<string, unknown> | null;
  urlBusinessId: string;
  path?: string;
}) {
  mockUser.mockReturnValue(user);
  const { default: BusinessWorkspaceNav } = await import(
    "./BusinessWorkspaceNav"
  );

  render(
    <MemoryRouter initialEntries={[`/business/${urlBusinessId}/${path}`]}>
      <Routes>
        <Route
          path="/business/:businessId/*"
          element={
            <>
              <BusinessWorkspaceNav />
              <NavPath />
            </>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

const navLink = (businessId: string, segment: string) =>
  document.querySelector(
    `a[href="/business/${businessId}/dashboard/${segment}"]`
  );

const whatsappLink = (businessId: string) => navLink(businessId, "whatsapp");

const metaCampaignsLink = (businessId: string) =>
  navLink(businessId, "meta-campaigns");

describe("BusinessWorkspaceNav restricted nav allowlist", () => {
  it("shows both restricted entries for the allowed business", async () => {
    await renderNav({
      user: { businessId: ALLOWED_BUSINESS_ID, role: "business" },
      urlBusinessId: ALLOWED_BUSINESS_ID,
    });

    expect(whatsappLink(ALLOWED_BUSINESS_ID)).not.toBeNull();
    expect(metaCampaignsLink(ALLOWED_BUSINESS_ID)).not.toBeNull();
  });

  it("shows WhatsApp for bdika so private Embedded Signup is reachable", async () => {
    await renderNav({
      user: { businessId: BDIKA_BUSINESS_ID, role: "business" },
      urlBusinessId: BDIKA_BUSINESS_ID,
    });

    expect(whatsappLink(BDIKA_BUSINESS_ID)).not.toBeNull();
    expect(metaCampaignsLink(BDIKA_BUSINESS_ID)).not.toBeNull();
  });

  it("hides both restricted entries for any other business", async () => {
    await renderNav({
      user: { businessId: OTHER_BUSINESS_ID, role: "business" },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(whatsappLink(OTHER_BUSINESS_ID)).toBeNull();
    expect(metaCampaignsLink(OTHER_BUSINESS_ID)).toBeNull();
  });

  it("shows WhatsApp and Meta Campaigns for a paid Business plan", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        subscriptionPlan: "monthly",
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(whatsappLink(OTHER_BUSINESS_ID)).not.toBeNull();
    expect(metaCampaignsLink(OTHER_BUSINESS_ID)).not.toBeNull();
  });

  it("hides WhatsApp and Meta Campaigns for CRM only", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        subscriptionPlan: "crm_only",
        enabledModules: ["dashboard", "crm", "billing"],
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(whatsappLink(OTHER_BUSINESS_ID)).toBeNull();
    expect(metaCampaignsLink(OTHER_BUSINESS_ID)).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "crm")).not.toBeNull();
  });

  it("shows WhatsApp and hides Meta Campaigns for the WhatsApp API plan", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        subscriptionPlan: "whatsapp_api",
        enabledModules: ["dashboard", "whatsapp", "billing"],
        activeProducts: [{ key: "whatsapp_api" }],
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(
      document.querySelector(
        `a[href="/business/${OTHER_BUSINESS_ID}/dashboard/whatsapp/overview"]`
      )
    ).not.toBeNull();
    expect(metaCampaignsLink(OTHER_BUSINESS_ID)).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "crm")).toBeNull();
  });

  it("hides both entries by default for a newly created business", async () => {
    await renderNav({
      user: { businessId: FUTURE_BUSINESS_ID, role: "business" },
      urlBusinessId: FUTURE_BUSINESS_ID,
    });

    expect(whatsappLink(FUTURE_BUSINESS_ID)).toBeNull();
    expect(metaCampaignsLink(FUTURE_BUSINESS_ID)).toBeNull();
  });

  it("does not match on the owning user's _id, only the business _id", async () => {
    await renderNav({
      user: {
        businessId: ALLOWED_BUSINESS_OWNER_USER_ID,
        role: "business",
      },
      urlBusinessId: ALLOWED_BUSINESS_OWNER_USER_ID,
    });

    expect(whatsappLink(ALLOWED_BUSINESS_OWNER_USER_ID)).toBeNull();
    expect(metaCampaignsLink(ALLOWED_BUSINESS_OWNER_USER_ID)).toBeNull();
  });

  it("hides both entries when the business cannot be resolved", async () => {
    await renderNav({ user: { role: "business" }, urlBusinessId: "" });

    expect(document.querySelector('a[href$="/dashboard/whatsapp"]')).toBeNull();
    expect(
      document.querySelector('a[href$="/dashboard/meta-campaigns"]')
    ).toBeNull();
  });

  it("does not let another business reveal either entry via the URL", async () => {
    await renderNav({
      user: { businessId: OTHER_BUSINESS_ID, role: "business" },
      urlBusinessId: ALLOWED_BUSINESS_ID,
    });

    expect(whatsappLink(ALLOWED_BUSINESS_ID)).toBeNull();
    expect(metaCampaignsLink(ALLOWED_BUSINESS_ID)).toBeNull();
  });

  it("shows both entries for an admin viewing the allowed business", async () => {
    await renderNav({
      user: { role: "admin" },
      urlBusinessId: ALLOWED_BUSINESS_ID,
    });

    expect(whatsappLink(ALLOWED_BUSINESS_ID)).not.toBeNull();
    expect(metaCampaignsLink(ALLOWED_BUSINESS_ID)).not.toBeNull();
  });

  it("hides both entries for an admin viewing another business", async () => {
    await renderNav({
      user: { role: "admin" },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(whatsappLink(OTHER_BUSINESS_ID)).toBeNull();
    expect(metaCampaignsLink(OTHER_BUSINESS_ID)).toBeNull();
  });

  it("leaves unrelated nav entries untouched for a non-allowed business", async () => {
    await renderNav({
      user: { businessId: OTHER_BUSINESS_ID, role: "business" },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(navLink(OTHER_BUSINESS_ID, "crm")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "automations")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "automations")?.getAttribute("aria-current")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "billing")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "website")).toBeNull();
    expect(screen.getAllByRole("link").length).toBeGreaterThan(4);
  });

  it("keeps the automations menu on the list while an editor is open", async () => {
    await renderNav({
      user: { businessId: OTHER_BUSINESS_ID, role: "business" },
      urlBusinessId: OTHER_BUSINESS_ID,
      path: "dashboard/automations/wf-existing",
    });

    const link = navLink(OTHER_BUSINESS_ID, "automations");
    expect(link).not.toBeNull();
    expect(link?.getAttribute("href")).toBe(
      `/business/${OTHER_BUSINESS_ID}/dashboard/automations`
    );
    expect(link?.getAttribute("aria-current")).toBeNull();
    fireEvent.click(link as Element);
    expect(screen.getByTestId("nav-path").textContent).toBe(
      `/business/${OTHER_BUSINESS_ID}/dashboard/automations`
    );
  });

  it("still respects module ACL for the allowed business", async () => {
    await renderNav({
      user: { businessId: ALLOWED_BUSINESS_ID, enabledModules: ["crm"] },
      urlBusinessId: ALLOWED_BUSINESS_ID,
    });

    expect(whatsappLink(ALLOWED_BUSINESS_ID)).toBeNull();
    expect(metaCampaignsLink(ALLOWED_BUSINESS_ID)).toBeNull();
    expect(navLink(ALLOWED_BUSINESS_ID, "crm")).not.toBeNull();
  });

  it("shows WhatsApp and Meta campaigns in a guided demo when those modules are selected", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        isGuidedDemo: true,
        enabledModules: ["dashboard", "whatsapp", "crm", "meta-campaigns"],
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(whatsappLink(OTHER_BUSINESS_ID)).not.toBeNull();
    expect(metaCampaignsLink(OTHER_BUSINESS_ID)).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "billing")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "crm")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "global-club")).toBeNull();
    expect(
      document.querySelector(`a[href="/business/${OTHER_BUSINESS_ID}"]`)
    ).toBeNull();
  });

  it("hides campaigns and website when a guided demo did not select them", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        isGuidedDemo: true,
        enabledModules: ["dashboard", "whatsapp"],
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(whatsappLink(OTHER_BUSINESS_ID)).not.toBeNull();
    expect(metaCampaignsLink(OTHER_BUSINESS_ID)).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "website")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "crm")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "global-club")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "billing")).toBeNull();
  });

  it("shows WhatsApp API and Campaigns on a showcase demo workspace", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "partner",
        isShowcaseDemo: true,
        enabledModules: ["dashboard", "crm", "automations", "website"],
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(whatsappLink(OTHER_BUSINESS_ID)).not.toBeNull();
    expect(metaCampaignsLink(OTHER_BUSINESS_ID)).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "crm")).not.toBeNull();
    expect(whatsappLink(OTHER_BUSINESS_ID)).toHaveTextContent("WhatsApp API");
    expect(metaCampaignsLink(OTHER_BUSINESS_ID)).toHaveTextContent("Meta Campaigns");
  });

  it("shows WhatsApp and hides the club for a WhatsApp-only package outside the allowlist", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        enabledModules: ["dashboard", "whatsapp"],
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(whatsappLink(OTHER_BUSINESS_ID)).not.toBeNull();
    expect(metaCampaignsLink(OTHER_BUSINESS_ID)).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "global-club")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "dashboard")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "help-center")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "crm")).toBeNull();
  });

  it("keeps the club and hides WhatsApp for a CRM-only package outside the allowlist", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        enabledModules: ["crm"],
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(whatsappLink(OTHER_BUSINESS_ID)).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "global-club")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "crm")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "help-center")).not.toBeNull();
  });

  it("keeps dashboard, WhatsApp, and help for the Evently business id even with full modules", async () => {
    const eventlyId = "6abcdba96130a8de386dfc86";
    await renderNav({
      user: {
        businessId: eventlyId,
        role: "business",
        enabledModules: null,
        securityScannerAccess: true,
      },
      urlBusinessId: eventlyId,
    });

    expect(navLink(eventlyId, "dashboard")).not.toBeNull();
    expect(whatsappLink(eventlyId)).not.toBeNull();
    expect(navLink(eventlyId, "help-center")).not.toBeNull();
    expect(navLink(eventlyId, "crm")).toBeNull();
    expect(metaCampaignsLink(eventlyId)).toBeNull();
    expect(navLink(eventlyId, "security")).toBeNull();
  });

  it("keeps dashboard, WhatsApp, and help for the Evently workspace", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        enabledModules: ["dashboard", "whatsapp"],
        whatsappOnlyWorkspace: true,
        securityScannerAccess: false,
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(navLink(OTHER_BUSINESS_ID, "dashboard")).not.toBeNull();
    expect(whatsappLink(OTHER_BUSINESS_ID)).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "help-center")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "crm")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "automations")).toBeNull();
    expect(metaCampaignsLink(OTHER_BUSINESS_ID)).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "website")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "billing")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "security")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "Bizuply")).toBeNull();
    expect(whatsappLink(OTHER_BUSINESS_ID)).toHaveTextContent("WhatsApp API");
    expect(screen.queryByText("WhatsApp")).toBeNull();
    expect(screen.queryByText("WhatsApp and campaigns")).toBeNull();
  });

  it("shows campaigns for a WhatsApp package that also includes Meta campaigns", async () => {
    const whatsappMetaBusinessId = "6abcdba96130a8de386dfc87";
    await renderNav({
      user: {
        businessId: whatsappMetaBusinessId,
        role: "business",
        enabledModules: ["dashboard", "whatsapp", "meta-campaigns"],
      },
      urlBusinessId: whatsappMetaBusinessId,
    });

    const hrefs = Array.from(document.querySelectorAll("nav a")).map((a) =>
      a.getAttribute("href")
    );
    expect(hrefs.indexOf(`/business/${whatsappMetaBusinessId}/dashboard/whatsapp`)).toBeGreaterThan(
      hrefs.indexOf(`/business/${whatsappMetaBusinessId}/dashboard/dashboard`)
    );
    expect(hrefs.indexOf(`/business/${whatsappMetaBusinessId}/dashboard/meta-campaigns`)).toBe(
      hrefs.indexOf(`/business/${whatsappMetaBusinessId}/dashboard/whatsapp`) + 1
    );
    expect(metaCampaignsLink(whatsappMetaBusinessId)).toHaveTextContent("Meta Campaigns");
    expect(whatsappLink(whatsappMetaBusinessId)).not.toBeNull();
    expect(navLink(whatsappMetaBusinessId, "crm")).toBeNull();
    expect(navLink(whatsappMetaBusinessId, "automations")).toBeNull();
    expect(navLink(whatsappMetaBusinessId, "global-club")).toBeNull();
    expect(navLink(whatsappMetaBusinessId, "website")).toBeNull();
    expect(navLink(whatsappMetaBusinessId, "security")).toBeNull();
  });

  it("shows the security scanner only when the account purchased it", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        enabledModules: null,
        securityScannerAccess: false,
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });
    expect(navLink(OTHER_BUSINESS_ID, "security")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "help-center")).not.toBeNull();

    cleanup();
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        enabledModules: null,
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });
    expect(navLink(OTHER_BUSINESS_ID, "security")).toBeNull();

    cleanup();
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        enabledModules: ["dashboard", "crm"],
        securityScannerAccess: true,
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });
    expect(navLink(OTHER_BUSINESS_ID, "security")).not.toBeNull();
  });

  it("shows campaigns when a limited package explicitly includes them", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        enabledModules: ["dashboard", "meta-campaigns"],
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(metaCampaignsLink(OTHER_BUSINESS_ID)).not.toBeNull();
    expect(whatsappLink(OTHER_BUSINESS_ID)).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "global-club")).toBeNull();
  });

  it("uses the same WhatsApp and Campaigns labels as a regular allowlisted business", async () => {
    await renderNav({
      user: { businessId: ALLOWED_BUSINESS_ID, role: "business" },
      urlBusinessId: ALLOWED_BUSINESS_ID,
    });

    expect(whatsappLink(ALLOWED_BUSINESS_ID)).toHaveTextContent("WhatsApp API");
    expect(metaCampaignsLink(ALLOWED_BUSINESS_ID)).toHaveTextContent("Meta Campaigns");
  });
});

describe("BusinessWorkspaceNav WhatsApp API portal", () => {
  const portalHrefs = () =>
    Array.from(document.querySelectorAll("nav a")).map((a) => a.getAttribute("href"));

  it("shows only the WhatsApp API sections to whatsapp_api customers", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        subscriptionPlan: "whatsapp_api",
        enabledModules: ["dashboard", "billing", "whatsapp"],
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    const wa = `/business/${OTHER_BUSINESS_ID}/dashboard/whatsapp`;
    expect(portalHrefs()).toEqual([
      `${wa}/overview`,
      `${wa}/developers`,
      `${wa}/inbox`,
      `${wa}/templates`,
      `${wa}/connection`,
      `${wa}/developers#api-keys`,
      `${wa}/billing`,
      `/business/${OTHER_BUSINESS_ID}/dashboard/help-center`,
    ]);
    for (const hidden of ["dashboard", "crm", "automations", "collab", "website", "global-club"]) {
      expect(navLink(OTHER_BUSINESS_ID, hidden)).toBeNull();
    }
    expect(navLink(OTHER_BUSINESS_ID, "help-center")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "whatsapp/inbox")).not.toBeNull();
  });

  it("keeps the regular navigation for Business Plan customers", async () => {
    await renderNav({
      user: { businessId: OTHER_BUSINESS_ID, role: "business", subscriptionPlan: "monthly" },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(navLink(OTHER_BUSINESS_ID, "dashboard")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "crm")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "whatsapp/overview")).toBeNull();
  });

  it("keeps the regular navigation for admins viewing a whatsapp_api business", async () => {
    await renderNav({
      user: { role: "admin", subscriptionPlan: "whatsapp_api" },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(navLink(OTHER_BUSINESS_ID, "dashboard")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "whatsapp/overview")).toBeNull();
  });
});

describe("BusinessWorkspaceNav retired modules", () => {
  it("hides collaborations, the business page editor, the public profile, and website building", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "admin",
        internalBizuplyWorkspace: true,
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(navLink(OTHER_BUSINESS_ID, "collab")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "build")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "Bizuply")).toBeNull();
    expect(
      document.querySelector(`a[href="/business/${OTHER_BUSINESS_ID}"]`)
    ).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "website")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "crm")).not.toBeNull();
    expect(screen.queryByText("businessNav.collaborations")).toBeNull();
    expect(screen.queryByText("businessNav.editBusinessPage")).toBeNull();
    expect(screen.queryByText("businessNav.viewPublicProfile")).toBeNull();
    expect(screen.queryByText("businessNav.buildWebsite")).toBeNull();
  });

  it("shows only the Business modules plus dashboard, billing, and help", async () => {
    await renderNav({
      user: {
        businessId: OTHER_BUSINESS_ID,
        role: "business",
        subscriptionPlan: "monthly",
        enabledModules: [
          "dashboard",
          "billing",
          "crm",
          "automations",
          "whatsapp",
          "meta-campaigns",
        ],
        automationsAccessible: true,
      },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(navLink(OTHER_BUSINESS_ID, "dashboard")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "crm")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "automations")).not.toBeNull();
    expect(whatsappLink(OTHER_BUSINESS_ID)).not.toBeNull();
    expect(metaCampaignsLink(OTHER_BUSINESS_ID)).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "billing")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "help-center")).not.toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "website")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "build")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "collab")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "global-club")).toBeNull();
    expect(navLink(OTHER_BUSINESS_ID, "security")).toBeNull();
    expect(screen.queryByText("businessNav.buildWebsite")).toBeNull();
  });

  it("hides website building for a newly opened business", async () => {
    await renderNav({
      user: { businessId: FUTURE_BUSINESS_ID, role: "business" },
      urlBusinessId: FUTURE_BUSINESS_ID,
    });

    expect(navLink(FUTURE_BUSINESS_ID, "website")).toBeNull();
    expect(screen.queryByText("businessNav.buildWebsite")).toBeNull();
    expect(navLink(FUTURE_BUSINESS_ID, "crm")).not.toBeNull();
  });

  it("hides a category title that only repeats a single screen", async () => {
    await renderNav({
      user: { businessId: OTHER_BUSINESS_ID, role: "business", enabledModules: null },
      urlBusinessId: OTHER_BUSINESS_ID,
    });

    expect(screen.queryByText("overview")).toBeNull();
    expect(screen.getByText("crm")).toBeInTheDocument();
    expect(screen.getByText("account")).toBeInTheDocument();
  });
});
