import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { Calendar } from "../lib/calendars";
import type { Entries } from "../lib/entries";
import { mood, water } from "../test/fixtures";
import { OverviewView } from "./OverviewView";

function setup(calendars: Calendar[] = [water, mood], entries: Entries = {}, today = "2026-11-03") {
  return render(<OverviewView calendars={calendars} entries={entries} today={today} />);
}

const item = (container: HTMLElement, n: number) => container.querySelector(`.overview-grid > li:nth-child(${n})`)!.outerHTML;

describe("OverviewView", () => {
  it("une ligne par calendrier dans chaque jour, et la légende", () => {
    const { container } = setup([water, mood], {
      eau: { "2026-11-01": { value: 9 }, "2026-11-02": { value: 5 } },
      humeur: { "2026-11-01": { value: "bof" } },
    });
    expect(document.title).toBe("Tous les calendriers · JourAJour");
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
    expect(container.querySelector(".page")!.innerHTML.slice(0, 380)).toMatchInlineSnapshot(`"<p class="back"><a href="#">‹ Aujourd'hui</a></p><h1 tabindex="-1">Tous les calendriers</h1><div class="month-nav"><button type="button" aria-label="Mois précédent">‹</button><h2 aria-live="polite">novembre 2026</h2><button type="button" aria-label="Mois suivant" disabled="">›</button></div><div class="month-head" aria-hidden="true"><span>L</span><span>M</span><span>M</span><sp"`);
    expect(item(container, 1)).toBe('<li aria-hidden="true"></li>');
    expect(item(container, 7)).toMatchInlineSnapshot(`"<li><a class="cell overview-cell" href="#jour/2026-11-01"><span aria-hidden="true">1</span><span class="marks" aria-hidden="true"><i class="mark tone-4" style="--hue: #1e63c6; --hue-ink: #ffffff;">9</i><i class="mark filled" style="background: rgb(240, 138, 62);"></i></span><span class="sr-only">dimanche 1 novembre : Eau 9 verres, Humeur Bof</span></a></li>"`);
    expect(item(container, 8)).toMatchInlineSnapshot(`"<li><a class="cell overview-cell" href="#jour/2026-11-02"><span aria-hidden="true">2</span><span class="marks" aria-hidden="true"><i class="mark tone-3" style="--hue: #1e63c6; --hue-ink: #ffffff;">5</i><i class="mark"></i></span><span class="sr-only">lundi 2 novembre : Eau 5 verres</span></a></li>"`);
    expect(item(container, 9)).toMatchInlineSnapshot(`"<li><a class="cell overview-cell" href="#jour/2026-11-03" aria-current="date"><span aria-hidden="true">3</span><span class="marks" aria-hidden="true"><i class="mark"></i><i class="mark"></i></span><span class="sr-only">mardi 3 novembre : rien de saisi</span></a></li>"`);
    expect(item(container, 10)).toMatchInlineSnapshot(`"<li><span class="cell overview-cell future"><span aria-hidden="true">4</span><span class="sr-only">mercredi 4 novembre</span></span></li>"`);
    expect(container.querySelector(".legend")!.outerHTML).toMatchInlineSnapshot(`"<ul class="legend" aria-label="Calendriers, dans l'ordre des lignes"><li><span class="dot" style="background: rgb(30, 99, 198);" aria-hidden="true"></span>Eau</li><li><span class="dot" style="background: rgb(242, 194, 48);" aria-hidden="true"></span>Humeur</li></ul>"`);
  });

  it("change de mois sans dépasser le mois courant", async () => {
    setup();
    const next = screen.getByRole("button", { name: "Mois suivant" });
    expect(next).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Mois précédent" }));
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("octobre 2026");
    expect(screen.getAllByRole("link", { name: /octobre/ })).toHaveLength(31);
    expect(next).toBeEnabled();
    await userEvent.click(next);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("novembre 2026");
  });

  it("le même mois de l'année précédente n'est pas le mois courant", async () => {
    setup();
    for (let i = 0; i < 12; i++) await userEvent.click(screen.getByRole("button", { name: "Mois précédent" }));
    expect(screen.getByRole("button", { name: "Mois suivant" })).toBeEnabled();
  });

  it("un chiffre sur une échelle de palette prend la teinte de sa tranche", () => {
    const scaled = { ...water, scale: { palette: "feu", min: 0, max: 9 } };
    const { container } = setup([scaled], { eau: { "2026-11-01": { value: 9 } } });
    expect(container.querySelector(".overview-grid > li:nth-child(7) .marks")!.innerHTML).toBe(
      '<i class="mark tone-4" style="--hue: #c62828; --hue-ink: #ffffff;">9</i>',
    );
  });

  it("sans calendrier, les jours sont vides", () => {
    const { container } = setup([]);
    expect(item(container, 7)).toMatchInlineSnapshot(`"<li><a class="cell overview-cell" href="#jour/2026-11-01"><span aria-hidden="true">1</span><span class="marks" aria-hidden="true"></span><span class="sr-only">dimanche 1 novembre : rien de saisi</span></a></li>"`);
  });
});
