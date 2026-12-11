import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TabBar } from "./TabBar";

describe("TabBar", () => {
  it("liste les trois onglets, le courant marqué", () => {
    const { container } = render(<TabBar current="calendriers" />);
    expect(container.innerHTML).toBe(
      '<nav class="tabbar" aria-label="Navigation principale"><ul><li><a href="#">Jour</a></li><li><a href="#calendriers" aria-current="page">Calendriers</a></li><li><a href="#ensemble">Ensemble</a></li></ul></nav>',
    );
  });

  it("l'onglet Jour se marque aussi", () => {
    render(<TabBar current="jour" />);
    expect(screen.getByRole("link", { name: "Jour" }).getAttribute("aria-current")).toBe("page");
  });

  it("un seul onglet est courant à la fois", () => {
    render(<TabBar current="ensemble" />);
    expect(screen.getAllByRole("link").filter((a) => a.getAttribute("aria-current") === "page").map((a) => a.textContent)).toEqual(["Ensemble"]);
  });
});
