import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Calendar } from "../lib/calendars";
import type { Entries } from "../lib/entries";
import { mood, sleep, water } from "../test/fixtures";
import { MonthView } from "./MonthView";

function setup(calendar: Calendar = water, entries: Entries = {}, today = "2026-11-03") {
  const onEntriesChange = vi.fn();
  const view = render(<MonthView calendar={calendar} entries={entries} today={today} onEntriesChange={onEntriesChange} />);
  return { onEntriesChange, ...view };
}

const cell = (name: RegExp) => within(screen.getByRole("list", { name: "" }) ?? document.body).getByRole("button", { name });

describe("MonthView — chiffre", () => {
  it("affiche le mois, les cases et le bilan", () => {
    const { container } = setup(water, { eau: { "2026-11-01": { value: 9 }, "2026-11-02": { value: 5 }, "2026-10-31": { value: 100 } } });
    expect(container.innerHTML).toMatchInlineSnapshot(`"<main class="page"><p class="back"><a href="#">‹ Aujourd'hui</a><a class="button" href="#calendrier/eau/modifier">Modifier</a></p><h1 tabindex="-1">Eau</h1><div class="segmented" role="group" aria-label="Affichage"><button type="button" aria-pressed="true">Mois</button><button type="button" aria-pressed="false">Année</button></div><div class="month-nav"><button type="button" aria-label="Mois précédent">‹</button><h2 aria-live="polite">novembre 2026</h2><button type="button" aria-label="Mois suivant" disabled="">›</button></div><div class="month-head" aria-hidden="true"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div><ol class="month-grid"><li aria-hidden="true"></li><li aria-hidden="true"></li><li aria-hidden="true"></li><li aria-hidden="true"></li><li aria-hidden="true"></li><li aria-hidden="true"></li><li><button type="button" class="cell filled tone-4" style="--hue: #37474f; --hue-ink: #ffffff;" title="Saisir ce jour"><span aria-hidden="true">1</span><i class="goal-mark" aria-hidden="true">✓</i><b aria-hidden="true">9</b><span class="sr-only">dimanche 1 novembre : 9 verres, objectif atteint</span></button></li><li><button type="button" class="cell filled tone-3" style="--hue: #37474f; --hue-ink: #ffffff;" title="Saisir ce jour"><span aria-hidden="true">2</span><b aria-hidden="true">5</b><span class="sr-only">lundi 2 novembre : 5 verres</span></button></li><li><button type="button" class="cell" title="Saisir ce jour" aria-current="date"><span aria-hidden="true">3</span><b aria-hidden="true"></b><span class="sr-only">mardi 3 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">4</span><b aria-hidden="true"></b><span class="sr-only">mercredi 4 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">5</span><b aria-hidden="true"></b><span class="sr-only">jeudi 5 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">6</span><b aria-hidden="true"></b><span class="sr-only">vendredi 6 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">7</span><b aria-hidden="true"></b><span class="sr-only">samedi 7 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">8</span><b aria-hidden="true"></b><span class="sr-only">dimanche 8 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">9</span><b aria-hidden="true"></b><span class="sr-only">lundi 9 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">10</span><b aria-hidden="true"></b><span class="sr-only">mardi 10 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">11</span><b aria-hidden="true"></b><span class="sr-only">mercredi 11 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">12</span><b aria-hidden="true"></b><span class="sr-only">jeudi 12 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">13</span><b aria-hidden="true"></b><span class="sr-only">vendredi 13 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">14</span><b aria-hidden="true"></b><span class="sr-only">samedi 14 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">15</span><b aria-hidden="true"></b><span class="sr-only">dimanche 15 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">16</span><b aria-hidden="true"></b><span class="sr-only">lundi 16 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">17</span><b aria-hidden="true"></b><span class="sr-only">mardi 17 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">18</span><b aria-hidden="true"></b><span class="sr-only">mercredi 18 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">19</span><b aria-hidden="true"></b><span class="sr-only">jeudi 19 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">20</span><b aria-hidden="true"></b><span class="sr-only">vendredi 20 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">21</span><b aria-hidden="true"></b><span class="sr-only">samedi 21 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">22</span><b aria-hidden="true"></b><span class="sr-only">dimanche 22 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">23</span><b aria-hidden="true"></b><span class="sr-only">lundi 23 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">24</span><b aria-hidden="true"></b><span class="sr-only">mardi 24 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">25</span><b aria-hidden="true"></b><span class="sr-only">mercredi 25 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">26</span><b aria-hidden="true"></b><span class="sr-only">jeudi 26 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">27</span><b aria-hidden="true"></b><span class="sr-only">vendredi 27 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">28</span><b aria-hidden="true"></b><span class="sr-only">samedi 28 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">29</span><b aria-hidden="true"></b><span class="sr-only">dimanche 29 novembre : non saisi</span></button></li><li><button type="button" class="cell" disabled="" title="Saisir ce jour"><span aria-hidden="true">30</span><b aria-hidden="true"></b><span class="sr-only">lundi 30 novembre : non saisi</span></button></li></ol><dl class="stats"><div><dt>Total</dt><dd>14</dd></div><div><dt>Moyenne</dt><dd>7</dd></div><div><dt>Jours saisis</dt><dd>2</dd></div><div><dt>Objectif atteint</dt><dd>1 j sur 2</dd></div></dl></main>"`);
    expect(document.title).toBe("Eau · JourAJour");
  });

  it("un jour à l'objectif porte un ✓ et l'annonce, sans changer de couleur", () => {
    const { container } = setup(water, { eau: { "2026-11-01": { value: 8 }, "2026-11-02": { value: 7 } } });
    const reached = container.querySelector(".month-grid li:nth-child(7) button")!;
    const missed = container.querySelector(".month-grid li:nth-child(8) button")!;
    expect(reached.querySelector(".goal-mark")!.textContent).toBe("✓");
    expect(reached.querySelector(".sr-only")!.textContent).toBe("dimanche 1 novembre : 8 verres, objectif atteint");
    expect(missed.querySelector(".goal-mark")).toBeNull();
    expect(missed.querySelector(".sr-only")!.textContent).toBe("lundi 2 novembre : 7 verres");
    expect(reached.getAttribute("style")).toBe("--hue: #37474f; --hue-ink: #ffffff;");
  });

  it("sur une échelle de palette, chaque case prend la teinte de sa tranche", () => {
    const scaled = { ...water, scale: { palette: "feu", min: 0, max: 9 } };
    const { container } = setup(scaled, { eau: { "2026-11-01": { value: 4 } } });
    expect(container.querySelector(".month-grid li:nth-child(7) button")!.outerHTML.slice(0, 92)).toBe(
      '<button type="button" class="cell filled tone-4" style="--hue: #f2c230; --hue-ink: #171a2b;"',
    );
  });

  it("une échelle de palette a sa clé sous le bilan : une ligne par teinte, avec l'unité quand il y en a une", () => {
    const scaled = { ...water, scale: { palette: "feu", min: 0, max: 9 } };
    const { container } = setup(scaled);
    expect(container.querySelector(".scale-key")!.outerHTML).toMatchInlineSnapshot(`"<ul class="legend scale-key" aria-label="Couleurs selon la valeur"><li><span class="swatch" style="background: rgb(46, 125, 50);" aria-hidden="true"></span>moins de 3 verres</li><li><span class="swatch" style="background: rgb(242, 194, 48);" aria-hidden="true"></span>3 à 6 verres</li><li><span class="swatch" style="background: rgb(198, 40, 40);" aria-hidden="true"></span>6 verres et plus</li></ul>"`);
    expect(container.querySelector(".stats + .scale-key")).not.toBeNull();
    container.remove();
    const unitless = setup({ ...sleep, scale: { palette: "feu", min: 0, max: 9 } });
    expect([...unitless.container.querySelectorAll(".scale-key li")].map((li) => li.textContent)).toEqual(["moins de 3", "3 à 6", "6 et plus"]);
  });

  it("sans échelle, pas de clé", () => {
    const { container } = setup(water);
    expect(container.querySelector(".scale-key")).toBeNull();
  });

  it("sans unité ni objectif, et sans saisie", () => {
    const { container } = setup(sleep, { sommeil: { "2026-11-02": { value: 7.5 } } });
    expect(container.querySelector(".month-grid li:nth-child(8)")!.innerHTML).toMatchInlineSnapshot(`"<button type="button" class="cell filled tone-4" style="--hue: #37474f; --hue-ink: #ffffff;" title="Saisir ce jour"><span aria-hidden="true">2</span><b aria-hidden="true">7,5</b><span class="sr-only">lundi 2 novembre : 7,5</span></button>"`);
    expect(container.querySelector(".stats")!.outerHTML).toMatchInlineSnapshot(`"<dl class="stats"><div><dt>Total</dt><dd>7,5</dd></div><div><dt>Moyenne</dt><dd>7,5</dd></div><div><dt>Jours saisis</dt><dd>1</dd></div></dl>"`);
    const empty = setup(sleep, {}, "2026-12-02");
    expect(empty.container.querySelector(".stats")!.outerHTML).toMatchInlineSnapshot(`"<dl class="stats"><div><dt>Total</dt><dd>0,0</dd></div><div><dt>Moyenne</dt><dd>—</dd></div><div><dt>Jours saisis</dt><dd>0</dd></div></dl>"`);
  });

  it("change de mois sans dépasser le mois courant", async () => {
    setup();
    const next = screen.getByRole("button", { name: "Mois suivant" });
    expect(next).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Mois précédent" }));
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("octobre 2026");
    expect(screen.getAllByRole("button", { name: /octobre/ })).toHaveLength(31);
    expect(next).toBeEnabled();
    await userEvent.click(next);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("novembre 2026");
  });

  it("le même mois de l'année précédente n'est pas le mois courant", async () => {
    setup();
    for (let i = 0; i < 12; i++) await userEvent.click(screen.getByRole("button", { name: "Mois précédent" }));
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("novembre 2025");
    expect(screen.getByRole("button", { name: "Mois suivant" })).toBeEnabled();
  });

  it("saisit un jour passé, puis l'efface", async () => {
    const { onEntriesChange } = setup(water, { eau: { "2026-11-01": { value: 9 } } });
    await userEvent.click(cell(/^lundi 2 novembre/));
    await userEvent.type(screen.getByLabelText("Valeur (verres)"), "11");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onEntriesChange).toHaveBeenLastCalledWith({ eau: { "2026-11-01": { value: 9 }, "2026-11-02": { value: 11 } } });
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(cell(/^dimanche 1 novembre/));
    expect(within(screen.getByRole("dialog")).getByRole("heading").textContent).toBe("Dimanche 1 novembre");
    await userEvent.click(screen.getByRole("button", { name: "Effacer" }));
    expect(onEntriesChange).toHaveBeenLastCalledWith({ eau: {} });
    await userEvent.click(cell(/^lundi 2 novembre/));
    await userEvent.click(screen.getByRole("button", { name: "Annuler" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("MonthView — couleurs", () => {
  it("colore les cases et compte les jours par couleur", () => {
    const { container } = setup(mood, { humeur: { "2026-11-01": { value: "bof" }, "2026-11-02": { value: "bien" }, "2026-11-03": { value: "bien" } } });
    expect(container.querySelector(".month-grid li:nth-child(7)")!.innerHTML).toMatchInlineSnapshot(`"<button type="button" class="cell filled" style="background: rgb(240, 138, 62); color: rgb(23, 26, 43);" title="Saisir ce jour"><span aria-hidden="true">1</span><b aria-hidden="true"></b><span class="sr-only">dimanche 1 novembre : Bof</span></button>"`);
    expect(container.querySelector(".legend")!.outerHTML).toMatchInlineSnapshot(`"<ul class="legend" aria-label="Jours par couleur"><li><span class="swatch" style="background: rgb(46, 125, 50);" aria-hidden="true"></span>Bien : 2 j</li><li><span class="swatch" style="background: rgb(240, 138, 62);" aria-hidden="true"></span>Bof : 1 j</li></ul>"`);
  });
});

describe("MonthView — année", () => {
  it("passe à l'année, avec le bilan de l'année, puis revient au mois", async () => {
    const { container } = setup(water, { eau: { "2026-01-05": { value: 4 }, "2026-11-01": { value: 9 }, "2025-12-31": { value: 100 } } });
    expect(container.querySelector(".segmented")!.outerHTML).toBe(
      '<div class="segmented" role="group" aria-label="Affichage"><button type="button" aria-pressed="true">Mois</button><button type="button" aria-pressed="false">Année</button></div>',
    );
    await userEvent.click(screen.getByRole("button", { name: "Année" }));
    expect(screen.getByRole("button", { name: "Année" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Mois" }).getAttribute("aria-pressed")).toBe("false");
    expect(container.querySelector(".month-nav")!.outerHTML).toBe(
      '<div class="month-nav"><button type="button" aria-label="Année précédente">‹</button><h2 aria-live="polite">2026</h2><button type="button" aria-label="Année suivante" disabled="">›</button></div>',
    );
    expect(container.querySelector(".month-grid")).toBeNull();
    expect(screen.getAllByRole("button", { name: /2026 : / })).toHaveLength(12);
    expect(container.querySelector(".stats")!.textContent).toBe("Total13Moyenne7Jours saisis2Objectif atteint1 j sur 2");
    await userEvent.click(screen.getByRole("button", { name: "Mois" }));
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("novembre 2026");
    expect(container.querySelector(".year-grid")).toBeNull();
  });

  it("la clé des petites cases explique le point, le cadre et le pointillé ; sans objectif, pas de point ; absente du mois", async () => {
    const { container } = setup(water);
    expect(container.querySelector(".year-key")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Année" }));
    expect(container.querySelector(".year-key")!.outerHTML).toBe(
      '<ul class="legend year-key" aria-label="Repères des petites cases"><li><span class="mini-day reached key-mini" aria-hidden="true"></span>objectif atteint</li><li><span class="mini-day key-mini" aria-hidden="true"></span>non saisi</li><li><span class="mini-day today key-mini" aria-hidden="true"></span>aujourd\'hui</li><li><span class="mini-day future key-mini" aria-hidden="true"></span>à venir</li></ul>',
    );
    await userEvent.click(screen.getByRole("button", { name: "Mois" }));
    expect(container.querySelector(".year-key")).toBeNull();
  });

  it("sans objectif ou pour des couleurs, la clé n'a pas le point", async () => {
    const view = setup({ ...water, goal: null });
    await userEvent.click(screen.getByRole("button", { name: "Année" }));
    expect(view.container.querySelector(".year-key")!.textContent).toBe("non saisiaujourd'huià venir");
    view.unmount();
    const colours = setup(mood);
    await userEvent.click(screen.getByRole("button", { name: "Année" }));
    expect(colours.container.querySelector(".year-key")!.textContent).toBe("non saisiaujourd'huià venir");
  });

  it("change d'année sans dépasser le mois courant, et ouvre un mois", async () => {
    setup(mood, { humeur: { "2025-03-01": { value: "bien" } } });
    await userEvent.click(screen.getByRole("button", { name: "Mois précédent" }));
    await userEvent.click(screen.getByRole("button", { name: "Année" }));
    await userEvent.click(screen.getByRole("button", { name: "Année précédente" }));
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("2025");
    expect(screen.getByRole("list", { name: "Jours par couleur" }).textContent).toBe("Bien : 1 jBof : 0 j");
    await userEvent.click(screen.getByRole("button", { name: "Année suivante" }));
    // Octobre 2025 + 1 an = octobre 2026, avant le mois courant : gardé tel quel.
    await userEvent.click(screen.getByRole("button", { name: "Mois" }));
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("octobre 2026");
    await userEvent.click(screen.getByRole("button", { name: "Année" }));
    await userEvent.click(screen.getByRole("button", { name: "Année précédente" }));
    await userEvent.click(screen.getByRole("button", { name: "mars 2025 : 1 j saisis" }));
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("mars 2025");
    expect(screen.getByRole("button", { name: "Mois" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("avancer d'un an s'arrête au mois courant", async () => {
    setup(water, {}, "2026-03-10");
    await userEvent.click(screen.getByRole("button", { name: "Année" }));
    await userEvent.click(screen.getByRole("button", { name: "Année précédente" }));
    await userEvent.click(screen.getByRole("button", { name: "décembre 2025 : 0 j saisis" }));
    await userEvent.click(screen.getByRole("button", { name: "Année" }));
    await userEvent.click(screen.getByRole("button", { name: "Année suivante" }));
    await userEvent.click(screen.getByRole("button", { name: "Mois" }));
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("mars 2026");
  });
});

