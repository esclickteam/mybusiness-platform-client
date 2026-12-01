import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import AcademyWorkspace from "./AcademyWorkspace";

function renderAt(path: string) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <AcademyWorkspace fixture />
      </MemoryRouter>
    </HelmetProvider>,
  );
}

describe("closed academy workspace", () => {
  it("keeps the owner preview in Hebrew and states that prices are unset", () => {
    renderAt("/dev/academy-preview");
    expect(screen.getByRole("heading", { name: "Bizuply Academy" })).toBeTruthy();
    expect(screen.getByText(/אין חשיפה ציבורית/)).toBeTruthy();
    expect(screen.getByText(/לא נקבעו/)).toBeTruthy();
    expect(screen.getByText(/אינו מודל בתשלום/)).toBeTruthy();
    expect(document.querySelector(".academy-app")?.getAttribute("dir")).toBe("rtl");
    expect(document.querySelector(".academy-app")?.getAttribute("data-robots")).toBe("noindex");
  });

  it("switches the shell to Spanish and does not invent a published course", () => {
    renderAt("/dev/academy-preview/study");
    fireEvent.click(screen.getByRole("button", { name: "Español" }));
    expect(screen.getByText(/Todavía no hay lecciones publicadas/)).toBeTruthy();
    expect(document.querySelector(".academy-app")?.getAttribute("dir")).toBe("ltr");
  });
});
