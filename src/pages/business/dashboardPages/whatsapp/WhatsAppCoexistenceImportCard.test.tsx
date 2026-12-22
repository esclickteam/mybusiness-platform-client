import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import WhatsAppCoexistenceImportCard from "./WhatsAppCoexistenceImportCard";

const copy = {
  title: "Import history and contacts",
  body: "One-time Meta import.",
  contacts: "Import contacts",
  history: "Import history",
  approve: "Import selected",
  decline: "Skip import",
  note: "No new leads.",
  busy: "Importing…",
};

describe("WhatsAppCoexistenceImportCard", () => {
  it("submits the selected import", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <WhatsAppCoexistenceImportCard
        contactsStatus="pending"
        historyStatus="pending"
        copy={copy}
        onSubmit={onSubmit}
      />
    );
    fireEvent.click(screen.getByRole("checkbox", { name: copy.contacts }));
    fireEvent.click(screen.getByRole("button", { name: copy.approve }));
    await vi.waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ contacts: false, history: true });
    });
  });

  it("skips both imports", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <WhatsAppCoexistenceImportCard
        contactsStatus="pending"
        historyStatus="pending"
        copy={copy}
        onSubmit={onSubmit}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: copy.decline }));
    await vi.waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ contacts: false, history: false });
    });
  });
});
