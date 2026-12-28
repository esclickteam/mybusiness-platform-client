import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import i18n from "../../../../i18n/i18n";
import MetaLeadAdsIntegration from "./MetaLeadAdsIntegration";

const apiGet = vi.fn();
const apiPost = vi.fn();

vi.mock("@api", () => ({
  default: {
    get: (...args: unknown[]) => apiGet(...args),
    post: (...args: unknown[]) => apiPost(...args),
  },
}));

const page = { id: "111", name: "Beauty Studio" };
const connectedPage = { pageId: "111", pageName: "Beauty Studio" };
const forms = [
  { id: "f1", name: "Spring offer" },
  { id: "f2", name: "Summer offer" },
];

function pendingStatus(extra: Record<string, unknown> = {}) {
  return {
    success: true,
    metaAccountConnected: true,
    connectedPage: null,
    pages: [page],
    intake: {
      metaConnected: true,
      leadAdsConnected: false,
      permissions: { ok: true, missing: [] },
      webhook: { status: "not_subscribed" },
    },
    ...extra,
  };
}

function renderWizard() {
  return render(
    <MemoryRouter>
      <MetaLeadAdsIntegration businessId="biz-1" />
    </MemoryRouter>
  );
}

describe("MetaLeadAdsIntegration", () => {
  beforeEach(async () => {
    apiGet.mockReset();
    apiPost.mockReset();
    await i18n.changeLanguage("en");
  });

  it("connects the only approved Page and selects a lead form", async () => {
    let status: Record<string, unknown> = pendingStatus();
    apiGet.mockImplementation(async () => ({ data: status }));
    apiPost.mockImplementation(async (url: string) => {
      if (url === "/meta-leads/connect-page") {
        status = pendingStatus({
          connectedPage,
          connectedPageId: "111",
          forms,
          intake: { ...pendingStatus().intake, leadAdsConnected: true },
        });
        return { data: { success: true, connectedPage, forms, selectedForm: null, selectedForms: [] } };
      }
      const selectedForm = { formId: "f1", formName: "Spring offer" };
      status = {
        ...status,
        selectedForm,
        selectedForms: [selectedForm],
        selectedLeadFormId: "f1",
        intake: {
          metaConnected: true,
          leadAdsConnected: true,
          permissions: { ok: true, missing: [] },
          webhook: { status: "subscribed" },
        },
      };
      return { data: { success: true, selectedForm, selectedForms: [selectedForm] } };
    });

    renderWizard();
    expect(await screen.findByText("Account connected · choose a Page")).toBeTruthy();
    expect(
      screen.getByText("Will be registered automatically after you choose a lead form")
    ).toBeTruthy();
    expect((screen.getByRole("combobox") as HTMLSelectElement).value).toBe("111");

    fireEvent.click(screen.getByRole("button", { name: "Connect Page" }));
    expect(await screen.findByText("Spring offer")).toBeTruthy();
    expect(apiPost).toHaveBeenCalledWith(
      "/meta-leads/connect-page",
      { pageId: "111" },
      { params: { businessId: "biz-1" } }
    );

    fireEvent.click(screen.getAllByRole("button", { name: "Select form" })[0]);
    await waitFor(() => expect(screen.getByText("Connected")).toBeTruthy());
    expect(apiPost.mock.calls[1][0]).toBe("/meta-leads/select-form");
  });

  it("explains an empty Page list", async () => {
    apiGet.mockResolvedValue({ data: pendingStatus({ pages: [] }) });
    renderWizard();
    expect(await screen.findByTestId("meta-lead-no-pages")).toBeTruthy();
  });

  it("shows the Meta error when Pages cannot be loaded", async () => {
    apiGet.mockResolvedValue({
      data: pendingStatus({ pages: [], pagesError: "(#10) Missing permission" }),
    });
    renderWizard();
    expect((await screen.findByTestId("meta-lead-pages-error")).textContent).toContain(
      "(#10) Missing permission"
    );
  });
});
