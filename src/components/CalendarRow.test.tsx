import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { mood, sleep, water } from "../test/fixtures";
import { CalendarRow } from "./CalendarRow";

function setup(props: Partial<Parameters<typeof CalendarRow>[0]> = {}) {
  const onSave = vi.fn();
  const onEdit = vi.fn();
  const view = render(<CalendarRow calendar={water} entry={undefined} previous={undefined} reference={{ limit: null, top: 8 }} onSave={onSave} onEdit={onEdit} {...props} />);
  return { onSave, onEdit, ...view };
}

describe("CalendarRow — chiffre", () => {
  it("sans saisie : tiret, objectif, retrait impossible", () => {
    const { container } = setup();
    expect(container.innerHTML).toMatchInlineSnapshot(`"<div class="row-name"><div class="row-line"><h2 class="row-title"><a href="#calendrier/eau">Eau</a></h2><button type="button" class="more" aria-label="Détails et note de Eau" title="Détails et note"><span aria-hidden="true">✎ </span>Note</button></div><p class="goal">Objectif : 8</p></div><div class="row-control"><div class="stepper"><button type="button" class="step" aria-label="Retirer 1 à Eau" disabled="">−</button><span class="amount unset">—</span><button type="button" class="step" aria-label="Ajouter 1 à Eau">+</button></div></div>"`);
  });

  it("objectif atteint, avec note", () => {
    const { container } = setup({ entry: { value: 8, note: "chaud" } });
    expect(container.innerHTML).toMatchInlineSnapshot(`"<div class="row-name"><div class="row-line"><h2 class="row-title"><a href="#calendrier/eau">Eau</a></h2><button type="button" class="more" aria-label="Détails et note de Eau" title="Détails et note"><span aria-hidden="true">✎ </span>Note</button></div><p class="goal">Objectif : 8 · atteint</p><p class="note">chaud</p></div><div class="row-control"><div class="stepper"><button type="button" class="step" aria-label="Retirer 1 à Eau">−</button><span class="amount tone-4" style="--hue: #37474f; --hue-ink: #ffffff;">8<span class="unit"> verres</span><span class="amount-check" aria-hidden="true"> ✓</span></span><button type="button" class="step" aria-label="Ajouter 1 à Eau">+</button></div></div>"`);
  });

  it("sans unité ni objectif, avec décimales", () => {
    const { container } = setup({ calendar: sleep, entry: { value: 7.5 } });
    expect(container.innerHTML).toMatchInlineSnapshot(`"<div class="row-name"><div class="row-line"><h2 class="row-title"><a href="#calendrier/sommeil">Sommeil</a></h2><button type="button" class="more" aria-label="Détails et note de Sommeil" title="Détails et note"><span aria-hidden="true">✎ </span>Note</button></div></div><div class="row-control"><div class="stepper"><button type="button" class="step" aria-label="Retirer 1 à Sommeil">−</button><span class="amount tone-4" style="--hue: #37474f; --hue-ink: #ffffff;">7,5</span><button type="button" class="step" aria-label="Ajouter 1 à Sommeil">+</button></div></div>"`);
  });

  it("un objectif de 0 n'est atteint qu'une fois le jour saisi", () => {
    const zero = { ...water, goal: 0 };
    setup({ calendar: zero });
    expect(document.querySelector(".goal")!.textContent).toBe("Objectif : 0");
  });

  it("objectif « au plus » : atteint jusqu'à l'objectif, dépassé au-delà", () => {
    const cigarettes = { ...water, unit: "", goal: 0, atMost: true };
    const scale = { limit: 0, top: 4 };
    const goal = () => document.querySelector(".goal")!.textContent;
    const first = setup({ calendar: cigarettes, reference: scale });
    expect(goal()).toBe("Objectif : au plus 0");
    first.rerender(<CalendarRow calendar={cigarettes} entry={{ value: 0 }} previous={undefined} reference={scale} onSave={first.onSave} onEdit={first.onEdit} />);
    expect(first.container.innerHTML).toMatchInlineSnapshot(`"<div class="row-name"><div class="row-line"><h2 class="row-title"><a href="#calendrier/eau">Eau</a></h2><button type="button" class="more" aria-label="Détails et note de Eau" title="Détails et note"><span aria-hidden="true">✎ </span>Note</button></div><p class="goal">Objectif : au plus 0 · atteint</p></div><div class="row-control"><div class="stepper"><button type="button" class="step" aria-label="Effacer Eau">−</button><span class="amount tone-1" style="--hue: #37474f; --hue-ink: #ffffff;">0<span class="amount-check" aria-hidden="true"> ✓</span></span><button type="button" class="step" aria-label="Ajouter 1 à Eau">+</button></div></div>"`);
    first.rerender(<CalendarRow calendar={cigarettes} entry={{ value: 3 }} previous={undefined} reference={scale} onSave={first.onSave} onEdit={first.onEdit} />);
    expect(goal()).toBe("Objectif : au plus 0 · dépassé");
    expect(document.querySelector(".amount")!.className).toBe("amount tone-4");
  });

  it("sur une échelle de palette, le chiffre prend la teinte pleine de sa tranche", () => {
    setup({ calendar: { ...water, scale: { palette: "feu", min: 0, max: 9 } }, entry: { value: 0 } });
    expect(document.querySelector(".amount")!.outerHTML).toBe(
      '<span class="amount tone-4" style="--hue: #2e7d32; --hue-ink: #ffffff;">0<span class="unit"> verre</span></span>',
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

  it("« + » et « - » au clavier, sur le chiffre sous le focus, sans descendre sous 0 ni réagir aux autres touches", async () => {
    const { onSave } = setup({ entry: { value: 2, note: "n" } });
    screen.getByRole("button", { name: "Ajouter 1 à Eau" }).focus();
    await userEvent.keyboard("+");
    expect(onSave).toHaveBeenLastCalledWith({ value: 3, note: "n" });
    await userEvent.keyboard("-");
    expect(onSave).toHaveBeenLastCalledWith({ value: 1, note: "n" });
    await userEvent.keyboard("a");
    expect(onSave).toHaveBeenCalledTimes(2);
    const zero = setup({ entry: { value: 0 } });
    screen.getAllByRole("button", { name: "Ajouter 1 à Eau" })[1].focus();
    await userEvent.keyboard("-");
    expect(zero.onSave).not.toHaveBeenCalled();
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
    await userEvent.click(screen.getByRole("button", { name: "Détails et note de Eau" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });
});

describe("CalendarRow — couleurs", () => {
  it("le bouton « … » ouvre la saisie détaillée", async () => {
    const { onEdit } = setup({ calendar: mood });
    await userEvent.click(screen.getByRole("button", { name: "Détails et note de Humeur" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("affiche la légende, la couleur du jour enfoncée", () => {
    const { container } = setup({ calendar: mood, entry: { value: "bof" } });
    expect(container.innerHTML).toMatchInlineSnapshot(`"<div class="row-name"><div class="row-line"><h2 class="row-title"><a href="#calendrier/humeur">Humeur</a></h2><button type="button" class="more" aria-label="Détails et note de Humeur" title="Détails et note"><span aria-hidden="true">✎ </span>Note</button></div></div><div class="row-control"><div class="dots" role="group" aria-label="Couleur du jour pour Humeur"><button type="button" class="dot-choice" aria-pressed="false" title="Bien"><span class="swatch" style="background: rgb(46, 125, 50);" aria-hidden="true"></span><span class="dot-label">Bien</span></button><button type="button" class="dot-choice" aria-pressed="true" title="Bof"><span class="swatch" style="background: rgb(240, 138, 62);" aria-hidden="true"></span><span class="dot-label">Bof</span></button></div></div>"`);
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

describe("CalendarRow — reprendre la veille", () => {
  const same = () => screen.queryByRole("button", { name: /^Comme la veille/ });

  it("un jour vide propose la valeur de la veille, avec son unité, et la saisit d'un geste", async () => {
    const { onSave } = setup({ previous: { value: 6, note: "chaud" } });
    expect(same()!.textContent).toBe("Comme la veille (6 verres)");
    expect(same()!.className).toBe("same");
    await userEvent.click(same()!);
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ value: 6 }, true);
  });

  it("accorde l'unité de la veille : « 1 verre », « 2 verres »", () => {
    const view = setup({ previous: { value: 1 } });
    expect(same()!.textContent).toBe("Comme la veille (1 verre)");
    view.unmount();
    setup({ previous: { value: 2 } });
    expect(same()!.textContent).toBe("Comme la veille (2 verres)");
  });

  it("sans unité, la valeur seule, au nombre de décimales du calendrier", () => {
    setup({ calendar: sleep, previous: { value: 7.5 } });
    expect(same()!.textContent).toBe("Comme la veille (7,5)");
  });

  it("rien à proposer sans veille, ni une fois le jour saisi, ni quand la veille vaut 0, ni pour une couleur disparue", () => {
    const view = setup();
    expect(same()).toBeNull();
    view.rerender(<CalendarRow calendar={water} entry={{ value: 2 }} previous={{ value: 6 }} reference={{ limit: null, top: 8 }} onSave={vi.fn()} onEdit={vi.fn()} />);
    expect(same()).toBeNull();
    view.rerender(<CalendarRow calendar={water} entry={undefined} previous={{ value: 0 }} reference={{ limit: null, top: 8 }} onSave={vi.fn()} onEdit={vi.fn()} />);
    expect(same()).toBeNull();
    view.rerender(<CalendarRow calendar={mood} entry={undefined} previous={{ value: "disparue" }} reference={{ limit: null, top: 0 }} onSave={vi.fn()} onEdit={vi.fn()} />);
    expect(same()).toBeNull();
  });

  it("pour une légende de couleurs, reprend la couleur de la veille par son nom", async () => {
    const { onSave } = setup({ calendar: mood, previous: { value: "bof", note: "n" } });
    expect(same()!.textContent).toBe("Comme la veille (Bof)");
    await userEvent.click(same()!);
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ value: "bof" }, true);
  });

  it("sans unité, la valeur de la veille est seule ; sans saisie, le jour affiche un tiret grisé sans unité", () => {
    const view = setup({ calendar: { ...water, unit: "" }, previous: { value: 3 } });
    expect(same()!.textContent).toBe("Comme la veille (3)");
    view.unmount();
    setup();
    expect(document.querySelector(".amount")!.outerHTML).toBe('<span class="amount unset">—</span>');
  });
});

describe("CalendarRow — effacer et stabilité", () => {
  it("à 0, − efface le jour et se nomme « Effacer » ; sans saisie, il reste éteint", async () => {
    const view = setup({ entry: { value: 0, note: "n" } });
    const clear = screen.getByRole("button", { name: "Effacer Eau" });
    expect(clear).not.toBeDisabled();
    await userEvent.click(clear);
    expect(view.onSave).toHaveBeenCalledExactlyOnceWith(null);
    view.unmount();
    setup();
    expect(screen.getByRole("button", { name: "Retirer 1 à Eau" })).toBeDisabled();
  });

  it("garde la place de « Comme la veille » une fois le jour saisi, mais pas si la carte s'ouvre déjà saisie ou sans veille", () => {
    const view = setup({ previous: { value: 6 } });
    expect(document.querySelector(".same-slot")).toBeNull();
    view.rerender(<CalendarRow calendar={water} entry={{ value: 1 }} previous={{ value: 6 }} reference={{ limit: null, top: 8 }} onSave={vi.fn()} onEdit={vi.fn()} />);
    expect(document.querySelector(".same-slot")!.outerHTML).toBe('<span class="same-slot" aria-hidden="true"></span>');
    expect(document.querySelector(".same")).toBeNull();
    view.unmount();
    setup({ entry: { value: 1 }, previous: { value: 6 } });
    expect(document.querySelector(".same-slot")).toBeNull();
    document.body.innerHTML = "";
    const colours = setup({ calendar: mood, previous: { value: "bien" } });
    colours.rerender(<CalendarRow calendar={mood} entry={{ value: "bof" }} previous={{ value: "bien" }} reference={{ limit: null, top: 0 }} onSave={vi.fn()} onEdit={vi.fn()} />);
    expect(document.querySelector(".same-slot")).not.toBeNull();
    colours.unmount();
    const zero = setup({ previous: { value: 0 } });
    zero.rerender(<CalendarRow calendar={water} entry={{ value: 1 }} previous={{ value: 0 }} reference={{ limit: null, top: 8 }} onSave={vi.fn()} onEdit={vi.fn()} />);
    expect(document.querySelector(".same-slot")).toBeNull();
  });
});

describe("CalendarRow — couleur choisie", () => {
  it("chaque pastille porte son nom en toutes lettres, la choisie le porte en gras et enfoncée", () => {
    const view = setup({ calendar: mood });
    expect(document.querySelector(".row-name .goal")).toBeNull();
    expect([...document.querySelectorAll(".dot-label")].map((label) => label.textContent)).toEqual(["Bien", "Bof"]);
    expect(document.querySelector("[aria-pressed=true]")).toBeNull();
    view.rerender(<CalendarRow calendar={mood} entry={{ value: "bof" }} previous={undefined} reference={{ limit: null, top: 0 }} onSave={vi.fn()} onEdit={vi.fn()} />);
    expect(document.querySelector(".row-name .goal")).toBeNull();
    expect(screen.getByRole("button", { name: "Bof" }).getAttribute("aria-pressed")).toBe("true");
  });
});
