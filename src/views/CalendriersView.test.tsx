import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TEMPLATES } from "../lib/templates";
import { mood, water } from "../test/fixtures";
import { CalendriersView } from "./CalendriersView";

describe("CalendriersView", () => {
  it("liste chaque calendrier avec son type, sa vue et sa modification", () => {
    const { container } = render(<CalendriersView calendars={[water, mood]} onMove={vi.fn()} onCreate={vi.fn()} />);
    expect(container.innerHTML).toMatchInlineSnapshot(`"<main class="page"><h1 tabindex="-1">Calendriers</h1><ul class="calendar-list"><li><a class="calendar-link" href="#calendrier/eau">Eau</a><span class="kind">Chiffre</span><a class="button" href="#calendrier/eau/modifier" aria-label="Modifier Eau">Modifier</a></li><li><a class="calendar-link" href="#calendrier/humeur">Humeur</a><span class="kind">Couleurs</span><a class="button" href="#calendrier/humeur/modifier" aria-label="Modifier Humeur">Modifier</a></li></ul><p class="sr-only" aria-live="polite"></p><div class="actions"><a class="button primary" href="#nouveau">Nouveau calendrier</a><button type="button" aria-pressed="false">Réordonner</button></div><details class="advanced gestures"><summary>Gestes et raccourcis</summary><ul><li>Jour : toucher le nom d'un calendrier ouvre son mois ; « Détails » ouvre la note et la saisie précise.</li><li>Couleurs : toucher à nouveau la couleur choisie la retire. Chiffres : − à 0 efface le jour.</li><li>« Comme la veille » reprend d'un geste la valeur du jour d'avant.</li><li>Glisser à gauche ou à droite sur l'écran Jour change de jour ; au clavier, ← et → aussi, et « + » et « - » ajustent le chiffre sous le focus.</li><li>Après un effacement, un remplacement ou une saisie précise, « Annuler » reste proposé 6 secondes.</li></ul></details></main>"`);
    expect(document.title).toBe("Calendriers · JourAJour");
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  });

  it("sans calendrier : l'état vide partagé, avec ses modèles et son bouton de création", async () => {
    const onCreate = vi.fn();
    const { container } = render(<CalendriersView calendars={[]} onMove={vi.fn()} onCreate={onCreate} />);
    expect(container.querySelector(".calendar-list")).toBeNull();
    expect(container.querySelector(".empty p")!.textContent).toBe("Aucun calendrier pour l'instant.");
    expect(screen.getByRole("link", { name: "Créer un calendrier" }).getAttribute("href")).toBe("#nouveau");
    expect(container.querySelector(".actions")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /^Eau/ }));
    expect(onCreate).toHaveBeenCalledExactlyOnceWith(TEMPLATES[0].draft);
  });

  it("les gestes et raccourcis se lisent dans un bloc replié", () => {
    const { container } = render(<CalendriersView calendars={[water]} onMove={vi.fn()} onCreate={vi.fn()} />);
    const details = container.querySelector("details.gestures") as HTMLDetailsElement;
    expect(details.open).toBe(false);
    expect(details.querySelector("summary")!.textContent).toBe("Gestes et raccourcis");
    expect(details.querySelectorAll("li")).toHaveLength(5);
  });

  it("Réordonner remplace la liste par l'ordre à modifier, et Terminé la rend", async () => {
    const onMove = vi.fn();
    const { container } = render(<CalendriersView calendars={[water, mood]} onMove={onMove} onCreate={vi.fn()} />);
    const toggle = screen.getByRole("button", { name: "Réordonner" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(toggle.className).toBe("");
    await userEvent.click(toggle);
    expect(toggle.textContent).toBe("Terminé");
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(toggle.className).toBe("primary");
    expect(container.querySelector(".calendar-list")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Descendre Eau" }));
    expect(onMove).toHaveBeenCalledExactlyOnceWith("eau", 1);
    expect(container.querySelector("[aria-live]")!.textContent).toBe("Eau : position 2 sur 2");
    await userEvent.click(toggle);
    expect(toggle.textContent).toBe("Réordonner");
    expect(container.querySelector(".calendar-list")).not.toBeNull();
  });

  it("un seul calendrier, ou aucun, ne se réordonne pas", () => {
    const { rerender } = render(<CalendriersView calendars={[water]} onMove={vi.fn()} onCreate={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Réordonner" })).toBeNull();
    rerender(<CalendriersView calendars={[]} onMove={vi.fn()} onCreate={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Réordonner" })).toBeNull();
  });
});
