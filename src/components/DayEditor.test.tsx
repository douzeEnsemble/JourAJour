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

describe("DayEditor — calendrier chiffré", () => {
  it("affiche le panneau vide, focus sur le champ", () => {
    const { container } = setup();
    expect(container.innerHTML).toMatchInlineSnapshot(`"<div class="overlay"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="day-editor-title" tabindex="-1"><h2 id="day-editor-title">Samedi 14 novembre</h2><p class="sheet-sub">Eau</p><form class="form" novalidate=""><label for="day-value">Valeur (verres)</label><input id="day-value" inputmode="decimal" autocomplete="off" aria-invalid="false" value=""><label for="day-note">Note (facultative)</label><textarea id="day-note" rows="2" maxlength="200"></textarea><div class="actions"><button type="submit" class="primary">Enregistrer</button><button type="button">Annuler</button></div></form></div></div>"`);
    expect(document.activeElement).toBe(screen.getByLabelText("Valeur (verres)"));
  });

  it("préremplit la valeur (virgule décimale) et la note, et propose d'effacer", () => {
    const { container } = setup({ calendar: sleep, entry: { value: 7.5, note: "bien dormi" } });
    expect(screen.getByLabelText<HTMLInputElement>("Valeur").value).toBe("7,5");
    expect(screen.getByLabelText<HTMLTextAreaElement>("Note (facultative)").value).toBe("bien dormi");
    expect(container.innerHTML).toMatchInlineSnapshot(`"<div class="overlay"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="day-editor-title" tabindex="-1"><h2 id="day-editor-title">Samedi 14 novembre</h2><p class="sheet-sub">Sommeil</p><form class="form" novalidate=""><label for="day-value">Valeur</label><input id="day-value" inputmode="decimal" autocomplete="off" aria-invalid="false" value="7,5"><label for="day-note">Note (facultative)</label><textarea id="day-note" rows="2" maxlength="200">bien dormi</textarea><div class="actions"><button type="submit" class="primary">Enregistrer</button><button type="button">Effacer</button><button type="button">Annuler</button></div></form></div></div>"`);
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
    expect(container.querySelector("form")!.outerHTML).toMatchInlineSnapshot(`"<form class="form" novalidate=""><label for="day-value">Valeur (verres)</label><input id="day-value" inputmode="decimal" autocomplete="off" aria-invalid="true" value="beaucoup" aria-describedby="day-error"><label for="day-note">Note (facultative)</label><textarea id="day-note" rows="2" maxlength="200"></textarea><p id="day-error" class="error" role="alert">Saisissez un nombre positif.</p><div class="actions"><button type="submit" class="primary">Enregistrer</button><button type="button">Annuler</button></div></form>"`);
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
