import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { mood, sleep, water } from "../test/fixtures";
import { DayEditor } from "./DayEditor";

function setup(props: Partial<Parameters<typeof DayEditor>[0]> = {}) {
  const onSave = vi.fn();
  const onClose = vi.fn();
  const view = render(<DayEditor calendar={water} day="2026-11-14" entry={undefined} onSave={onSave} onClose={onClose} {...props} />);
  return { onSave, onClose, ...view };
}

describe("DayEditor — voile", () => {
  it("toucher le voile après une modification ne ferme pas la feuille et le dit ; sans modification, il la ferme", async () => {
    const { onClose } = setup();
    const overlay = document.querySelector(".overlay")!;
    await userEvent.type(screen.getByLabelText("Valeur (verres)"), "3");
    expect(document.querySelector(".hint")).toBeNull();
    await userEvent.click(screen.getByRole("dialog"));
    expect(document.querySelector(".hint")).toBeNull();
    await userEvent.click(overlay);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toBe("Modifications non enregistrées : Enregistrer, ou Annuler pour les abandonner.");
    await userEvent.clear(screen.getByLabelText("Valeur (verres)"));
    expect(screen.queryByRole("status")).toBeNull();
    await userEvent.click(overlay);
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe("DayEditor — calendrier chiffré", () => {
  it("dit quand la valeur sort de l'échelle de couleurs, et pas avant", async () => {
    setup({ calendar: { ...water, scale: { palette: "feu", min: 0, max: 9 } }, entry: { value: 9 } });
    const field = screen.getByLabelText("Valeur (verres)");
    const hint = () => document.querySelector(".hint")?.textContent;
    expect(hint()).toBeUndefined();
    await userEvent.type(field, "0");
    expect(hint()).toBe("Hors de l'échelle de couleurs (0 à 9) : la couleur est celle de la tranche la plus proche.");
    await userEvent.clear(field);
    await userEvent.type(field, "0");
    expect(hint()).toBeUndefined();
    await userEvent.clear(field);
    expect(hint()).toBeUndefined();
  });

  it("une valeur sous le minimum de l'échelle est aussi signalée ; sans échelle, jamais", async () => {
    const view = setup({ calendar: { ...water, scale: { palette: "feu", min: 2, max: 9 } }, entry: { value: 1 } });
    expect(document.querySelector(".hint")!.textContent).toContain("(2 à 9)");
    const field = screen.getByLabelText("Valeur (verres)");
    await userEvent.clear(field);
    expect(document.querySelector(".hint")).toBeNull();
    await userEvent.type(field, "2");
    expect(document.querySelector(".hint")).toBeNull();
    view.unmount();
    setup({ entry: { value: 100 } });
    expect(document.querySelector(".hint")).toBeNull();
  });

  it("− et + réécrivent le champ du pas du calendrier, sans descendre sous 0 ni partir d'un texte invalide", async () => {
    setup({ calendar: { ...water, decimals: 1, step: 0.5 }, entry: { value: 1 } });
    const field = screen.getByLabelText<HTMLInputElement>("Valeur (verres)");
    await userEvent.click(screen.getByRole("button", { name: "Augmenter de 0,5" }));
    expect(field.value).toBe("1,5");
    await userEvent.click(screen.getByRole("button", { name: "Diminuer de 0,5" }));
    expect(field.value).toBe("1");
    await userEvent.click(screen.getByRole("button", { name: "Diminuer de 0,5" }));
    await userEvent.click(screen.getByRole("button", { name: "Diminuer de 0,5" }));
    expect(field.value).toBe("0");
    await userEvent.clear(field);
    await userEvent.type(field, "abc");
    await userEvent.click(screen.getByRole("button", { name: "Diminuer de 0,5" }));
    expect(field.value).toBe("0");
    await userEvent.click(screen.getByRole("button", { name: "Augmenter de 0,5" }));
    expect(field.value).toBe("0,5");
  });

  it("un pas entier s'annonce sans décimale, même sur un calendrier à décimales", () => {
    setup({ calendar: { ...water, decimals: 2, step: 2 } });
    expect(screen.getByRole("button", { name: "Augmenter de 2" })).toBeInTheDocument();
  });

  it("− et + effacent l'erreur affichée", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Augmenter de 1" }));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("propose les valeurs récentes : un appui remplit le champ, la valeur courante est enfoncée", async () => {
    const { container } = setup({ suggestions: [3, 6.5], calendar: { ...water, decimals: 1 }, entry: { value: 3 } });
    expect(container.querySelector(".quick")!.outerHTML).toBe(
      '<div class="quick" role="group" aria-label="Valeurs récentes"><span aria-hidden="true">Récentes :</span><button type="button" class="chip" aria-pressed="true">3,0</button><button type="button" class="chip" aria-pressed="false">6,5</button></div>',
    );
    await userEvent.click(screen.getByRole("button", { name: "6,5" }));
    expect(screen.getByLabelText<HTMLInputElement>("Valeur (verres)").value).toBe("6,5");
    expect(screen.getByRole("button", { name: "6,5" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("sans valeur récente, pas de raccourcis", () => {
    const { container } = setup();
    expect(container.querySelector(".quick")).toBeNull();
  });

  it("affiche le panneau vide, focus sur le champ", () => {
    const { container } = setup();
    expect(container.innerHTML).toMatchInlineSnapshot(`"<div class="overlay"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="day-editor-title" tabindex="-1"><h2 id="day-editor-title">Samedi 14 novembre</h2><p class="sheet-sub">Eau</p><form class="form" novalidate=""><label for="day-value">Valeur (verres)</label><div class="day-stepper"><input id="day-value" inputmode="decimal" autocomplete="off" aria-invalid="false" value=""><button type="button" class="step step-less" aria-label="Diminuer de 1">−</button><button type="button" class="step step-more" aria-label="Augmenter de 1">+</button></div><label for="day-note">Note (facultative)</label><textarea id="day-note" rows="2" maxlength="200"></textarea><div class="actions"><button type="submit" class="primary">Enregistrer</button><button type="button">Annuler</button></div></form></div></div>"`);
    expect(document.activeElement).toBe(screen.getByLabelText("Valeur (verres)"));
  });

  it("préremplit la valeur (virgule décimale) et la note, et propose d'effacer", () => {
    const { container } = setup({ calendar: sleep, entry: { value: 7.5, note: "bien dormi" } });
    expect(screen.getByLabelText<HTMLInputElement>("Valeur").value).toBe("7,5");
    expect(screen.getByLabelText<HTMLTextAreaElement>("Note (facultative)").value).toBe("bien dormi");
    expect(container.innerHTML).toMatchInlineSnapshot(`"<div class="overlay"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="day-editor-title" tabindex="-1"><h2 id="day-editor-title">Samedi 14 novembre</h2><p class="sheet-sub">Sommeil</p><form class="form" novalidate=""><label for="day-value">Valeur</label><div class="day-stepper"><input id="day-value" inputmode="decimal" autocomplete="off" aria-invalid="false" value="7,5"><button type="button" class="step step-less" aria-label="Diminuer de 1">−</button><button type="button" class="step step-more" aria-label="Augmenter de 1">+</button></div><label for="day-note">Note (facultative)</label><textarea id="day-note" rows="2" maxlength="200">bien dormi</textarea><div class="actions"><button type="submit" class="primary">Enregistrer</button><button type="button">Effacer</button><button type="button">Annuler</button></div></form></div></div>"`);
  });

  it("enregistre la valeur arrondie et la note sans espaces", async () => {
    const { onSave } = setup();
    await userEvent.type(screen.getByLabelText("Valeur (verres)"), "7,6");
    await userEvent.type(screen.getByLabelText("Note (facultative)"), "  chaud  ");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ value: 8, note: "chaud" });
  });

  it("enregistre sans note quand elle est vide", async () => {
    const { onSave } = setup();
    await userEvent.type(screen.getByLabelText("Valeur (verres)"), "0");
    await userEvent.type(screen.getByLabelText("Note (facultative)"), "  ");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ value: 0 });
  });

  it("signale une valeur invalide sans enregistrer", async () => {
    const { onSave, container } = setup();
    await userEvent.type(screen.getByLabelText("Valeur (verres)"), "beaucoup");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSave).not.toHaveBeenCalled();
    expect(container.querySelector("form")!.outerHTML).toMatchInlineSnapshot(`"<form class="form" novalidate=""><label for="day-value">Valeur (verres)</label><div class="day-stepper"><input id="day-value" inputmode="decimal" autocomplete="off" aria-invalid="true" value="beaucoup" aria-describedby="day-error"><button type="button" class="step step-less" aria-label="Diminuer de 1">−</button><button type="button" class="step step-more" aria-label="Augmenter de 1">+</button></div><label for="day-note">Note (facultative)</label><textarea id="day-note" rows="2" maxlength="200"></textarea><p id="day-error" class="error" role="alert">Saisissez un nombre positif, avec une virgule ou un point (7,5).</p><div class="actions"><button type="submit" class="primary">Enregistrer</button><button type="button">Annuler</button></div></form>"`);
  });

  it("efface, annule, et se ferme avec Échap", async () => {
    const { onSave, onClose } = setup({ entry: { value: 3 } });
    await userEvent.click(screen.getByRole("button", { name: "Effacer" }));
    expect(onSave).toHaveBeenCalledExactlyOnceWith(null);
    await userEvent.click(screen.getByRole("button", { name: "Annuler" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Enter" });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe("DayEditor — toucher le voile", () => {
  it("ferme la feuille tant que rien n'a changé ; un toucher dans la feuille ne la ferme pas", async () => {
    const { onClose, container } = setup({ entry: { value: 4, note: "chaud" } });
    await userEvent.click(screen.getByRole("dialog"));
    await userEvent.click(screen.getByLabelText("Note (facultative)"));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(container.querySelector(".overlay")!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("ne la ferme pas avec une valeur ou une note modifiée, mais la ferme si on revient au départ", async () => {
    const { onClose, container } = setup({ entry: { value: 4, note: "chaud" } });
    const veil = container.querySelector(".overlay")!;
    await userEvent.type(screen.getByLabelText("Valeur (verres)"), "5");
    await userEvent.click(veil);
    await userEvent.type(screen.getByLabelText("Note (facultative)"), "!");
    await userEvent.click(veil);
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.type(screen.getByLabelText("Valeur (verres)"), "{Backspace}");
    await userEvent.type(screen.getByLabelText("Note (facultative)"), "{Backspace}");
    await userEvent.click(veil);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("sans note au départ, le voile ferme tant que rien n'est tapé", async () => {
    const withValue = setup({ entry: { value: 4 } });
    await userEvent.click(withValue.container.querySelector(".overlay")!);
    expect(withValue.onClose).toHaveBeenCalledTimes(1);
    withValue.unmount();
    const empty = setup();
    expect(screen.getByLabelText<HTMLTextAreaElement>("Note (facultative)").value).toBe("");
    await userEvent.click(empty.container.querySelector(".overlay")!);
    expect(empty.onClose).toHaveBeenCalledTimes(1);
  });

  it("sans saisie de départ, taper une valeur ou une note retient aussi le voile", async () => {
    const { onClose, container } = setup();
    await userEvent.type(screen.getByLabelText("Note (facultative)"), "a");
    await userEvent.click(container.querySelector(".overlay")!);
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("DayEditor — calendrier en couleurs", () => {
  it("affiche la légende à cocher", () => {
    const { container } = setup({ calendar: mood, entry: { value: "bof" } });
    expect(screen.getByLabelText<HTMLInputElement>("Bof").checked).toBe(true);
    expect(screen.getByLabelText<HTMLInputElement>("Bien").checked).toBe(false);
    expect(container.querySelector("fieldset")!.outerHTML).toMatchInlineSnapshot(`"<fieldset><legend>Couleur du jour</legend><label class="choice"><input type="radio" name="day-choice"><span class="swatch" style="background: rgb(46, 125, 50);" aria-hidden="true"></span>Bien</label><label class="choice"><input type="radio" checked="" name="day-choice"><span class="swatch" style="background: rgb(240, 138, 62);" aria-hidden="true"></span>Bof</label></fieldset>"`);
  });

  it("enregistre la couleur choisie", async () => {
    const { onSave } = setup({ calendar: mood });
    await userEvent.click(screen.getByLabelText("Bien"));
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ value: "bien" });
  });

  it("exige une couleur", async () => {
    const { onSave, container } = setup({ calendar: mood });
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSave).not.toHaveBeenCalled();
    expect(container.querySelector("fieldset")!.outerHTML).toContain('aria-describedby="day-error"');
    expect(screen.getByRole("alert").outerHTML).toBe('<p id="day-error" class="error" role="alert">Choisissez une couleur.</p>');
  });
  it("garde la page en place à l'envoi du formulaire", () => {
    setup();
    expect(fireEvent.submit(document.querySelector("form")!)).toBe(false);
  });
});
