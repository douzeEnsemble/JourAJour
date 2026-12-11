import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { mood, sleep, water } from "../test/fixtures";
import { CalendarCard } from "./CalendarCard";

function setup(props: Partial<Parameters<typeof CalendarCard>[0]> = {}) {
  const onSave = vi.fn();
  const onEdit = vi.fn();
  const view = render(<CalendarCard calendar={water} entry={undefined} reference={{ limit: null, top: 8 }} onSave={onSave} onEdit={onEdit} {...props} />);
  return { onSave, onEdit, ...view };
}

describe("CalendarCard — chiffre", () => {
  it("sans saisie : tiret, objectif, retrait impossible", () => {
    const { container } = setup();
    expect(container.innerHTML).toMatchInlineSnapshot(`"<div class="card-head"><h2 class="card-title"><a href="#calendrier/eau">Eau</a></h2><button type="button" class="link" aria-label="Saisir Eau">Saisir</button></div><div class="stepper"><button type="button" class="step" aria-label="Retirer 1 à Eau" disabled="">−</button><span class="amount">—<span class="unit"> verres</span></span><button type="button" class="step" aria-label="Ajouter 1 à Eau">+</button></div><div class="progress" aria-hidden="true"><span style="width: 0%;"></span></div><p class="goal">Objectif : 8</p>"`);
  });

  it("objectif atteint, avec note", () => {
    const { container } = setup({ entry: { value: 8, note: "chaud" } });
    expect(container.innerHTML).toMatchInlineSnapshot(`"<div class="card-head"><h2 class="card-title"><a href="#calendrier/eau">Eau</a></h2><button type="button" class="link" aria-label="Saisir Eau">Saisir</button></div><div class="stepper"><button type="button" class="step" aria-label="Retirer 1 à Eau">−</button><span class="amount tone-4" style="--hue: #37474f; --hue-ink: #ffffff;">8<span class="unit"> verres</span><span class="amount-check" aria-hidden="true"> ✓</span></span><button type="button" class="step" aria-label="Ajouter 1 à Eau">+</button></div><div class="progress" aria-hidden="true"><span style="width: 100%;"></span></div><p class="goal">Objectif : 8 · atteint</p><p class="note">chaud</p>"`);
  });

  it("sans unité ni objectif, avec décimales", () => {
    const { container } = setup({ calendar: sleep, entry: { value: 7.5 } });
    expect(container.innerHTML).toMatchInlineSnapshot(`"<div class="card-head"><h2 class="card-title"><a href="#calendrier/sommeil">Sommeil</a></h2><button type="button" class="link" aria-label="Saisir Sommeil">Saisir</button></div><div class="stepper"><button type="button" class="step" aria-label="Retirer 1 à Sommeil">−</button><span class="amount tone-4" style="--hue: #37474f; --hue-ink: #ffffff;">7,5</span><button type="button" class="step" aria-label="Ajouter 1 à Sommeil">+</button></div>"`);
  });

  it("un objectif de 0 n'est atteint qu'une fois le jour saisi", () => {
    const zero = { ...water, goal: 0 };
    setup({ calendar: zero });
    expect(document.querySelector(".goal")!.textContent).toBe("Objectif : 0");
  });

  it("barre de progression vers l'objectif, plafonnée à 100 %", () => {
    const bar = () => (document.querySelector(".progress > span") as HTMLElement).style.width;
    const first = setup({ entry: { value: 2 } });
    expect(bar()).toBe("25%");
    first.rerender(<CalendarCard calendar={water} entry={{ value: 12 }} reference={{ limit: null, top: 8 }} onSave={first.onSave} onEdit={first.onEdit} />);
    expect(bar()).toBe("100%");
    const zero = { ...water, goal: 0 };
    first.rerender(<CalendarCard calendar={zero} entry={undefined} reference={{ limit: null, top: 8 }} onSave={first.onSave} onEdit={first.onEdit} />);
    expect(bar()).toBe("0%");
    first.rerender(<CalendarCard calendar={zero} entry={{ value: 0 }} reference={{ limit: null, top: 8 }} onSave={first.onSave} onEdit={first.onEdit} />);
    expect(bar()).toBe("100%");
  });

  it("objectif « au plus » : pas de barre, atteint jusqu'à l'objectif, dépassé au-delà", () => {
    const cigarettes = { ...water, unit: "", goal: 0, atMost: true };
    const scale = { limit: 0, top: 4 };
    const goal = () => document.querySelector(".goal")!.textContent;
    const first = setup({ calendar: cigarettes, reference: scale });
    expect(document.querySelector(".progress")).toBeNull();
    expect(goal()).toBe("Objectif : au plus 0");
    first.rerender(<CalendarCard calendar={cigarettes} entry={{ value: 0 }} reference={scale} onSave={first.onSave} onEdit={first.onEdit} />);
    expect(first.container.innerHTML).toMatchInlineSnapshot(`"<div class="card-head"><h2 class="card-title"><a href="#calendrier/eau">Eau</a></h2><button type="button" class="link" aria-label="Saisir Eau">Saisir</button></div><div class="stepper"><button type="button" class="step" aria-label="Retirer 1 à Eau" disabled="">−</button><span class="amount tone-1" style="--hue: #37474f; --hue-ink: #ffffff;">0<span class="amount-check" aria-hidden="true"> ✓</span></span><button type="button" class="step" aria-label="Ajouter 1 à Eau">+</button></div><p class="goal">Objectif : au plus 0 · atteint</p>"`);
    first.rerender(<CalendarCard calendar={cigarettes} entry={{ value: 3 }} reference={scale} onSave={first.onSave} onEdit={first.onEdit} />);
    expect(goal()).toBe("Objectif : au plus 0 · dépassé");
    expect(document.querySelector(".amount")!.className).toBe("amount tone-4");
  });

  it("sur une échelle de palette, le chiffre prend la teinte pleine de sa tranche", () => {
    setup({ calendar: { ...water, scale: { palette: "feu", min: 0, max: 9 } }, entry: { value: 0 } });
    expect(document.querySelector(".amount")!.outerHTML).toBe(
      '<span class="amount tone-4" style="--hue: #2e7d32; --hue-ink: #ffffff;">0<span class="unit"> verres</span></span>',
    );
  });

  it("un ✓ suit le chiffre quand l'objectif est atteint, pas avant ni sans objectif", () => {
    setup({ entry: { value: 8 } });
    expect(document.querySelector(".amount-check")!.textContent).toBe(" ✓");
    expect(document.querySelector(".amount")!.className).toBe("amount tone-4");
  });

  it("pas de ✓ sous l'objectif, sans objectif ni sans saisie", () => {
    setup({ entry: { value: 7 } });
    expect(document.querySelector(".amount-check")).toBeNull();
    setup({ calendar: { ...water, goal: null }, entry: { value: 50 } });
    expect(document.querySelector(".amount-check")).toBeNull();
    setup({ calendar: { ...water, goal: 0 } });
    expect(document.querySelector(".amount-check")).toBeNull();
  });

  it("objectif non atteint", () => {
    setup({ entry: { value: 7 } });
    expect(screen.getByText(/Objectif/).textContent).toBe("Objectif : 8");
  });

  it("ajoute et retire 1 en gardant la note, sans descendre sous 0", async () => {
    const first = setup();
    await userEvent.click(screen.getByRole("button", { name: "Ajouter 1 à Eau" }));
    expect(first.onSave).toHaveBeenLastCalledWith({ value: 1 });
    first.unmount();
    const { onSave } = setup({ entry: { value: 0.5, note: "n" } });
    await userEvent.click(screen.getByRole("button", { name: "Ajouter 1 à Eau" }));
    expect(onSave).toHaveBeenLastCalledWith({ value: 1.5, note: "n" });
    await userEvent.click(screen.getByRole("button", { name: "Retirer 1 à Eau" }));
    expect(onSave).toHaveBeenLastCalledWith({ value: 0, note: "n" });
  });

  it("avance du pas du calendrier, sans erreur d'arrondi", async () => {
    const { onSave } = setup({ calendar: { ...water, decimals: 1, step: 0.1 }, entry: { value: 0.2 } });
    await userEvent.click(screen.getByRole("button", { name: "Ajouter 0,1 à Eau" }));
    expect(onSave).toHaveBeenLastCalledWith({ value: 0.3 });
    await userEvent.click(screen.getByRole("button", { name: "Retirer 0,1 à Eau" }));
    expect(onSave).toHaveBeenLastCalledWith({ value: 0.1 });
  });

  it("un grand pas ne descend pas sous 0", async () => {
    const { onSave } = setup({ calendar: { ...water, step: 250 }, entry: { value: 100 } });
    await userEvent.click(screen.getByRole("button", { name: "Retirer 250 à Eau" }));
    expect(onSave).toHaveBeenLastCalledWith({ value: 0 });
    await userEvent.click(screen.getByRole("button", { name: "Ajouter 250 à Eau" }));
    expect(onSave).toHaveBeenLastCalledWith({ value: 350 });
  });

  it("retire 1", async () => {
    const { onSave } = setup({ entry: { value: 3 } });
    await userEvent.click(screen.getByRole("button", { name: "Retirer 1 à Eau" }));
    expect(onSave).toHaveBeenLastCalledWith({ value: 2 });
  });

  it("ouvre la saisie détaillée", async () => {
    const { onEdit } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Saisir Eau" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });
});

describe("CalendarCard — couleurs", () => {
  it("affiche la légende, la couleur du jour enfoncée", () => {
    const { container } = setup({ calendar: mood, entry: { value: "bof" } });
    expect(container.innerHTML).toMatchInlineSnapshot(`"<div class="card-head"><h2 class="card-title"><a href="#calendrier/humeur">Humeur</a></h2><button type="button" class="link" aria-label="Saisir Humeur">Saisir</button></div><div class="chips" role="group" aria-label="Couleur du jour pour Humeur"><button type="button" class="chip" aria-pressed="false"><span class="swatch" style="background: rgb(46, 125, 50);" aria-hidden="true"></span>Bien</button><button type="button" class="chip" aria-pressed="true" style="background: rgb(240, 138, 62); color: rgb(23, 26, 43);"><span class="swatch" style="background: rgb(240, 138, 62);" aria-hidden="true"></span>Bof</button></div>"`);
  });

  it("choisit une couleur en gardant la note, et rappuyer l'efface", async () => {
    const { onSave } = setup({ calendar: mood, entry: { value: "bof", note: "n" } });
    await userEvent.click(screen.getByRole("button", { name: "Bien" }));
    expect(onSave).toHaveBeenLastCalledWith({ value: "bien", note: "n" });
    await userEvent.click(screen.getByRole("button", { name: "Bof" }));
    expect(onSave).toHaveBeenLastCalledWith(null);
  });

  it("choisit une couleur un jour vide", async () => {
    const { onSave } = setup({ calendar: mood });
    await userEvent.click(screen.getByRole("button", { name: "Bien" }));
    expect(onSave).toHaveBeenLastCalledWith({ value: "bien" });
  });
});
