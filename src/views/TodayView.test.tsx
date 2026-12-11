import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Calendar } from "../lib/calendars";
import type { Entries } from "../lib/entries";
import { mood, sleep, water } from "../test/fixtures";
import { TodayView } from "./TodayView";

function setup(calendars: Calendar[] = [water, mood], entries: Entries = {}) {
  const onEntriesChange = vi.fn();
  const onMove = vi.fn();
  const view = render(
    <TodayView calendars={calendars} entries={entries} today="2026-12-02" onEntriesChange={onEntriesChange} onMove={onMove} />,
  );
  return { onEntriesChange, onMove, ...view };
}

const dayButton = (name: string) => within(screen.getByRole("navigation")).getByRole("button", { name });

describe("TodayView", () => {
  it("sans calendrier : semaine et invitation à en créer un", () => {
    const { container } = setup([]);
    expect(container.innerHTML).toMatchInlineSnapshot(`"<main class="page"><div class="day-head"><h1 tabindex="-1">Aujourd'hui</h1></div><nav class="week" aria-label="Choisir le jour"><button type="button" class="week-nav" aria-label="Semaine précédente">‹</button><ol><li><button type="button" aria-pressed="false"><span class="sr-only">lundi 30 novembre</span><span aria-hidden="true">L</span><b aria-hidden="true">30</b></button></li><li><button type="button" aria-pressed="false"><span class="sr-only">mardi 1 décembre</span><span aria-hidden="true">M</span><b aria-hidden="true">1</b></button></li><li><button type="button" aria-pressed="true"><span class="sr-only">mercredi 2 décembre</span><span aria-hidden="true">M</span><b aria-hidden="true">2</b></button></li><li><button type="button" aria-pressed="false" disabled=""><span class="sr-only">jeudi 3 décembre</span><span aria-hidden="true">J</span><b aria-hidden="true">3</b></button></li><li><button type="button" aria-pressed="false" disabled=""><span class="sr-only">vendredi 4 décembre</span><span aria-hidden="true">V</span><b aria-hidden="true">4</b></button></li><li><button type="button" aria-pressed="false" disabled=""><span class="sr-only">samedi 5 décembre</span><span aria-hidden="true">S</span><b aria-hidden="true">5</b></button></li><li><button type="button" aria-pressed="false" disabled=""><span class="sr-only">dimanche 6 décembre</span><span aria-hidden="true">D</span><b aria-hidden="true">6</b></button></li></ol><button type="button" class="week-nav" aria-label="Semaine suivante" disabled="">›</button></nav><div class="empty"><p>Aucun calendrier pour l'instant.</p><a class="button primary" href="#nouveau">Créer un calendrier</a></div></main>"`);
    expect(document.title).toBe("Aujourd'hui · JourAJour");
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  });

  it("chaque carte prend la couleur de la valeur du jour, neutre sans saisie", () => {
    const scaled = { ...water, scale: { palette: "feu", min: 0, max: 9 } };
    const { container } = setup([scaled, mood, sleep], { eau: { "2026-12-02": { value: 8 } }, humeur: { "2026-12-02": { value: "bof" } } });
    const styles = [...container.querySelectorAll(".card")].map((card) => card.getAttribute("style"));
    expect([...container.querySelectorAll(".card")].map((card) => card.className)).toEqual(["card tint-4 wide", "card tint-4 wide", "card tint-0 wide"]);
    expect(styles).toEqual([
      "--hue: #c62828; --hue-ink: #ffffff;",
      "--hue: #f08a3e; --hue-ink: #171a2b;",
      "--hue: #37474f; --hue-ink: #ffffff;",
    ]);
  });

  it("liste les calendriers avec la saisie du jour", () => {
    const { container } = setup([water, mood], { eau: { "2026-12-02": { value: 6 } }, humeur: { "2026-12-01": { value: "bien" } } });
    expect(container.querySelector(".cards")!.outerHTML).toMatchInlineSnapshot(`"<ul class="cards"><li class="card tint-3 wide" style="--hue: #37474f; --hue-ink: #ffffff;"><div class="card-head"><h2 class="card-title"><a href="#calendrier/eau">Eau</a></h2><button type="button" class="link" aria-label="Saisir Eau">Saisir</button></div><div class="stepper"><button type="button" class="step" aria-label="Retirer 1 à Eau">−</button><span class="amount tone-3" style="--hue: #37474f; --hue-ink: #ffffff;">6<span class="unit"> verres</span></span><button type="button" class="step" aria-label="Ajouter 1 à Eau">+</button></div><div class="progress" aria-hidden="true"><span style="width: 75%;"></span></div><p class="goal">Objectif : 8</p></li><li class="card tint-0 wide" style="--hue: #37474f; --hue-ink: #ffffff;"><div class="card-head"><h2 class="card-title"><a href="#calendrier/humeur">Humeur</a></h2><button type="button" class="link" aria-label="Saisir Humeur">Saisir</button></div><div class="chips" role="group" aria-label="Couleur du jour pour Humeur"><button type="button" class="chip" aria-pressed="false"><span class="swatch" style="background: rgb(46, 125, 50);" aria-hidden="true"></span>Bien</button><button type="button" class="chip" aria-pressed="false"><span class="swatch" style="background: rgb(240, 138, 62);" aria-hidden="true"></span>Bof</button></div></li></ul>"`);
    expect(container.querySelector(".cards ~ .actions")!.outerHTML).toBe(
      '<div class="actions"><a class="button primary" href="#nouveau">Nouveau calendrier</a><a class="button" href="#ensemble">Tous les calendriers</a><button type="button" aria-pressed="false">Réordonner</button></div>',
    );
    expect(container.querySelector(".cards + p")!.outerHTML).toBe('<p class="sr-only" aria-live="polite"></p>');
  });

  it("mosaïque : deux chiffres côte à côte, le troisième seul en large", () => {
    const { container } = setup([water, sleep, { ...water, id: "eau2" }]);
    expect([...container.querySelectorAll(".cards > li")].map((li) => li.className)).toEqual(["card tint-0", "card tint-0", "card tint-0 wide"]);
  });

  it("s'ouvre sur un jour passé demandé", () => {
    render(<TodayView calendars={[water]} entries={{}} today="2026-12-02" initialDay="2026-11-30" onEntriesChange={vi.fn()} onMove={vi.fn()} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Lundi 30 novembre");
  });

  it("change de jour et enregistre pour ce jour", async () => {
    const { onEntriesChange } = setup([water], { eau: { "2026-12-01": { value: 2 } } });
    await userEvent.click(dayButton("mardi 1 décembre"));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Mardi 1 décembre");
    expect(dayButton("mardi 1 décembre").getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter 1 à Eau" }));
    expect(onEntriesChange).toHaveBeenLastCalledWith({ eau: { "2026-12-01": { value: 3 } } });
  });

  it("efface une couleur rappuyée", async () => {
    const { onEntriesChange } = setup([mood], { humeur: { "2026-12-02": { value: "bien" } } });
    await userEvent.click(screen.getByRole("button", { name: "Bien" }));
    expect(onEntriesChange).toHaveBeenLastCalledWith({ humeur: {} });
  });

  it("navigue de semaine en semaine sans dépasser aujourd'hui", async () => {
    setup();
    const next = screen.getByRole("button", { name: "Semaine suivante" });
    expect(next).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Semaine précédente" }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Mercredi 25 novembre");
    expect(dayButton("dimanche 29 novembre")).toBeEnabled();
    await userEvent.click(screen.getByRole("button", { name: "Semaine précédente" }));
    await userEvent.click(next);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Mercredi 25 novembre");
    await userEvent.click(next);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Aujourd'hui");
  });

  it("le bouton Aujourd'hui ramène au jour actuel, rend le focus au titre et vide l'adresse", async () => {
    window.location.hash = "#jour/2026-11-20";
    setup();
    expect(screen.queryByRole("button", { name: "Aujourd'hui" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Semaine précédente" }));
    await userEvent.click(screen.getByRole("button", { name: "Semaine précédente" }));
    const back = screen.getByRole("button", { name: "Aujourd'hui" });
    expect(back.outerHTML).toBe('<button type="button" class="primary">Aujourd\'hui</button>');
    expect(back.parentElement!.className).toBe("day-head");
    await userEvent.click(back);
    const title = screen.getByRole("heading", { level: 1 });
    expect(title.textContent).toBe("Aujourd'hui");
    expect(document.activeElement).toBe(title);
    expect(dayButton("mercredi 2 décembre").getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByRole("button", { name: "Aujourd'hui" })).toBeNull();
    expect(window.location.hash).toBe("");
  });

  it("un dimanche, la semaine suivante est déjà dans le futur", () => {
    render(<TodayView calendars={[]} entries={{}} today="2026-12-06" onEntriesChange={vi.fn()} onMove={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Semaine suivante" })).toBeDisabled();
  });

  it("revient au plus à aujourd'hui depuis la semaine passée", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Semaine précédente" }));
    await userEvent.click(dayButton("dimanche 29 novembre"));
    await userEvent.click(screen.getByRole("button", { name: "Semaine suivante" }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Aujourd'hui");
  });

  it("ouvre la saisie détaillée, enregistre puis ferme", async () => {
    const { onEntriesChange } = setup([water], { eau: { "2026-12-02": { value: 6 } } });
    await userEvent.click(screen.getByRole("button", { name: "Saisir Eau" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading").textContent).toBe("Mercredi 2 décembre");
    expect(within(dialog).getByLabelText<HTMLInputElement>("Valeur (verres)").value).toBe("6");
    await userEvent.click(within(dialog).getByRole("button", { name: "Effacer" }));
    expect(onEntriesChange).toHaveBeenLastCalledWith({ eau: {} });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("enregistre depuis la saisie détaillée", async () => {
    const { onEntriesChange } = setup([water]);
    await userEvent.click(screen.getByRole("button", { name: "Saisir Eau" }));
    await userEvent.type(screen.getByLabelText("Valeur (verres)"), "4");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onEntriesChange).toHaveBeenLastCalledWith({ eau: { "2026-12-02": { value: 4 } } });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("annule la saisie détaillée sans rien changer", async () => {
    const { onEntriesChange } = setup([water]);
    await userEvent.click(screen.getByRole("button", { name: "Saisir Eau" }));
    await userEvent.click(screen.getByRole("button", { name: "Annuler" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onEntriesChange).not.toHaveBeenCalled();
  });
  it("un seul calendrier ne se réordonne pas", () => {
    setup([water]);
    expect(screen.queryByRole("button", { name: "Réordonner" })).toBeNull();
  });

  it("réordonne les calendriers, avec annonce et sans sortir de la liste", async () => {
    const { onMove, container, rerender } = setup([water, mood]);
    const toggle = screen.getByRole("button", { name: "Réordonner" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    await userEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByRole("button", { name: "Saisir Eau" })).toBeNull();
    expect(container.querySelector(".order-list")!.outerHTML).toMatchInlineSnapshot(`"<ol class="order-list" aria-label="Ordre des calendriers"><li><span class="order-name">Eau</span><button type="button" aria-label="Monter Eau" aria-disabled="true">↑</button><button type="button" aria-label="Descendre Eau" aria-disabled="false">↓</button></li><li><span class="order-name">Humeur</span><button type="button" aria-label="Monter Humeur" aria-disabled="false">↑</button><button type="button" aria-label="Descendre Humeur" aria-disabled="true">↓</button></li></ol>"`);
    await userEvent.click(screen.getByRole("button", { name: "Monter Eau" }));
    await userEvent.click(screen.getByRole("button", { name: "Descendre Humeur" }));
    expect(onMove).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Descendre Eau" }));
    expect(onMove).toHaveBeenCalledExactlyOnceWith("eau", 1);
    expect(container.querySelector("[aria-live]")!.textContent).toBe("Eau : position 2 sur 2");
    rerender(<TodayView calendars={[mood, water]} entries={{}} today="2026-12-02" onEntriesChange={vi.fn()} onMove={onMove} />);
    await userEvent.click(screen.getByRole("button", { name: "Monter Eau" }));
    expect(onMove).toHaveBeenLastCalledWith("eau", -1);
    expect(container.querySelector("[aria-live]")!.textContent).toBe("Eau : position 1 sur 2");
    await userEvent.click(toggle);
    expect(screen.getByRole("button", { name: "Saisir Eau" })).toBeInTheDocument();
  });
});
