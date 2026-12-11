import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Calendar } from "../lib/calendars";
import type { Entries } from "../lib/entries";
import { mood, sleep, water } from "../test/fixtures";
import { YearOverview } from "./YearOverview";

function setup(calendar: Calendar, entries: Entries = {}, year = 2026, today = "2026-11-03") {
  const onOpenMonth = vi.fn();
  const view = render(<YearOverview calendar={calendar} entries={entries} today={today} year={year} onOpenMonth={onOpenMonth} />);
  return { onOpenMonth, ...view };
}

const days = (container: HTMLElement, month: number) =>
  [...container.querySelectorAll(`.year-grid > li:nth-child(${month}) .mini-grid > span`)].map((day) => day.outerHTML);

describe("YearOverview", () => {
  it("douze mois, ceux après le mois courant désactivés", () => {
    const { container } = setup(water, { eau: { "2026-11-01": { value: 8 }, "2026-11-02": { value: 3 }, "2026-10-05": { value: 1 } } });
    expect(container.firstElementChild!.hasAttribute("style")).toBe(false);
    expect(screen.getAllByRole("button").map((b) => [b.getAttribute("aria-label"), (b as HTMLButtonElement).disabled])).toEqual([
      ["janvier 2026 : 0 j saisis", false],
      ["février 2026 : 0 j saisis", false],
      ["mars 2026 : 0 j saisis", false],
      ["avril 2026 : 0 j saisis", false],
      ["mai 2026 : 0 j saisis", false],
      ["juin 2026 : 0 j saisis", false],
      ["juillet 2026 : 0 j saisis", false],
      ["août 2026 : 0 j saisis", false],
      ["septembre 2026 : 0 j saisis", false],
      ["octobre 2026 : 1 j saisis", false],
      ["novembre 2026 : 2 j saisis", false],
      ["décembre 2026 : 0 j saisis", true],
    ]);
    const head = '<button type="button" class="mini-month" aria-label="novembre 2026 : 2 j saisis"><span class="mini-title" aria-hidden="true">novembre</span><span class="mini-grid" aria-hidden="true">';
    expect(container.querySelector(".year-grid > li:nth-child(11)")!.innerHTML.slice(0, head.length)).toBe(head);
    // Novembre 2026 commence un dimanche : six cases vides, puis les jours.
    expect(days(container, 11).slice(0, 10)).toEqual([
      "<span></span>",
      "<span></span>",
      "<span></span>",
      "<span></span>",
      "<span></span>",
      "<span></span>",
      '<span class="mini-day reached level-4" style="--hue: #37474f; --hue-ink: #ffffff;"></span>',
      '<span class="mini-day level-2" style="--hue: #37474f; --hue-ink: #ffffff;"></span>',
      '<span class="mini-day today"></span>',
      '<span class="mini-day future"></span>',
    ]);
    expect(days(container, 10)[3]).toBe('<span class="mini-day"></span>');
    expect(days(container, 10)[7]).toBe('<span class="mini-day level-1" style="--hue: #37474f; --hue-ink: #ffffff;"></span>');
  });

  it("un jour à l'objectif porte la classe reached ; pas sous l'objectif, sans objectif, ni en couleurs", () => {
    const { container } = setup(water, { eau: { "2026-10-01": { value: 8 }, "2026-10-02": { value: 7 } } });
    const octobre = days(container, 10);
    expect(octobre[3]).toContain("mini-day reached ");
    expect(octobre[4]).not.toContain("reached");
    const free = setup(sleep, { sommeil: { "2026-10-01": { value: 99 } } });
    expect(days(free.container, 10).join("")).not.toContain("reached");
    const colors = setup(mood, { humeur: { "2026-10-01": { value: "bien" } } });
    expect(days(colors.container, 10).join("")).not.toContain("reached");
  });

  it("sans objectif, l'intensité se mesure au plus grand chiffre de l'année", () => {
    const { container } = setup(sleep, { sommeil: { "2026-01-01": { value: 8 }, "2026-01-02": { value: 4 }, "2025-12-31": { value: 80 } } });
    expect(days(container, 1).slice(3, 5)).toEqual(['<span class="mini-day level-4" style="--hue: #37474f; --hue-ink: #ffffff;"></span>', '<span class="mini-day level-2" style="--hue: #37474f; --hue-ink: #ffffff;"></span>']);
  });

  it("sur une échelle de palette, un chiffre prend la teinte pleine de sa tranche", () => {
    const scaled = { ...water, scale: { palette: "feu", min: 0, max: 9 } };
    const { container } = setup(scaled, { eau: { "2026-11-01": { value: 1 }, "2026-11-02": { value: 9 } } });
    expect(days(container, 11).slice(6, 8)).toEqual([
      '<span class="mini-day level-4" style="--hue: #2e7d32; --hue-ink: #ffffff;"></span>',
      '<span class="mini-day reached level-4" style="--hue: #c62828; --hue-ink: #ffffff;"></span>',
    ]);
  });

  it("un jour en couleurs prend la teinte choisie", () => {
    const { container } = setup(mood, { humeur: { "2026-11-03": { value: "bof" } } });
    expect(days(container, 11)[8]).toBe('<span class="mini-day today" style="background: rgb(240, 138, 62);"></span>');
  });

  it("une année passée est entièrement ouverte, et un mois s'ouvre", async () => {
    const { onOpenMonth } = setup(water, {}, 2025);
    expect(screen.getAllByRole("button").filter((b) => (b as HTMLButtonElement).disabled)).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "mars 2025 : 0 j saisis" }));
    expect(onOpenMonth).toHaveBeenCalledWith({ year: 2025, month: 3 });
  });
});
