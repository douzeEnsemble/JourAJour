import { fireEvent, render, screen, within } from "@testing-library/react";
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
    expect(container.innerHTML).toMatchInlineSnapshot(`"<main class="page"><h1 tabindex="-1">Nouveau calendrier</h1><form class="form" novalidate=""><label for="cal-name">Nom</label><input id="cal-name" autocomplete="off" maxlength="40" value=""><fieldset><legend>Type de valeur</legend><label class="choice"><input type="radio" checked="" name="kind"><span><b>Chiffre</b> 6 verres, 7,5 heures, 11 240 pas</span></label><label class="choice"><input type="radio" name="kind"><span><b>Couleurs</b> une couleur par jour, avec votre légende</span></label></fieldset><fieldset><legend>Couleur du calendrier</legend><div class="hues"><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(198, 40, 40);" aria-hidden="true"></span>Rouge</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(173, 20, 87);" aria-hidden="true"></span>Framboise</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(240, 98, 146);" aria-hidden="true"></span>Rose</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(255, 138, 101);" aria-hidden="true"></span>Corail</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(240, 138, 62);" aria-hidden="true"></span>Orange</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(255, 179, 0);" aria-hidden="true"></span>Ambre</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(242, 194, 48);" aria-hidden="true"></span>Jaune</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(115, 106, 18);" aria-hidden="true"></span>Olive</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(156, 204, 101);" aria-hidden="true"></span>Vert clair</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(46, 125, 50);" aria-hidden="true"></span>Vert</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(77, 182, 172);" aria-hidden="true"></span>Menthe</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(0, 118, 127);" aria-hidden="true"></span>Turquoise</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(79, 195, 247);" aria-hidden="true"></span>Bleu ciel</label><label class="hue-choice"><input type="radio" checked="" name="hue"><span class="swatch" style="background: rgb(30, 99, 198);" aria-hidden="true"></span>Bleu</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(57, 73, 171);" aria-hidden="true"></span>Indigo</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(179, 157, 219);" aria-hidden="true"></span>Lavande</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(123, 63, 191);" aria-hidden="true"></span>Violet</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(123, 31, 90);" aria-hidden="true"></span>Prune</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(121, 85, 72);" aria-hidden="true"></span>Marron</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(215, 196, 163);" aria-hidden="true"></span>Sable</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(138, 143, 163);" aria-hidden="true"></span>Gris</label><label class="hue-choice"><input type="radio" name="hue"><span class="swatch" style="background: rgb(55, 71, 79);" aria-hidden="true"></span>Ardoise</label></div></fieldset><label for="cal-unit">Unité (facultative)</label><input id="cal-unit" autocomplete="off" maxlength="15" value=""><label for="cal-decimals">Précision</label><select id="cal-decimals"><option value="0">Nombres entiers</option><option value="1">1 décimale</option><option value="2">2 décimales</option></select><label for="cal-goal">Objectif quotidien (facultatif)</label><input id="cal-goal" inputmode="decimal" autocomplete="off" value=""><div class="actions"><button type="submit" class="primary">Créer</button><a class="button" href="#">Annuler</a></div></form></main>"`);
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
    const [palettes, legend] = [...container.querySelectorAll("fieldset")].slice(-2);
    expect(palettes.outerHTML).toMatchInlineSnapshot(`"<fieldset><legend>Palette</legend><div class="palettes"><button type="button" class="palette" aria-pressed="true"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(46, 125, 50);"></span><span class="swatch" style="background: rgb(156, 204, 101);"></span><span class="swatch" style="background: rgb(242, 194, 48);"></span><span class="swatch" style="background: rgb(240, 138, 62);"></span><span class="swatch" style="background: rgb(198, 40, 40);"></span></span>Du vert au rouge</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(46, 125, 50);"></span><span class="swatch" style="background: rgb(242, 194, 48);"></span><span class="swatch" style="background: rgb(198, 40, 40);"></span></span>Feu tricolore</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(79, 195, 247);"></span><span class="swatch" style="background: rgb(30, 99, 198);"></span><span class="swatch" style="background: rgb(57, 73, 171);"></span></span>Bleus</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(242, 194, 48);"></span><span class="swatch" style="background: rgb(255, 179, 0);"></span><span class="swatch" style="background: rgb(240, 138, 62);"></span><span class="swatch" style="background: rgb(255, 138, 101);"></span><span class="swatch" style="background: rgb(198, 40, 40);"></span><span class="swatch" style="background: rgb(173, 20, 87);"></span></span>Chaud</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(77, 182, 172);"></span><span class="swatch" style="background: rgb(0, 118, 127);"></span><span class="swatch" style="background: rgb(79, 195, 247);"></span><span class="swatch" style="background: rgb(30, 99, 198);"></span><span class="swatch" style="background: rgb(57, 73, 171);"></span><span class="swatch" style="background: rgb(123, 63, 191);"></span></span>Froid</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(240, 98, 146);"></span><span class="swatch" style="background: rgb(215, 196, 163);"></span><span class="swatch" style="background: rgb(77, 182, 172);"></span><span class="swatch" style="background: rgb(79, 195, 247);"></span><span class="swatch" style="background: rgb(179, 157, 219);"></span></span>Pastel</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(215, 196, 163);"></span><span class="swatch" style="background: rgb(115, 106, 18);"></span><span class="swatch" style="background: rgb(121, 85, 72);"></span><span class="swatch" style="background: rgb(55, 71, 79);"></span></span>Terre</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(198, 40, 40);"></span><span class="swatch" style="background: rgb(240, 138, 62);"></span><span class="swatch" style="background: rgb(242, 194, 48);"></span><span class="swatch" style="background: rgb(46, 125, 50);"></span><span class="swatch" style="background: rgb(30, 99, 198);"></span><span class="swatch" style="background: rgb(123, 63, 191);"></span></span>Arc-en-ciel</button></div></fieldset>"`);
    expect(legend.outerHTML).toMatchInlineSnapshot(`"<fieldset><legend>Légende</legend><ol class="options"><li><label for="option-label-0" class="sr-only">Nom de la couleur 1</label><input id="option-label-0" autocomplete="off" maxlength="20" value="Super"><button type="button" class="hue-toggle" aria-expanded="false" aria-label="Teinte de la couleur 1 : Vert"><span class="swatch" style="background: rgb(46, 125, 50);" aria-hidden="true"></span><span aria-hidden="true">▾</span></button><button type="button" aria-label="Retirer la couleur 1">✕</button></li><li><label for="option-label-1" class="sr-only">Nom de la couleur 2</label><input id="option-label-1" autocomplete="off" maxlength="20" value="Bien"><button type="button" class="hue-toggle" aria-expanded="false" aria-label="Teinte de la couleur 2 : Vert clair"><span class="swatch" style="background: rgb(156, 204, 101);" aria-hidden="true"></span><span aria-hidden="true">▾</span></button><button type="button" aria-label="Retirer la couleur 2">✕</button></li><li><label for="option-label-2" class="sr-only">Nom de la couleur 3</label><input id="option-label-2" autocomplete="off" maxlength="20" value="Bof"><button type="button" class="hue-toggle" aria-expanded="false" aria-label="Teinte de la couleur 3 : Orange"><span class="swatch" style="background: rgb(240, 138, 62);" aria-hidden="true"></span><span aria-hidden="true">▾</span></button><button type="button" aria-label="Retirer la couleur 3">✕</button></li><li><label for="option-label-3" class="sr-only">Nom de la couleur 4</label><input id="option-label-3" autocomplete="off" maxlength="20" value="Mauvais"><button type="button" class="hue-toggle" aria-expanded="false" aria-label="Teinte de la couleur 4 : Rouge"><span class="swatch" style="background: rgb(198, 40, 40);" aria-hidden="true"></span><span aria-hidden="true">▾</span></button><button type="button" aria-label="Retirer la couleur 4">✕</button></li></ol><button type="button">Ajouter une couleur</button></fieldset>"`);
    expect(screen.getByLabelText<HTMLInputElement>("Nom de la couleur 2").value).toBe("Bien");
    await userEvent.clear(screen.getByLabelText("Nom de la couleur 2"));
    await userEvent.type(screen.getByLabelText("Nom de la couleur 2"), "Calme");
    await userEvent.click(screen.getByRole("button", { name: "Teinte de la couleur 2 : Vert clair" }));
    await userEvent.click(within(screen.getByRole("group", { name: "Teinte de la couleur 2" })).getByLabelText("Bleu ciel"));
    expect(screen.queryByRole("group", { name: "Teinte de la couleur 2" })).toBeNull();
    expect(screen.getByRole("button", { name: "Teinte de la couleur 2 : Bleu ciel" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Du vert au rouge" }).getAttribute("aria-pressed")).toBe("false");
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
        { label: "Calme", hue: "bleu-ciel" },
      ],
    });
  });

  it("une palette recolore la légende sans toucher aux noms", async () => {
    const { onCreate } = setup();
    await userEvent.type(screen.getByLabelText("Nom"), "Sport");
    await userEvent.click(screen.getByLabelText(/Couleurs/));
    const pressed = () => screen.getAllByRole("button", { pressed: true }).map((b) => b.textContent);
    expect(pressed()).toEqual(["Du vert au rouge"]);
    await userEvent.click(screen.getByRole("button", { name: "Retirer la couleur 4" }));
    expect(screen.queryAllByRole("button", { pressed: true })).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "Feu tricolore" }));
    expect(pressed()).toEqual(["Du vert au rouge", "Feu tricolore"]);
    await userEvent.click(screen.getByRole("button", { name: "Bleus" }));
    expect(pressed()).toEqual(["Bleus"]);
    await userEvent.click(screen.getByRole("button", { name: "Créer" }));
    expect(onCreate).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        options: [
          { label: "Super", hue: "bleu-ciel" },
          { label: "Bien", hue: "bleu" },
          { label: "Bof", hue: "indigo" },
        ],
      }),
    );
  });

  it("chaque couleur de la légende a son propre groupe de teintes", async () => {
    setup();
    await userEvent.click(screen.getByLabelText(/Couleurs/));
    await userEvent.click(screen.getByRole("button", { name: "Teinte de la couleur 1 : Vert" }));
    await userEvent.click(screen.getByRole("button", { name: "Teinte de la couleur 2 : Vert clair" }));
    const checked = (n: number) =>
      within(screen.getByRole("group", { name: `Teinte de la couleur ${n}` })).getByRole("radio", { checked: true });
    expect(checked(1)).toHaveAccessibleName("Vert");
    expect(checked(2)).toHaveAccessibleName("Vert clair");
    expect(checked(2).getAttribute("name")).toBe("option-hue-1");
  });

  it("ajoute des couleurs jusqu'à huit, avec des teintes pas encore prises", async () => {
    setup();
    await userEvent.click(screen.getByLabelText(/Couleurs/));
    const add = screen.getByRole("button", { name: "Ajouter une couleur" });
    for (let i = 0; i < 4; i++) await userEvent.click(add);
    expect(add).toBeDisabled();
    expect(screen.getAllByRole("textbox")).toHaveLength(9);
    expect(screen.getByLabelText<HTMLInputElement>("Nom de la couleur 5").value).toBe("");
    expect(screen.getByRole("button", { name: "Teinte de la couleur 5 : Framboise" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Teinte de la couleur 8 : Ambre" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retirer la couleur 1" })).toBeEnabled();
    expect(screen.queryAllByRole("button", { pressed: true })).toEqual([]);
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
