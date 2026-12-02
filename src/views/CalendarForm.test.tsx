import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_DRAFT } from "../lib/calendars";
import { CalendarForm } from "./CalendarForm";

function setup() {
  const onCreate = vi.fn();
  const view = render(<CalendarForm onCreate={onCreate} />);
  return { onCreate, ...view };
}

describe("CalendarForm", () => {
  it("affiche le formulaire d'un calendrier chiffré", () => {
    const { container } = setup();
    expect(container.innerHTML).toMatchInlineSnapshot(`"<main class="page"><h1 tabindex="-1">Nouveau calendrier</h1><form class="form" novalidate=""><label for="cal-name">Nom</label><input id="cal-name" autocomplete="off" maxlength="40" value=""><fieldset><legend>Type de valeur</legend><label class="choice"><input type="radio" checked="" name="kind"><span><b>Chiffre</b> 6 verres, 7,5 heures, 11 240 pas</span></label><label class="choice"><input type="radio" name="kind"><span><b>Couleurs</b> une couleur par jour, avec votre légende</span></label></fieldset><fieldset><legend>Couleur du calendrier</legend><div class="hues"><label class="choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(46, 125, 50);" aria-hidden="true"></span>Vert</label><label class="choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(156, 204, 101);" aria-hidden="true"></span>Vert clair</label><label class="choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(242, 194, 48);" aria-hidden="true"></span>Jaune</label><label class="choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(240, 138, 62);" aria-hidden="true"></span>Orange</label><label class="choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(198, 40, 40);" aria-hidden="true"></span>Rouge</label><label class="choice"><input type="radio" checked="" name="hue"><span class="swatch" style="background: rgb(30, 99, 198);" aria-hidden="true"></span>Bleu</label><label class="choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(123, 63, 191);" aria-hidden="true"></span>Violet</label><label class="choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(138, 143, 163);" aria-hidden="true"></span>Gris</label></div></fieldset><label for="cal-unit">Unité (facultative)</label><input id="cal-unit" autocomplete="off" maxlength="15" value=""><label for="cal-decimals">Précision</label><select id="cal-decimals"><option value="0">Nombres entiers</option><option value="1">1 décimale</option><option value="2">2 décimales</option></select><label for="cal-goal">Objectif quotidien (facultatif)</label><input id="cal-goal" inputmode="decimal" autocomplete="off" value=""><div class="actions"><button type="submit" class="primary">Créer</button><a class="button" href="#">Annuler</a></div></form></main>"`);
    expect(document.title).toBe("Nouveau calendrier · JourAJour");
  });

  it("crée un calendrier chiffré", async () => {
    const { onCreate } = setup();
    await userEvent.type(screen.getByLabelText("Nom"), "Sommeil");
    await userEvent.click(screen.getByLabelText("Violet"));
    await userEvent.type(screen.getByLabelText("Unité (facultative)"), "h");
    await userEvent.selectOptions(screen.getByLabelText("Précision"), "1");
    await userEvent.type(screen.getByLabelText("Objectif quotidien (facultatif)"), "7,5");
    await userEvent.click(screen.getByRole("button", { name: "Créer" }));
    expect(onCreate).toHaveBeenCalledExactlyOnceWith({ ...DEFAULT_DRAFT, name: "Sommeil", hue: "violet", unit: "h", decimals: 1, goal: "7,5" });
  });

  it("refuse un brouillon invalide et dit pourquoi", async () => {
    const { onCreate } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Créer" }));
    expect(onCreate).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").outerHTML).toBe('<p class="error" role="alert">Donnez un nom au calendrier.</p>');
  });

  it("édite la légende d'un calendrier en couleurs", async () => {
    const { onCreate, container } = setup();
    await userEvent.type(screen.getByLabelText("Nom"), "Humeur");
    await userEvent.click(screen.getByLabelText(/Couleurs/));
    expect(screen.getByLabelText(/Couleurs/)).toBeChecked();
    expect(screen.getByLabelText(/Chiffre/)).not.toBeChecked();
    expect(container.querySelector("fieldset:last-of-type")!.outerHTML).toMatchInlineSnapshot(`"<fieldset><legend>Légende</legend><ol class="options"><li><span class="swatch" style="background: rgb(46, 125, 50);" aria-hidden="true"></span><label for="option-label-0" class="sr-only">Nom de la couleur 1</label><input id="option-label-0" autocomplete="off" maxlength="20" value="Super"><label for="option-hue-0" class="sr-only">Teinte de la couleur 1</label><select id="option-hue-0"><option value="vert">Vert</option><option value="vert-clair">Vert clair</option><option value="jaune">Jaune</option><option value="orange">Orange</option><option value="rouge">Rouge</option><option value="bleu">Bleu</option><option value="violet">Violet</option><option value="gris">Gris</option></select><button type="button" aria-label="Retirer la couleur 1">✕</button></li><li><span class="swatch" style="background: rgb(156, 204, 101);" aria-hidden="true"></span><label for="option-label-1" class="sr-only">Nom de la couleur 2</label><input id="option-label-1" autocomplete="off" maxlength="20" value="Bien"><label for="option-hue-1" class="sr-only">Teinte de la couleur 2</label><select id="option-hue-1"><option value="vert">Vert</option><option value="vert-clair">Vert clair</option><option value="jaune">Jaune</option><option value="orange">Orange</option><option value="rouge">Rouge</option><option value="bleu">Bleu</option><option value="violet">Violet</option><option value="gris">Gris</option></select><button type="button" aria-label="Retirer la couleur 2">✕</button></li><li><span class="swatch" style="background: rgb(240, 138, 62);" aria-hidden="true"></span><label for="option-label-2" class="sr-only">Nom de la couleur 3</label><input id="option-label-2" autocomplete="off" maxlength="20" value="Bof"><label for="option-hue-2" class="sr-only">Teinte de la couleur 3</label><select id="option-hue-2"><option value="vert">Vert</option><option value="vert-clair">Vert clair</option><option value="jaune">Jaune</option><option value="orange">Orange</option><option value="rouge">Rouge</option><option value="bleu">Bleu</option><option value="violet">Violet</option><option value="gris">Gris</option></select><button type="button" aria-label="Retirer la couleur 3">✕</button></li><li><span class="swatch" style="background: rgb(198, 40, 40);" aria-hidden="true"></span><label for="option-label-3" class="sr-only">Nom de la couleur 4</label><input id="option-label-3" autocomplete="off" maxlength="20" value="Mauvais"><label for="option-hue-3" class="sr-only">Teinte de la couleur 4</label><select id="option-hue-3"><option value="vert">Vert</option><option value="vert-clair">Vert clair</option><option value="jaune">Jaune</option><option value="orange">Orange</option><option value="rouge">Rouge</option><option value="bleu">Bleu</option><option value="violet">Violet</option><option value="gris">Gris</option></select><button type="button" aria-label="Retirer la couleur 4">✕</button></li></ol><button type="button">Ajouter une couleur</button></fieldset>"`);
    expect(screen.getByLabelText<HTMLInputElement>("Nom de la couleur 2").value).toBe("Bien");
    await userEvent.clear(screen.getByLabelText("Nom de la couleur 2"));
    await userEvent.type(screen.getByLabelText("Nom de la couleur 2"), "Calme");
    await userEvent.selectOptions(screen.getByLabelText("Teinte de la couleur 2"), "bleu");
    await userEvent.click(screen.getByRole("button", { name: "Retirer la couleur 4" }));
    await userEvent.click(screen.getByRole("button", { name: "Retirer la couleur 3" }));
    expect(screen.getByRole("button", { name: "Retirer la couleur 1" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Créer" }));
    expect(onCreate).toHaveBeenCalledExactlyOnceWith({
      ...DEFAULT_DRAFT,
      name: "Humeur",
      kind: "palette",
      options: [
        { label: "Super", hue: "vert" },
        { label: "Calme", hue: "bleu" },
      ],
    });
  });

  it("ajoute des couleurs jusqu'à huit, avec des teintes différentes", async () => {
    setup();
    await userEvent.click(screen.getByLabelText(/Couleurs/));
    const add = screen.getByRole("button", { name: "Ajouter une couleur" });
    for (let i = 0; i < 4; i++) await userEvent.click(add);
    expect(add).toBeDisabled();
    expect(screen.getAllByRole("textbox")).toHaveLength(9);
    expect(screen.getByLabelText<HTMLInputElement>("Nom de la couleur 5").value).toBe("");
    expect(screen.getByLabelText<HTMLSelectElement>("Teinte de la couleur 5").value).toBe("rouge");
    expect(screen.getByLabelText<HTMLSelectElement>("Teinte de la couleur 8").value).toBe("gris");
    expect(screen.getByRole("button", { name: "Retirer la couleur 1" })).toBeEnabled();
  });

  it("revient au type chiffre", async () => {
    setup();
    await userEvent.click(screen.getByLabelText(/Couleurs/));
    await userEvent.click(screen.getByLabelText(/Chiffre/));
    expect(screen.getByLabelText("Précision")).toBeInTheDocument();
  });
  it("garde la page en place à l'envoi du formulaire", () => {
    setup();
    expect(fireEvent.submit(document.querySelector("form")!)).toBe(false);
  });
});
