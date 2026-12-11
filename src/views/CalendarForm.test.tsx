import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_DRAFT, draftOf, type Calendar } from "../lib/calendars";
import { mood, sleep, water } from "../test/fixtures";
import type { Entries } from "../lib/entries";
import { CalendarForm } from "./CalendarForm";

function setup() {
  const onSave = vi.fn();
  const view = render(<CalendarForm onSave={onSave} />);
  return { onSave, ...view };
}

describe("CalendarForm", () => {
  it("affiche le formulaire d'un calendrier chiffré", () => {
    const { container } = setup();
    expect(container.innerHTML).toMatchInlineSnapshot(`"<main class="page"><h1 tabindex="-1">Nouveau calendrier</h1><form class="form" novalidate=""><label for="cal-name">Nom</label><input id="cal-name" autocomplete="off" maxlength="40" value=""><fieldset class="kind"><legend>Type de valeur</legend><label class="choice"><input type="radio" checked="" name="kind"><span><b>Chiffre</b> 6 verres, 7,5 heures, 11 240 pas</span></label><label class="choice"><input type="radio" name="kind"><span><b>Couleurs</b> une couleur par jour, avec votre légende</span></label></fieldset><label for="cal-unit">Unité (facultative)</label><input id="cal-unit" autocomplete="off" maxlength="15" value=""><label for="cal-goal">Objectif quotidien (facultatif)</label><input id="cal-goal" inputmode="decimal" autocomplete="off" value=""><label class="choice"><input type="checkbox"><span>Objectif à ne pas dépasser (moins, c'est mieux)</span></label><details class="advanced"><summary>Réglages avancés <small>précision, pas, couleurs</small></summary><div class="form"><label for="cal-decimals">Précision</label><select id="cal-decimals"><option value="0">Nombres entiers</option><option value="1">1 décimale</option><option value="2">2 décimales</option></select><label for="cal-step">Pas des boutons + et −</label><input id="cal-step" inputmode="decimal" autocomplete="off" value="1"><fieldset><legend>Couleurs selon la valeur (facultatif)</legend><p class="hint">Sans palette, le chiffre prend la teinte du calendrier, plus soutenue vers l'objectif.</p><div class="palettes"><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(46, 125, 50);"></span><span class="swatch" style="background: rgb(156, 204, 101);"></span><span class="swatch" style="background: rgb(242, 194, 48);"></span><span class="swatch" style="background: rgb(240, 138, 62);"></span><span class="swatch" style="background: rgb(198, 40, 40);"></span></span>Du vert au rouge</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(46, 125, 50);"></span><span class="swatch" style="background: rgb(242, 194, 48);"></span><span class="swatch" style="background: rgb(198, 40, 40);"></span></span>Feu tricolore</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(79, 195, 247);"></span><span class="swatch" style="background: rgb(30, 99, 198);"></span><span class="swatch" style="background: rgb(57, 73, 171);"></span></span>Bleus</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(242, 194, 48);"></span><span class="swatch" style="background: rgb(255, 179, 0);"></span><span class="swatch" style="background: rgb(240, 138, 62);"></span><span class="swatch" style="background: rgb(255, 138, 101);"></span><span class="swatch" style="background: rgb(198, 40, 40);"></span><span class="swatch" style="background: rgb(173, 20, 87);"></span></span>Chaud</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(77, 182, 172);"></span><span class="swatch" style="background: rgb(0, 118, 127);"></span><span class="swatch" style="background: rgb(79, 195, 247);"></span><span class="swatch" style="background: rgb(30, 99, 198);"></span><span class="swatch" style="background: rgb(57, 73, 171);"></span><span class="swatch" style="background: rgb(123, 63, 191);"></span></span>Froid</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(240, 98, 146);"></span><span class="swatch" style="background: rgb(215, 196, 163);"></span><span class="swatch" style="background: rgb(77, 182, 172);"></span><span class="swatch" style="background: rgb(79, 195, 247);"></span><span class="swatch" style="background: rgb(179, 157, 219);"></span></span>Pastel</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(215, 196, 163);"></span><span class="swatch" style="background: rgb(115, 106, 18);"></span><span class="swatch" style="background: rgb(121, 85, 72);"></span><span class="swatch" style="background: rgb(55, 71, 79);"></span></span>Terre</button><button type="button" class="palette" aria-pressed="false"><span class="palette-swatches" aria-hidden="true"><span class="swatch" style="background: rgb(198, 40, 40);"></span><span class="swatch" style="background: rgb(240, 138, 62);"></span><span class="swatch" style="background: rgb(242, 194, 48);"></span><span class="swatch" style="background: rgb(46, 125, 50);"></span><span class="swatch" style="background: rgb(30, 99, 198);"></span><span class="swatch" style="background: rgb(123, 63, 191);"></span></span>Arc-en-ciel</button></div></fieldset></div></details><div class="actions"><button type="submit" class="primary">Créer</button><a class="button" href="#">Annuler</a></div></form></main>"`);
    expect(document.title).toBe("Nouveau calendrier · JourAJour");
  });

  it("crée un calendrier chiffré", async () => {
    const { onSave } = setup();
    await userEvent.type(screen.getByLabelText("Nom"), "Sommeil");
    await userEvent.type(screen.getByLabelText("Unité (facultative)"), "h");
    await userEvent.selectOptions(screen.getByLabelText("Précision"), "1");
    await userEvent.clear(screen.getByLabelText("Pas des boutons + et −"));
    await userEvent.type(screen.getByLabelText("Pas des boutons + et −"), "0,5");
    await userEvent.type(screen.getByLabelText("Objectif quotidien (facultatif)"), "7,5");
    await userEvent.click(screen.getByRole("button", { name: "Créer" }));
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ ...DEFAULT_DRAFT, name: "Sommeil", unit: "h", decimals: 1, step: "0,5", goal: "7,5" });
  });

  it("colore les chiffres selon une palette, entre un minimum et un maximum", async () => {
    const { onSave, container } = setup();
    await userEvent.type(screen.getByLabelText("Nom"), "Sommeil");
    expect(screen.queryByLabelText("Minimum (première couleur)")).toBeNull();
    const fieldset = screen.getByRole("group", { name: "Couleurs selon la valeur (facultatif)" });
    await userEvent.click(within(fieldset).getByRole("button", { name: "Feu tricolore" }));
    expect(within(fieldset).getByRole("button", { name: "Feu tricolore" })).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelector(".scale-range")!.outerHTML).toMatchInlineSnapshot(`"<div class="scale-range"><label for="cal-scale-min">Minimum (première couleur)</label><input id="cal-scale-min" inputmode="decimal" autocomplete="off" value=""><label for="cal-scale-max">Maximum (dernière couleur)</label><input id="cal-scale-max" inputmode="decimal" autocomplete="off" value=""></div>"`);
    await userEvent.type(screen.getByLabelText("Minimum (première couleur)"), "4");
    await userEvent.type(screen.getByLabelText("Maximum (dernière couleur)"), "9");
    await userEvent.click(screen.getByRole("button", { name: "Créer" }));
    expect(onSave).toHaveBeenLastCalledWith({ ...DEFAULT_DRAFT, name: "Sommeil", scale: "feu", scaleMin: "4", scaleMax: "9" });
    // Un second clic sur la palette choisie la retire.
    await userEvent.click(within(fieldset).getByRole("button", { name: "Feu tricolore" }));
    expect(within(fieldset).getByRole("button", { name: "Feu tricolore" })).toHaveAttribute("aria-pressed", "false");
    expect(container.querySelector(".scale-range")).toBeNull();
    await userEvent.click(within(fieldset).getByRole("button", { name: "Bleus" }));
    await userEvent.click(screen.getByRole("button", { name: "Créer" }));
    expect(onSave).toHaveBeenLastCalledWith({ ...DEFAULT_DRAFT, name: "Sommeil", scale: "bleus", scaleMin: "4", scaleMax: "9" });
  });

  it("choisit un objectif « au plus », puis revient à « au moins »", async () => {
    const { onSave } = setup();
    await userEvent.type(screen.getByLabelText("Nom"), "Cafés");
    await userEvent.type(screen.getByLabelText("Objectif quotidien (facultatif)"), "0");
    const mode = screen.getByLabelText(/Objectif à ne pas dépasser/);
    await userEvent.click(mode);
    expect(mode).toBeChecked();
    await userEvent.click(screen.getByRole("button", { name: "Créer" }));
    expect(onSave).toHaveBeenLastCalledWith({ ...DEFAULT_DRAFT, name: "Cafés", goal: "0", atMost: true });
    await userEvent.click(mode);
    expect(mode).not.toBeChecked();
    await userEvent.click(screen.getByRole("button", { name: "Créer" }));
    expect(onSave).toHaveBeenLastCalledWith({ ...DEFAULT_DRAFT, name: "Cafés", goal: "0", atMost: false });
  });

  it("refuse un brouillon invalide et dit pourquoi", async () => {
    const { onSave } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Créer" }));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").outerHTML).toBe('<p class="error" role="alert">Donnez un nom au calendrier.</p>');
  });

  it("édite la légende d'un calendrier en couleurs", async () => {
    const { onSave, container } = setup();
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
    expect(onSave).toHaveBeenCalledExactlyOnceWith({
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
    const { onSave } = setup();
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
    expect(onSave).toHaveBeenCalledExactlyOnceWith(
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
  describe("réglages avancés", () => {
    const details = () => document.querySelector<HTMLDetailsElement>("details.advanced")!;

    it("repliés à la création, avec la précision, le pas et les couleurs dedans ; le nom, l'unité et l'objectif dehors", () => {
      setup();
      expect(details().open).toBe(false);
      expect(details().querySelector("summary")!.textContent).toBe("Réglages avancés précision, pas, couleurs");
      for (const label of ["Précision", "Pas des boutons + et −"]) expect(details()).toContainElement(screen.getByLabelText(label));
      expect(details()).toContainElement(screen.getByRole("button", { name: "Feu tricolore" }));
      for (const label of ["Nom", "Unité (facultative)", "Objectif quotidien (facultatif)", /Objectif à ne pas dépasser/]) {
        expect(details()).not.toContainElement(screen.getByLabelText(label));
      }
    });

    it("un calendrier en couleurs n'en a pas", () => {
      setup();
      return userEvent.click(screen.getByRole("radio", { name: /Couleurs/ })).then(() => expect(document.querySelector("details")).toBeNull());
    });

    it("l'ouvrir ou le fermer se retient", async () => {
      setup();
      await userEvent.click(screen.getByText("Réglages avancés"));
      expect(details().open).toBe(true);
      await userEvent.click(screen.getByText("Réglages avancés"));
      expect(details().open).toBe(false);
    });

    it("replié à la main après une erreur, il se rouvre à la prochaine", async () => {
      setup();
      await userEvent.type(screen.getByLabelText("Nom"), "Eau");
      await userEvent.clear(screen.getByLabelText("Pas des boutons + et −"));
      await userEvent.click(screen.getByRole("button", { name: "Créer" }));
      expect(details().open).toBe(true);
      details().open = false;
      fireEvent(details(), new Event("toggle"));
      await userEvent.click(screen.getByRole("button", { name: "Créer" }));
      expect(details().open).toBe(true);
    });

    it("rester ouverts quand on continue de saisir", async () => {
      setup();
      await userEvent.click(screen.getByText("Réglages avancés"));
      await userEvent.type(screen.getByLabelText("Nom"), "Eau");
      expect(details().open).toBe(true);
      await userEvent.click(screen.getByText("Réglages avancés"));
      await userEvent.type(screen.getByLabelText("Nom"), "!");
      expect(details().open).toBe(false);
    });

    it("une erreur qui s'y cache le déplie ; une erreur de nom ou d'objectif, non", async () => {
      setup();
      await userEvent.type(screen.getByLabelText("Nom"), "Eau");
      await userEvent.clear(screen.getByLabelText("Pas des boutons + et −"));
      await userEvent.click(screen.getByRole("button", { name: "Créer" }));
      expect(details().open).toBe(true);
      expect(screen.getByRole("alert").textContent).toMatch(/^Le pas doit être/);
    });

    it("sans nom, ou avec un objectif invalide, les réglages restent repliés", async () => {
      setup();
      await userEvent.click(screen.getByRole("button", { name: "Créer" }));
      expect(screen.getByRole("alert").textContent).toBe("Donnez un nom au calendrier.");
      expect(details().open).toBe(false);
      await userEvent.type(screen.getByLabelText("Nom"), "Eau");
      await userEvent.type(screen.getByLabelText("Objectif quotidien (facultatif)"), "beaucoup");
      await userEvent.click(screen.getByRole("button", { name: "Créer" }));
      expect(screen.getByRole("alert").textContent).toBe("L'objectif doit être un nombre positif.");
      expect(details().open).toBe(false);
    });

    it("à la modification, dépliés seulement si la précision, le pas ou les couleurs ne sont plus ceux par défaut", () => {
      const plain = { ...water, decimals: 0 as const, step: 1, scale: null };
      const view = render(<CalendarForm editing={{ calendar: plain, entries: {}, onDelete: vi.fn() }} onSave={vi.fn()} />);
      expect(details().open).toBe(false);
      view.unmount();
      for (const custom of [{ decimals: 1 as const }, { step: 2 }, { scale: { palette: "feu", min: 0, max: 8 } }]) {
        const again = render(<CalendarForm editing={{ calendar: { ...plain, ...custom }, entries: {}, onDelete: vi.fn() }} onSave={vi.fn()} />);
        expect(details().open).toBe(true);
        again.unmount();
      }
    });
  });

  it("garde la page en place à l'envoi du formulaire", () => {
    setup();
    expect(fireEvent.submit(document.querySelector("form")!)).toBe(false);
  });

  describe("modification", () => {
    function edit(calendar: Calendar = mood, entries: Entries = {}) {
      const onSave = vi.fn();
      const onDelete = vi.fn();
      const view = render(<CalendarForm editing={{ calendar, entries, onDelete }} onSave={onSave} />);
      return { onSave, onDelete, ...view };
    }

    it("baisser la précision d'un calendrier déjà saisi prévient que ses jours s'afficheront arrondis", async () => {
      const hint = () => document.querySelector("#cal-decimals + .hint")?.textContent;
      edit(sleep, { sommeil: { "2026-11-01": { value: 7.5 } } });
      expect(hint()).toBeUndefined();
      await userEvent.selectOptions(screen.getByLabelText("Précision"), "2");
      expect(hint()).toBeUndefined();
      await userEvent.selectOptions(screen.getByLabelText("Précision"), "0");
      expect(hint()).toBe("Le jour déjà saisi s'affichera arrondi à cette précision.");
    });

    it("le même avertissement compte les jours, et n'apparaît pas sans saisie ni pour un calendrier en couleurs", async () => {
      const hint = () => document.querySelector("#cal-decimals + .hint")?.textContent;
      const { unmount } = edit(sleep, { sommeil: { "2026-11-01": { value: 7.5 }, "2026-11-02": { value: 8 } } });
      await userEvent.selectOptions(screen.getByLabelText("Précision"), "0");
      expect(hint()).toBe("Les 2 jours déjà saisis s'afficheront arrondis à cette précision.");
      unmount();
      const empty = edit(sleep, {});
      await userEvent.selectOptions(screen.getByLabelText("Précision"), "0");
      expect(hint()).toBeUndefined();
      empty.unmount();
      edit(mood, { humeur: { "2026-11-01": { value: "bof" } } });
      expect(screen.queryByLabelText("Précision")).toBeNull();
    });

    it("préremplit le formulaire, type fixé", () => {
      const { container } = edit(water);
      expect(document.title).toBe("Modifier le calendrier · JourAJour");
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Modifier le calendrier");
      expect(screen.getByLabelText<HTMLInputElement>("Nom").value).toBe("Eau");
      expect(screen.getByLabelText<HTMLInputElement>("Unité (facultative)").value).toBe("verres");
      expect(screen.getByLabelText<HTMLInputElement>("Objectif quotidien (facultatif)").value).toBe("8");
      expect(screen.getByLabelText(/Objectif à ne pas dépasser/)).not.toBeChecked();
      expect(screen.getByLabelText(/Chiffre/)).toBeChecked();
      expect(screen.getByLabelText(/Chiffre/)).toBeDisabled();
      expect(screen.getByLabelText(/Couleurs/)).toBeDisabled();
      expect(container.querySelector("fieldset")!.children[1].outerHTML).toBe('<p class="hint">Le type ne change pas après la création.</p>');
      expect(container.querySelector(".actions")!.outerHTML).toBe(
        '<div class="actions"><button type="submit" class="primary">Enregistrer</button><a class="button" href="#calendrier/eau">Annuler</a></div>',
      );
      expect(container.querySelector(".danger-zone")!.outerHTML).toMatchInlineSnapshot(`"<section class="danger-zone" aria-labelledby="danger-title"><h2 id="danger-title">Supprimer le calendrier</h2><p>Le calendrier et tous ses jours notés disparaissent de cet appareil.</p><button type="button" class="danger">Supprimer</button></section>"`);
      expect(screen.queryByRole("status")).toBeNull();
    });

    it("préremplit l'échelle de couleurs", () => {
      edit({ ...water, scale: { palette: "chaud", min: 1.5, max: 10 } });
      expect(screen.getByRole("button", { name: "Chaud" })).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByLabelText<HTMLInputElement>("Minimum (première couleur)").value).toBe("1,5");
      expect(screen.getByLabelText<HTMLInputElement>("Maximum (dernière couleur)").value).toBe("10");
    });

    it("préremplit un objectif « au plus »", () => {
      edit({ ...water, atMost: true });
      expect(screen.getByLabelText(/Objectif à ne pas dépasser/)).toBeChecked();
    });

    it("enregistre les changements", async () => {
      const { onSave } = edit(water);
      await userEvent.clear(screen.getByLabelText("Nom"));
      await userEvent.type(screen.getByLabelText("Nom"), "Eau bue");
      await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
      expect(onSave).toHaveBeenCalledExactlyOnceWith({ ...draftOf(water), name: "Eau bue" });
    });

    it("prévient du nombre de jours perdus en retirant une couleur", async () => {
      const entries = { humeur: { "2026-12-01": { value: "bien" }, "2026-12-02": { value: "bof" }, "2026-12-03": { value: "bof" } } };
      const { onSave } = edit(mood, entries);
      expect(screen.queryByRole("status")).toBeNull();
      await userEvent.click(screen.getByRole("button", { name: "Ajouter une couleur" }));
      await userEvent.click(screen.getByRole("button", { name: "Ajouter une couleur" }));
      expect(screen.queryByRole("status")).toBeNull();
      await userEvent.click(screen.getByRole("button", { name: "Retirer la couleur 2" }));
      expect(screen.getByRole("status").outerHTML).toBe(
        '<p class="warning" role="status">2 jours notés avec une couleur retirée seront effacés.</p>',
      );
      await userEvent.click(screen.getByRole("button", { name: "Retirer la couleur 1" }));
      expect(screen.getByRole("status").textContent).toBe("3 jours notés avec une couleur retirée seront effacés.");
      await userEvent.type(screen.getByLabelText("Nom de la couleur 1"), "x");
      await userEvent.type(screen.getByLabelText("Nom de la couleur 2"), "y");
      await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
      expect(onSave).toHaveBeenCalledOnce();
    });

    it("au singulier pour un seul jour", async () => {
      edit(mood, { humeur: { "2026-12-01": { value: "bien" } } });
      await userEvent.click(screen.getByRole("button", { name: "Ajouter une couleur" }));
      await userEvent.click(screen.getByRole("button", { name: "Retirer la couleur 1" }));
      expect(screen.getByRole("status").textContent).toBe("1 jour noté avec une couleur retirée sera effacé.");
    });

    it("supprime après confirmation", async () => {
      const { onDelete } = edit();
      await userEvent.click(screen.getByRole("button", { name: "Supprimer" }));
      expect(onDelete).not.toHaveBeenCalled();
      await userEvent.click(screen.getByRole("button", { name: "Confirmer la suppression" }));
      expect(onDelete).toHaveBeenCalledOnce();
    });
  });
});
