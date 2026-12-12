import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import type { Calendar } from "../lib/calendars";
import type { Entries } from "../lib/entries";
import { mood, water } from "../test/fixtures";
import { OverviewView } from "./OverviewView";

/** La vue, avec l'état « valeurs » que l'application garde pour elle (masquées au départ). */
function Harness({ calendars, entries, today, initial, onChange }: { calendars: Calendar[]; entries: Entries; today: string; initial: boolean; onChange: (show: boolean) => void }) {
  const [show, setShow] = useState(initial);
  return (
    <OverviewView
      calendars={calendars}
      entries={entries}
      today={today}
      showValues={show}
      onCreate={vi.fn()}
      onShowValuesChange={(next) => {
        setShow(next);
        onChange(next);
      }}
    />
  );
}

function setup(calendars: Calendar[] = [water, mood], entries: Entries = {}, today = "2026-11-03", initial = false) {
  const onChange = vi.fn();
  const view = render(<Harness calendars={calendars} entries={entries} today={today} initial={initial} onChange={onChange} />);
  return Object.assign(view, { onChange });
}

const item = (container: HTMLElement, n: number) => container.querySelector(`.overview-grid > li:nth-child(${n})`)!.outerHTML;

describe("OverviewView", () => {
  it("une ligne par calendrier dans chaque jour, et la légende", () => {
    const { container } = setup([water, mood], {
      eau: { "2026-11-01": { value: 9 }, "2026-11-02": { value: 5 } },
      humeur: { "2026-11-01": { value: "bof" } },
    });
    expect(document.title).toBe("Ensemble · JourAJour");
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
    expect(container.querySelector(".page")!.innerHTML.slice(0, 420)).toMatchInlineSnapshot(`"<h1 tabindex="-1">Ensemble</h1><div class="month-nav"><button type="button" aria-label="Mois précédent">‹</button><h2 aria-live="polite">novembre 2026</h2><button type="button" aria-label="Mois suivant" disabled="">›</button></div><p class="hint" id="overview-key-hint">Dans chaque case, de haut en bas :</p><ol class="overview-key" aria-labelledby="overview-key-hint"><li><span class="key-swatch" aria-hidden="true"><i "`);
    expect(container.querySelector(".overview-key")!.outerHTML).toMatchInlineSnapshot(`"<ol class="overview-key" aria-labelledby="overview-key-hint"><li><span class="key-swatch" aria-hidden="true"><i style="background: rgb(55, 71, 79);"></i></span>Eau (verres) : plus foncé = plus près de l'objectif</li><li><span class="key-swatch" aria-hidden="true"><i style="background: rgb(46, 125, 50);"></i><i style="background: rgb(240, 138, 62);"></i></span>Humeur : Bien, Bof</li></ol>"`);
    expect(container.querySelector(".month-head")!.textContent).toBe("LMMJVSD");
    expect(item(container, 1)).toBe('<li aria-hidden="true"></li>');
    expect(item(container, 7)).toMatchInlineSnapshot(`"<li><button type="button" class="cell overview-cell" aria-pressed="false" title="Voir le détail du jour"><span aria-hidden="true">1</span><span class="marks" aria-hidden="true"><i class="mark tone-4" style="--hue: #37474f; --hue-ink: #ffffff;" title="Eau : 9 verres, objectif atteint">✓</i><i class="mark filled" style="background: rgb(240, 138, 62);" title="Humeur : Bof"></i></span><span class="sr-only">dimanche 1 novembre : Eau 9 verres, objectif atteint, Humeur Bof</span></button></li>"`);
    expect(item(container, 8)).toMatchInlineSnapshot(`"<li><button type="button" class="cell overview-cell" aria-pressed="false" title="Voir le détail du jour"><span aria-hidden="true">2</span><span class="marks" aria-hidden="true"><i class="mark tone-3" style="--hue: #37474f; --hue-ink: #ffffff;" title="Eau : 5 verres"></i><i class="mark unset" title="Humeur : non saisi"></i></span><span class="sr-only">lundi 2 novembre : Eau 5 verres</span></button></li>"`);
    expect(item(container, 9)).toMatchInlineSnapshot(`"<li><button type="button" class="cell overview-cell" aria-pressed="false" title="Voir le détail du jour" aria-current="date"><span aria-hidden="true">3</span><span class="marks" aria-hidden="true"><i class="mark unset" title="Eau : non saisi"></i><i class="mark unset" title="Humeur : non saisi"></i></span><span class="sr-only">mardi 3 novembre : rien de saisi</span></button></li>"`);
    expect(item(container, 10)).toMatchInlineSnapshot(`"<li><span class="cell overview-cell future"><span aria-hidden="true">4</span><span class="sr-only">mercredi 4 novembre</span></span></li>"`);
    expect(container.querySelector(".legend")).toBeNull();
  });

  it("la clé nomme les lignes de chaque case dans l'ordre, avec leurs couleurs", () => {
    const scaled = { ...water, id: "eau2", name: "Eau bleue", scale: { palette: "feu", min: 0, max: 9 } };
    const { container } = setup([water, mood, scaled]);
    const names = [...container.querySelectorAll(".overview-key li")].map((li) => li.textContent);
    expect(names).toEqual(["Eau (verres) : plus foncé = plus près de l'objectif", "Humeur : Bien, Bof", "Eau bleue (verres)"]);
    const swatches = [...container.querySelectorAll(".key-swatch")].map((swatch) => swatch.querySelectorAll("i").length);
    expect(swatches).toEqual([1, 2, 3]);
    expect(container.querySelector(".overview-key")!.getAttribute("aria-labelledby")).toBe("overview-key-hint");
  });

  it("sans calendrier, pas de clé ni de grille : l'état vide partagé", () => {
    const { container } = setup([]);
    expect(container.querySelector(".overview-key")).toBeNull();
    expect(container.querySelector("#overview-key-hint")).toBeNull();
    expect(container.querySelector(".month-grid")).toBeNull();
    expect(container.querySelector(".empty p")!.textContent).toBe("Aucun calendrier pour l'instant.");
  });

  it("la clé dit ce que veut dire la teinte d'un chiffre sans échelle : plus près de l'objectif, plus haut, limite dépassée", () => {
    const text = (calendar: Calendar) => setup([calendar]).container.querySelector(".overview-key li")!.textContent;
    expect(text({ ...water, unit: "" })).toBe("Eau : plus foncé = plus près de l'objectif");
    expect(text({ ...water, goal: null })).toBe("Eau (verres) : plus foncé = plus haut");
    expect(text({ ...water, goal: 3, atMost: true })).toBe("Eau (verres) : plus foncé = limite dépassée");
    expect(text({ ...water, goal: null, atMost: true })).toBe("Eau (verres) : plus foncé = plus haut");
    expect(text({ ...water, scale: { palette: "feu", min: 0, max: 9 } })).toBe("Eau (verres)");
  });

  it("le panneau du jour est amené à l'écran, à l'ouverture et à chaque autre jour", async () => {
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
    setup();
    expect(scroll).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: /^lundi 2 novembre/ }));
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(scroll).toHaveBeenLastCalledWith({ block: "nearest" });
    expect(scroll.mock.contexts[0]).toBe(screen.getByRole("region"));
    await userEvent.click(screen.getByRole("button", { name: /^dimanche 1 novembre/ }));
    expect(scroll).toHaveBeenCalledTimes(2);
    scroll.mockRestore();
  });

  it("chaque repère a une infobulle : calendrier et valeur, ou « non saisi »", () => {
    const { container } = setup([water, mood], { eau: { "2026-11-01": { value: 8 } }, humeur: { "2026-11-01": { value: "bof" } } });
    const cells = container.querySelectorAll(".overview-grid > li");
    expect([...cells[6].querySelectorAll(".mark")].map((mark) => mark.getAttribute("title"))).toEqual(["Eau : 8 verres, objectif atteint", "Humeur : Bof"]);
    expect([...cells[7].querySelectorAll(".mark")].map((mark) => mark.getAttribute("title"))).toEqual(["Eau : non saisi", "Humeur : non saisi"]);
  });

  it("toucher un jour le sélectionne et ouvre son panneau, qui mène à la saisie", async () => {
    setup([water, mood], { eau: { "2026-11-01": { value: 8 } }, humeur: { "2026-11-01": { value: "bof" } } });
    expect(screen.queryByRole("region")).toBeNull();
    const cell = screen.getByRole("button", { name: /^dimanche 1 novembre/ });
    expect(cell.getAttribute("aria-pressed")).toBe("false");
    await userEvent.click(cell);
    expect(cell.getAttribute("aria-pressed")).toBe("true");
    expect(cell.className).toBe("cell overview-cell selected");
    const panel = screen.getByRole("region", { name: "Détail du dimanche 1 novembre" });
    expect(panel.innerHTML).toBe(
      '<h3>dimanche 1 novembre</h3><ul><li>Eau : <span class="value tone-4" style="--hue: #37474f; --hue-ink: #ffffff;">8 verres</span> ✓ objectif atteint</li><li>Humeur : <span class="value filled" style="background: rgb(240, 138, 62); color: rgb(23, 26, 43);">Bof</span></li></ul><div class="actions"><a class="button primary" href="#jour/2026-11-01">Saisir ce jour</a><button type="button" class="button">Fermer</button></div>',
    );
  });

  it("un autre jour prend la sélection ; un second appui ou Fermer la retire ; un jour vide dit « non saisi »", async () => {
    setup([water, mood], { eau: { "2026-11-01": { value: 8 } } });
    await userEvent.click(screen.getByRole("button", { name: /^dimanche 1 novembre/ }));
    await userEvent.click(screen.getByRole("button", { name: /^lundi 2 novembre/ }));
    expect(screen.getByRole("region").textContent).toContain("lundi 2 novembreEau : non saisiHumeur : non saisi");
    expect(screen.getByRole("button", { name: /^dimanche 1 novembre/ }).getAttribute("aria-pressed")).toBe("false");
    await userEvent.click(screen.getByRole("button", { name: /^lundi 2 novembre/ }));
    expect(screen.queryByRole("region")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /^lundi 2 novembre/ }));
    await userEvent.click(screen.getByRole("button", { name: "Fermer" }));
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("changer de mois ferme le panneau", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: /^lundi 2 novembre/ }));
    await userEvent.click(screen.getByRole("button", { name: "Mois précédent" }));
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("signale chaque changement de la case, et part de l'état qu'on lui donne", async () => {
    const { onChange } = setup([water], { eau: { "2026-11-01": { value: 8 } } }, "2026-11-03", true);
    const toggle = screen.getByRole("checkbox", { name: "Afficher les valeurs" }) as HTMLInputElement;
    expect(toggle.checked).toBe(true);
    await userEvent.click(toggle);
    expect(onChange).toHaveBeenLastCalledWith(false);
    await userEvent.click(toggle);
    expect(onChange).toHaveBeenLastCalledWith(true);
  });

  it("afficher les valeurs : le chiffre ou le nom de la couleur ; sans elles, les couleurs et le ✓ seuls", async () => {
    const { container } = setup([water, mood], { eau: { "2026-11-01": { value: 8 }, "2026-11-02": { value: 5 } }, humeur: { "2026-11-01": { value: "bof" } } });
    const marks = (n: number) => [...container.querySelectorAll(".overview-grid > li")[n].querySelectorAll(".mark")].map((mark) => mark.textContent);
    const toggle = screen.getByRole("checkbox", { name: "Afficher les valeurs" });
    expect((toggle as HTMLInputElement).checked).toBe(false);
    expect(marks(6)).toEqual(["✓", ""]);
    expect(marks(7)).toEqual(["", ""]);
    await userEvent.click(toggle);
    expect(marks(6)).toEqual(["✓ 8", "Bof"]);
    expect(marks(7)).toEqual(["5", ""]);
    expect(container.querySelectorAll(".overview-grid > li")[6].querySelectorAll(".mark")[1].getAttribute("style")).toBe("background: rgb(240, 138, 62); color: rgb(23, 26, 43);");
    await userEvent.click(toggle);
    expect(marks(6)).toEqual(["✓", ""]);
    expect(container.querySelectorAll(".overview-grid > li")[6].querySelectorAll(".mark")[1].getAttribute("style")).toBe("background: rgb(240, 138, 62);");
  });

  it("un ✓ précède le chiffre d'un calendrier dont l'objectif est atteint, pas les autres", async () => {
    const { container } = setup([water, mood], { eau: { "2026-11-01": { value: 8 }, "2026-11-02": { value: 7 } }, humeur: { "2026-11-01": { value: "bof" } } });
    await userEvent.click(screen.getByRole("checkbox", { name: "Afficher les valeurs" }));
    const cells = container.querySelectorAll(".overview-grid > li");
    expect(cells[6].querySelector(".mark")!.textContent).toBe("✓ 8");
    expect(cells[6].querySelector(".sr-only")!.textContent).toBe("dimanche 1 novembre : Eau 8 verres, objectif atteint, Humeur Bof");
    expect(cells[6].querySelectorAll(".mark")[1].textContent).toBe("Bof");
    expect(cells[7].querySelector(".mark")!.textContent).toBe("7");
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
    expect(screen.getByRole("button", { name: "Mois suivant" })).toBeEnabled();
  });

  it("un chiffre sur une échelle de palette prend la teinte de sa tranche", async () => {
    const scaled = { ...water, scale: { palette: "feu", min: 0, max: 9 } };
    const { container } = setup([scaled], { eau: { "2026-11-01": { value: 9 } } });
    await userEvent.click(screen.getByRole("checkbox", { name: "Afficher les valeurs" }));
    expect(container.querySelector(".overview-grid > li:nth-child(7) .marks")!.innerHTML).toBe(
      '<i class="mark tone-4" style="--hue: #c62828; --hue-ink: #ffffff;" title="Eau : 9 verres, objectif atteint">✓ 9</i>',
    );
  });
});
