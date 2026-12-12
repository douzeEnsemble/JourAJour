import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Calendar } from "../lib/calendars";
import type { Entries } from "../lib/entries";
import { TEMPLATES } from "../lib/templates";
import { mood, water } from "../test/fixtures";
import { TodayView } from "./TodayView";

function setup(calendars: Calendar[] = [water, mood], entries: Entries = {}, swiped = true) {
  const onEntriesChange = vi.fn();
  const onSwiped = vi.fn();
  const onCreate = vi.fn();
  const view = render(
    <TodayView calendars={calendars} entries={entries} today="2026-12-02" swiped={swiped} onSwiped={onSwiped} onEntriesChange={onEntriesChange} onCreate={onCreate} />,
  );
  return { onEntriesChange, onCreate, onSwiped, ...view };
}

const dayButton = (name: string) => within(screen.getByRole("navigation")).getByRole("button", { name });

describe("TodayView", () => {
  it("sans calendrier : semaine et invitation à en créer un", () => {
    const { container } = setup([]);
    expect(container.innerHTML).toMatchInlineSnapshot(`"<main class="page day-page"><div class="day-head"><h1 tabindex="-1">Aujourd'hui</h1><div class="week-arrows" role="group" aria-label="Changer de semaine"><button type="button" class="week-nav" aria-label="Semaine précédente">‹</button><button type="button" class="week-nav" aria-label="Semaine suivante" disabled="">›</button></div><p class="day-date">mercredi 2 décembre<input class="day-pick" aria-label="Choisir un jour" max="2026-12-02" type="date" value="2026-12-02"></p></div><nav class="week" aria-label="Choisir le jour"><ol><li><button type="button" aria-pressed="false"><span class="sr-only">lundi 30 novembre</span><span aria-hidden="true">L</span><b aria-hidden="true">30</b></button></li><li><button type="button" aria-pressed="false"><span class="sr-only">mardi 1 décembre</span><span aria-hidden="true">M</span><b aria-hidden="true">1</b></button></li><li><button type="button" aria-pressed="true" aria-current="date"><span class="sr-only">mercredi 2 décembre</span><span aria-hidden="true">M</span><b aria-hidden="true">2</b></button></li><li><button type="button" aria-pressed="false" disabled=""><span class="sr-only">jeudi 3 décembre</span><span aria-hidden="true">J</span><b aria-hidden="true">3</b></button></li><li><button type="button" aria-pressed="false" disabled=""><span class="sr-only">vendredi 4 décembre</span><span aria-hidden="true">V</span><b aria-hidden="true">4</b></button></li><li><button type="button" aria-pressed="false" disabled=""><span class="sr-only">samedi 5 décembre</span><span aria-hidden="true">S</span><b aria-hidden="true">5</b></button></li><li><button type="button" aria-pressed="false" disabled=""><span class="sr-only">dimanche 6 décembre</span><span aria-hidden="true">D</span><b aria-hidden="true">6</b></button></li></ol></nav><div class="empty"><p>Aucun calendrier pour l'instant.</p><p class="hint">Un calendrier suit une habitude : à chaque jour, un chiffre ou une couleur.</p><ul class="templates" aria-label="Démarrer avec un modèle"><li><button type="button">Eau<small>chiffre · L</small></button></li><li><button type="button">Sommeil<small>chiffre · h</small></button></li><li><button type="button">Humeur<small>couleurs · 5 choix</small></button></li><li><button type="button">Sport<small>oui / non · deux couleurs</small></button></li></ul><a class="button primary" href="#nouveau">Créer un calendrier</a></div></main>"`);
    expect(document.title).toBe("Aujourd'hui · JourAJour");
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  });

  it("liste les calendriers en tableau, avec la saisie du jour et le bouton de création en bas", () => {
    const { container } = setup([water, mood], { eau: { "2026-12-02": { value: 6 } }, humeur: { "2026-12-01": { value: "bien" } } });
    expect(container.querySelector(".rows")!.outerHTML).toMatchInlineSnapshot(`"<ul class="rows"><li class="row"><div class="row-name"><div class="row-line"><h2 class="row-title"><a href="#calendrier/eau">Eau</a></h2><button type="button" class="more" aria-label="Détails et note de Eau" title="Détails et note"><span aria-hidden="true">✎ </span>Note</button></div><p class="goal">Objectif : 8</p></div><div class="row-control"><div class="stepper"><button type="button" class="step" aria-label="Retirer 1 à Eau">−</button><span class="amount tone-3" style="--hue: #37474f; --hue-ink: #ffffff;">6<span class="unit"> verres</span></span><button type="button" class="step" aria-label="Ajouter 1 à Eau">+</button></div></div></li><li class="row"><div class="row-name"><div class="row-line"><h2 class="row-title"><a href="#calendrier/humeur">Humeur</a></h2><button type="button" class="more" aria-label="Détails et note de Humeur" title="Détails et note"><span aria-hidden="true">✎ </span>Note</button></div><button type="button" class="same">Comme la veille (Bien)</button></div><div class="row-control"><div class="dots" role="group" aria-label="Couleur du jour pour Humeur"><button type="button" class="dot-choice" aria-pressed="false" title="Bien"><span class="swatch" style="background: rgb(46, 125, 50);" aria-hidden="true"></span><span class="dot-label">Bien</span></button><button type="button" class="dot-choice" aria-pressed="false" title="Bof"><span class="swatch" style="background: rgb(240, 138, 62);" aria-hidden="true"></span><span class="dot-label">Bof</span></button></div></div></li></ul>"`);
    expect(container.querySelector(".day-head .add")).toBeNull();
    expect(container.querySelector(".actions")).toBeNull();
    expect(container.querySelector(".rows + p")!.outerHTML).toBe('<p class="sr-only" aria-live="polite"></p>');
  });

  it("propose de reprendre la saisie de la veille tant que le jour est vide", async () => {
    const { onEntriesChange } = setup([water, mood], { eau: { "2026-12-01": { value: 6 } }, humeur: { "2026-12-01": { value: "bien" } } });
    const same = screen.getByRole("button", { name: "Comme la veille (6 verres)" });
    expect(screen.getAllByRole("button", { name: /^Comme la veille/ }).map((button) => button.textContent)).toEqual(["Comme la veille (6 verres)", "Comme la veille (Bien)"]);
    await userEvent.click(same);
    expect(onEntriesChange).toHaveBeenCalledExactlyOnceWith({ eau: { "2026-12-01": { value: 6 }, "2026-12-02": { value: 6 } }, humeur: { "2026-12-01": { value: "bien" } } });
    // Un geste d'un coup : on propose de l'annuler (le jour redevient vide).
    expect(document.querySelector(".toast")!.textContent).toBe("Eau : enregistréAnnuler");
    await userEvent.click(screen.getByRole("button", { name: "Annuler" }));
    expect(onEntriesChange).toHaveBeenLastCalledWith({ eau: { "2026-12-01": { value: 6 } }, humeur: { "2026-12-01": { value: "bien" } } });
  });

  it("s'ouvre sur un jour passé demandé", () => {
    render(<TodayView calendars={[water]} entries={{}} today="2026-12-02" swiped onSwiped={vi.fn()} initialDay="2026-11-30" onEntriesChange={vi.fn()} onCreate={vi.fn()} />);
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

  it("changer de jour repart de zéro : la place de « Comme la veille » ne suit pas d'un jour à l'autre", async () => {
    const props = { calendars: [water], today: "2026-12-02", swiped: true, onSwiped: vi.fn(), onEntriesChange: vi.fn(), onCreate: vi.fn() };
    const view = render(<TodayView {...props} entries={{ eau: { "2026-12-01": { value: 6 } } }} />);
    expect(document.querySelector(".same")).not.toBeNull();
    view.rerender(<TodayView {...props} entries={{ eau: { "2026-12-01": { value: 6 }, "2026-12-02": { value: 1 } } }} />);
    expect(document.querySelector(".same-slot")).not.toBeNull();
    await userEvent.click(dayButton("mardi 1 décembre"));
    expect(document.querySelector(".same-slot")).toBeNull();
  });

  it("la bande repère aujourd'hui, même quand on regarde un autre jour", async () => {
    setup([water]);
    expect(dayButton("mercredi 2 décembre").getAttribute("aria-current")).toBe("date");
    expect(dayButton("mardi 1 décembre").getAttribute("aria-current")).toBeNull();
    await userEvent.click(dayButton("mardi 1 décembre"));
    expect(dayButton("mercredi 2 décembre").getAttribute("aria-current")).toBe("date");
  });

  it("le bouton « Revenir à aujourd'hui » ramène au jour actuel, rend le focus au titre et vide l'adresse", async () => {
    window.location.hash = "#jour/2026-11-20";
    setup();
    expect(screen.queryByRole("button", { name: "Revenir à aujourd'hui" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Semaine précédente" }));
    await userEvent.click(screen.getByRole("button", { name: "Semaine précédente" }));
    const back = screen.getByRole("button", { name: "Revenir à aujourd'hui" });
    expect(back.outerHTML).toBe('<button type="button" class="link">Revenir à aujourd\'hui</button>');
    expect(back.parentElement!.className).toBe("day-date");
    await userEvent.click(back);
    const title = screen.getByRole("heading", { level: 1 });
    expect(title.textContent).toBe("Aujourd'hui");
    expect(document.activeElement).toBe(title);
    expect(document.querySelector(".day-date")!.outerHTML).toBe('<p class="day-date">mercredi 2 décembre<input class="day-pick" aria-label="Choisir un jour" max="2026-12-02" type="date" value="2026-12-02"></p>');
    expect(dayButton("mercredi 2 décembre").getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByRole("button", { name: "Revenir à aujourd'hui" })).toBeNull();
    expect(window.location.hash).toBe("");
  });

  it("un dimanche, la semaine suivante est déjà dans le futur", () => {
    render(<TodayView calendars={[]} entries={{}} today="2026-12-06" swiped onSwiped={vi.fn()} onEntriesChange={vi.fn()} onCreate={vi.fn()} />);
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
    await userEvent.click(screen.getByRole("button", { name: "Détails et note de Eau" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading").textContent).toBe("Mercredi 2 décembre");
    expect(within(dialog).getByLabelText<HTMLInputElement>("Valeur (verres)").value).toBe("6");
    await userEvent.click(within(dialog).getByRole("button", { name: "Effacer" }));
    expect(onEntriesChange).toHaveBeenLastCalledWith({ eau: {} });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("enregistre depuis la saisie détaillée", async () => {
    const { onEntriesChange } = setup([water]);
    await userEvent.click(screen.getByRole("button", { name: "Détails et note de Eau" }));
    await userEvent.type(screen.getByLabelText("Valeur (verres)"), "4");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onEntriesChange).toHaveBeenLastCalledWith({ eau: { "2026-12-02": { value: 4 } } });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.querySelector("[aria-live=polite].sr-only")!.textContent).toBe("Eau : enregistré");
  });

  it("annonce l'effacement d'un jour depuis la saisie détaillée", async () => {
    setup([water], { eau: { "2026-12-02": { value: 4 } } });
    await userEvent.click(screen.getByRole("button", { name: "Détails et note de Eau" }));
    await userEvent.click(screen.getByRole("button", { name: "Effacer" }));
    expect(document.querySelector("[aria-live=polite].sr-only")!.textContent).toBe("Eau : effacé");
  });

  it("annule la saisie détaillée sans rien changer", async () => {
    const { onEntriesChange } = setup([water]);
    await userEvent.click(screen.getByRole("button", { name: "Détails et note de Eau" }));
    await userEvent.click(screen.getByRole("button", { name: "Annuler" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onEntriesChange).not.toHaveBeenCalled();
  });
  it("sans calendrier : les modèles se créent en un geste", async () => {
    const { onCreate } = setup([]);
    expect(screen.getByRole("list", { name: "Démarrer avec un modèle" }).textContent).toBe("Eauchiffre · LSommeilchiffre · hHumeurcouleurs · 5 choixSportoui / non · deux couleurs");
    await userEvent.click(screen.getByRole("button", { name: /^Sommeil/ }));
    expect(onCreate).toHaveBeenCalledExactlyOnceWith(TEMPLATES[1].draft);
  });

  describe("annuler un effacement", () => {
    const toast = () => document.querySelector(".toast");
    const filled = { eau: { "2026-12-02": { value: 4 } }, humeur: { "2026-12-02": { value: "bof" } } };
    afterEach(() => vi.useRealTimers());

    it("rappuyer sur la couleur choisie l'efface et propose d'annuler, ce qui la rétablit", async () => {
      const { onEntriesChange } = setup([water, mood], filled);
      expect(toast()).toBeNull();
      await userEvent.click(screen.getByRole("button", { name: "Bof" }));
      expect(onEntriesChange).toHaveBeenLastCalledWith({ eau: { "2026-12-02": { value: 4 } }, humeur: {} });
      expect(toast()!.outerHTML).toBe('<div class="toast"><span>Humeur : effacé</span><button type="button">Annuler</button></div>');
      expect(document.querySelector("[aria-live=polite].sr-only")!.textContent).toBe("Humeur : effacé");
      await userEvent.click(screen.getByRole("button", { name: "Annuler" }));
      expect(onEntriesChange).toHaveBeenLastCalledWith(filled);
      expect(toast()).toBeNull();
      expect(document.querySelector("[aria-live=polite].sr-only")!.textContent).toBe("Humeur : rétabli");
    });

    it("− à 0 efface le chiffre du jour et propose d'annuler", async () => {
      const { onEntriesChange } = setup([water], { eau: { "2026-12-02": { value: 0 } } });
      await userEvent.click(screen.getByRole("button", { name: "Effacer Eau" }));
      expect(onEntriesChange).toHaveBeenLastCalledWith({ eau: {} });
      expect(toast()!.textContent).toBe("Eau : effacéAnnuler");
    });

    it("− et +, ou un premier choix de couleur, annoncent la valeur sans proposer d'annuler", async () => {
      setup([water, mood], { eau: { "2026-12-02": { value: 4 } } });
      await userEvent.click(screen.getByRole("button", { name: "Ajouter 1 à Eau" }));
      expect(document.querySelector("[aria-live=polite].sr-only")!.textContent).toBe("Eau : 5 verres");
      await userEvent.click(screen.getByRole("button", { name: "Bof" }));
      expect(document.querySelector("[aria-live=polite].sr-only")!.textContent).toBe("Humeur : Bof");
      expect(toast()).toBeNull();
    });

    it("changer de couleur propose aussi d'annuler", async () => {
      setup([water, mood], filled);
      await userEvent.click(screen.getByRole("button", { name: "Bien" }));
      expect(toast()!.textContent).toBe("Humeur : remplacéAnnuler");
      expect(document.querySelector("[aria-live=polite].sr-only")!.textContent).toBe("Humeur : remplacé");
    });

    it("un premier choix de couleur, ou un chiffre qui change, ne propose rien", async () => {
      setup([water, mood], { eau: { "2026-12-02": { value: 4 } } });
      await userEvent.click(screen.getByRole("button", { name: "Bof" }));
      await userEvent.click(screen.getByRole("button", { name: "Ajouter 1 à Eau" }));
      await userEvent.click(screen.getByRole("button", { name: "Retirer 1 à Eau" }));
      expect(toast()).toBeNull();
    });

    it("enregistrer sans rien changer depuis la saisie détaillée ne propose rien", async () => {
      setup([mood], { humeur: { "2026-12-02": { value: "bof", note: "ok" } } });
      await userEvent.click(screen.getByRole("button", { name: "Détails et note de Humeur" }));
      await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
      expect(toast()).toBeNull();
    });

    it("une note ajoutée, une valeur remplacée ou saisie depuis la saisie détaillée se proposent à l'annulation", async () => {
      const { onEntriesChange } = setup([mood, water], { humeur: { "2026-12-02": { value: "bof" } } });
      await userEvent.click(screen.getByRole("button", { name: "Détails et note de Humeur" }));
      await userEvent.type(screen.getByLabelText("Note (facultative)"), "ok");
      await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
      expect(toast()!.textContent).toBe("Humeur : remplacéAnnuler");
      await userEvent.click(screen.getByRole("button", { name: "Détails et note de Eau" }));
      await userEvent.type(screen.getByLabelText("Valeur (verres)"), "4");
      await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
      expect(toast()!.textContent).toBe("Eau : enregistréAnnuler");
      await userEvent.click(screen.getByRole("button", { name: "Annuler" }));
      expect(onEntriesChange).toHaveBeenLastCalledWith({ humeur: { "2026-12-02": { value: "bof" } }, eau: {} });
    });

    it("effacer un jour depuis la saisie détaillée propose aussi d'annuler", async () => {
      const { onEntriesChange } = setup([water], { eau: { "2026-12-02": { value: 4, note: "chaud" } } });
      await userEvent.click(screen.getByRole("button", { name: "Détails et note de Eau" }));
      await userEvent.click(screen.getByRole("button", { name: "Effacer" }));
      expect(toast()!.textContent).toBe("Eau : effacéAnnuler");
      await userEvent.click(screen.getByRole("button", { name: "Annuler" }));
      expect(onEntriesChange).toHaveBeenLastCalledWith({ eau: { "2026-12-02": { value: 4, note: "chaud" } } });
    });

    it("la proposition disparaît au bout de 10 secondes, pas avant", () => {
      vi.useFakeTimers();
      setup([water, mood], filled);
      fireEvent.click(screen.getByRole("button", { name: "Bof" }));
      act(() => vi.advanceTimersByTime(9999));
      expect(toast()).not.toBeNull();
      act(() => vi.advanceTimersByTime(1));
      expect(toast()).toBeNull();
    });

    it("une nouvelle proposition remet le délai à zéro, et elle suit sur un autre jour en nommant le jour", () => {
      vi.useFakeTimers();
      setup([water, mood], filled);
      fireEvent.click(screen.getByRole("button", { name: "Bof" }));
      act(() => vi.advanceTimersByTime(7000));
      fireEvent.click(screen.getByRole("button", { name: "Bien" }));
      act(() => vi.advanceTimersByTime(7000));
      expect(toast()).not.toBeNull();
      expect(toast()!.firstElementChild!.textContent).toBe("Humeur : remplacé");
      fireEvent.click(dayButton("mardi 1 décembre"));
      expect(toast()!.firstElementChild!.textContent).toBe("Humeur : remplacé (mercredi 2 décembre)");
      fireEvent.click(dayButton("mercredi 2 décembre"));
      expect(toast()!.firstElementChild!.textContent).toBe("Humeur : remplacé");
    });
  });

  describe("flèches du clavier", () => {
    const title = () => screen.getByRole("heading", { level: 1 }).textContent;

    it("← et → changent de jour, sans dépasser aujourd'hui, et l'annoncent", async () => {
      setup();
      await userEvent.keyboard("{ArrowLeft}");
      expect(title()).toBe("Mardi 1 décembre");
      expect(document.querySelector("[aria-live=polite].sr-only")!.textContent).toBe("mardi 1 décembre");
      await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
      expect(title()).toBe("Dimanche 29 novembre");
      await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
      expect(title()).toBe("Aujourd'hui");
      await userEvent.keyboard("{ArrowRight}");
      expect(title()).toBe("Aujourd'hui");
      await userEvent.keyboard("{ArrowUp}");
      expect(title()).toBe("Aujourd'hui");
    });

    it("rien dans un champ, avec Alt, Ctrl ou Cmd, ni dans la saisie détaillée", async () => {
      setup([water]);
      await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}{Control>}{ArrowLeft}{/Control}{Meta>}{ArrowLeft}{/Meta}");
      expect(title()).toBe("Aujourd'hui");
      await userEvent.click(screen.getByRole("button", { name: "Détails et note de Eau" }));
      await userEvent.keyboard("{ArrowLeft}");
      expect(title()).toBe("Aujourd'hui");
      await userEvent.type(screen.getByLabelText("Note (facultative)"), "{ArrowLeft}");
      expect(title()).toBe("Aujourd'hui");
    });

    it("une touche qui n'est pas une flèche ne change rien, même un jour passé ; la saisie détaillée garde ses flèches", async () => {
      setup([water]);
      await userEvent.keyboard("{ArrowLeft}{ArrowUp}");
      expect(title()).toBe("Mardi 1 décembre");
      await userEvent.click(screen.getByRole("button", { name: "Détails et note de Eau" }));
      screen.getByRole("button", { name: "Annuler" }).focus();
      await userEvent.keyboard("{ArrowLeft}");
      expect(title()).toBe("Mardi 1 décembre");
    });

    it("aujourd'hui, → dit qu'il n'y a pas de jour suivant ; ← depuis un jour passé annonce le jour", async () => {
      setup();
      await userEvent.keyboard("{ArrowRight}");
      expect(document.querySelector("[aria-live=polite].sr-only")!.textContent).toBe("Aujourd'hui : pas de jour suivant");
      await userEvent.keyboard("{ArrowLeft}");
      expect(document.querySelector("[aria-live=polite].sr-only")!.textContent).toBe("mardi 1 décembre");
    });

    describe("choisir un jour", () => {
      it("la date choisie ouvre ce jour et l'annonce ; un champ vidé, ou un jour futur, ne change rien", () => {
        setup([water]);
        const picker = screen.getByLabelText<HTMLInputElement>("Choisir un jour");
        expect(picker.max).toBe("2026-12-02");
        expect(picker.value).toBe("2026-12-02");
        fireEvent.change(picker, { target: { value: "2026-11-03" } });
        expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Mardi 3 novembre");
        expect(document.querySelector("[aria-live=polite].sr-only")!.textContent).toBe("mardi 3 novembre");
        expect(picker.value).toBe("2026-11-03");
        fireEvent.change(picker, { target: { value: "" } });
        expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Mardi 3 novembre");
        fireEvent.change(picker, { target: { value: "2026-12-30" } });
        expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Aujourd'hui");
      });
    });

    describe("indice du glissement", () => {
      const swipeLeft = () => {
        const main = document.querySelector("main")!;
        fireEvent.touchStart(main, { touches: [{ clientX: 300, clientY: 300 }] });
        fireEvent.touchEnd(main, { changedTouches: [{ clientX: 100, clientY: 300 }] });
      };

      it("s'affiche tant qu'on n'a pas glissé, et le premier glissement le range", () => {
        const { onSwiped } = setup([water], {}, false);
        expect(document.querySelector(".swipe-hint")!.textContent).toBe("Glissez à gauche ou à droite pour changer de jour.");
        swipeLeft();
        expect(onSwiped).toHaveBeenCalledOnce();
        expect(document.querySelector("[aria-live=polite].sr-only")!.textContent).toBe("Aujourd'hui : pas de jour suivant");
      });

      it("une fois vu, plus d'indice ni de rappel", () => {
        const { onSwiped } = setup([water], {}, true);
        expect(document.querySelector(".swipe-hint")).toBeNull();
        swipeLeft();
        expect(onSwiped).not.toHaveBeenCalled();
      });
    });

    describe("glisser", () => {
      const swipe = (from: [number, number], to: [number, number], target: Element = document.querySelector("main")!) => {
        fireEvent.touchStart(target, { touches: [{ clientX: from[0], clientY: from[1] }] });
        fireEvent.touchEnd(target, { changedTouches: [{ clientX: to[0], clientY: to[1] }] });
      };

      it("vers la droite recule d'un jour, vers la gauche avance sans dépasser aujourd'hui", () => {
        setup([water]);
        swipe([100, 300], [200, 300]);
        expect(title()).toBe("Mardi 1 décembre");
        expect(document.querySelector("[aria-live=polite].sr-only")!.textContent).toBe("mardi 1 décembre");
        swipe([200, 300], [100, 300]);
        expect(title()).toBe("Aujourd'hui");
        swipe([200, 300], [100, 300]);
        expect(title()).toBe("Aujourd'hui");
      });

      it("trop court, trop penché, ou sans départ : rien ne change", () => {
        setup([water]);
        swipe([100, 300], [100 + 89, 300]);
        expect(title()).toBe("Aujourd'hui");
        swipe([100, 300], [200, 360]);
        expect(title()).toBe("Aujourd'hui");
        fireEvent.touchEnd(document.querySelector("main")!, { changedTouches: [{ clientX: 300, clientY: 300 }] });
        expect(title()).toBe("Aujourd'hui");
        swipe([100, 300], [190, 330]);
        expect(title()).toBe("Aujourd'hui");
        swipe([100, 300], [190, 329]);
        expect(title()).toBe("Mardi 1 décembre");
        swipe([100, 300], [100 + 90, 300]);
        expect(title()).toBe("Lundi 30 novembre");
      });

      it("un glissement vers la gauche trop court pour dépasser 60 px d'un cheveu, et un glissement fini hors de la saisie détaillée", async () => {
        setup([water]);
        swipe([200, 300], [110, 300]);
        expect(title()).toBe("Aujourd'hui");
        swipe([200, 300], [110, 330]);
        expect(title()).toBe("Aujourd'hui");
        swipe([200, 300], [100, 300]);
        await userEvent.click(screen.getByRole("button", { name: "Détails et note de Eau" }));
        swipe([100, 300], [200, 300], screen.getByRole("dialog"));
        expect(title()).toBe("Aujourd'hui");
      });
    });

    it("retire son écouteur en quittant l'écran", () => {
      const remove = vi.spyOn(window, "removeEventListener");
      const { unmount } = setup();
      unmount();
      expect(remove).toHaveBeenCalledWith("keydown", expect.any(Function));
      remove.mockRestore();
    });

    it("dans un champ de la page, la flèche reste au champ", () => {
      setup([water]);
      const input = document.createElement("input");
      document.body.append(input);
      fireEvent.keyDown(input, { key: "ArrowLeft" });
      expect(title()).toBe("Aujourd'hui");
      fireEvent.keyDown(document.body, { key: "ArrowLeft" });
      expect(title()).toBe("Mardi 1 décembre");
      input.remove();
    });
  });
});
