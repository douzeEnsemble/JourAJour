import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { mood, sleep, water } from "../test/fixtures";
import { CalendarCard } from "./CalendarCard";

function setup(props: Partial<Parameters<typeof CalendarCard>[0]> = {}) {
  const onSave = vi.fn();
  const onEdit = vi.fn();
  const view = render(<CalendarCard calendar={water} entry={undefined} onSave={onSave} onEdit={onEdit} {...props} />);
  return { onSave, onEdit, ...view };
}

describe("CalendarCard — chiffre", () => {
  it("sans saisie : tiret, objectif, retrait impossible", () => {
    const { container } = setup();
    expect(container.innerHTML).toMatchInlineSnapshot(`"<h2 class="card-title"><span class="dot" style="background: rgb(30, 99, 198);" aria-hidden="true"></span><a href="#calendrier/eau">Eau</a></h2><div class="stepper"><button type="button" class="step" aria-label="Retirer 1 à Eau" disabled="">−</button><span class="amount">—<span class="unit"> verres</span></span><button type="button" class="step" aria-label="Ajouter 1 à Eau">+</button></div><p class="goal">Objectif : 8</p><button type="button" class="link" aria-label="Saisir Eau">Saisir</button>"`);
  });

  it("objectif atteint, avec note", () => {
    const { container } = setup({ entry: { value: 8, note: "chaud" } });
    expect(container.innerHTML).toMatchInlineSnapshot(`"<h2 class="card-title"><span class="dot" style="background: rgb(30, 99, 198);" aria-hidden="true"></span><a href="#calendrier/eau">Eau</a></h2><div class="stepper"><button type="button" class="step" aria-label="Retirer 1 à Eau">−</button><span class="amount">8<span class="unit"> verres</span></span><button type="button" class="step" aria-label="Ajouter 1 à Eau">+</button></div><p class="goal">Objectif : 8 · atteint</p><button type="button" class="link" aria-label="Saisir Eau">Saisir</button><p class="note">chaud</p>"`);
  });

  it("sans unité ni objectif, avec décimales", () => {
    const { container } = setup({ calendar: sleep, entry: { value: 7.5 } });
    expect(container.innerHTML).toMatchInlineSnapshot(`"<h2 class="card-title"><span class="dot" style="background: rgb(123, 63, 191);" aria-hidden="true"></span><a href="#calendrier/sommeil">Sommeil</a></h2><div class="stepper"><button type="button" class="step" aria-label="Retirer 1 à Sommeil">−</button><span class="amount">7,5</span><button type="button" class="step" aria-label="Ajouter 1 à Sommeil">+</button></div><button type="button" class="link" aria-label="Saisir Sommeil">Saisir</button>"`);
  });

  it("un objectif de 0 n'est atteint qu'une fois le jour saisi", () => {
    const zero = { ...water, goal: 0 };
    setup({ calendar: zero });
    expect(document.querySelector(".goal")!.textContent).toBe("Objectif : 0");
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
    expect(container.innerHTML).toMatchInlineSnapshot(`"<h2 class="card-title"><span class="dot" style="background: rgb(242, 194, 48);" aria-hidden="true"></span><a href="#calendrier/humeur">Humeur</a></h2><div class="chips" role="group" aria-label="Couleur du jour pour Humeur"><button type="button" class="chip" aria-pressed="false"><span class="swatch" style="background: rgb(46, 125, 50);" aria-hidden="true"></span>Bien</button><button type="button" class="chip" aria-pressed="true"><span class="swatch" style="background: rgb(240, 138, 62);" aria-hidden="true"></span>Bof</button></div><button type="button" class="link" aria-label="Saisir Humeur">Saisir</button>"`);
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
