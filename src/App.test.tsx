import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { STORAGE_KEY } from "./lib/storage";
import { mood, water } from "./test/fixtures";

function goTo(hash: string) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}

const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEY)!);

describe("App", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 2, 23, 30));
    localStorage.clear();
    window.location.hash = "";
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("porte le monogramme de la famille et garde l'apparence choisie", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    expect(screen.getByRole("link", { name: "Site douzeEnsemble" }).getAttribute("href")).toBe("https://www.douzeensemble.fr/");
    await user.click(screen.getByRole("button", { name: "Apparence et accessibilité" }));
    await user.click(screen.getByRole("checkbox", { name: "Contraste élevé" }));
    expect(document.documentElement.hasAttribute("data-high-contrast")).toBe(true);
    unmount();
    document.documentElement.removeAttribute("data-high-contrast");
    render(<App />);
    expect(document.documentElement.hasAttribute("data-high-contrast")).toBe(true);
  });

  it("ouvre sur Aujourd'hui, avec la version de construction", () => {
    const { container } = render(<App />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Aujourd'hui");
    expect(screen.getByRole("button", { name: "mercredi 2 décembre" }).getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelector(".foot")!.outerHTML).toBe('<footer class="foot">Version 9.9.9-test</footer>');
    expect(container.lastElementChild!.className).toBe("tabbar");
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("un modèle du premier lancement crée le calendrier et l'enregistre", async () => {
    vi.spyOn(crypto, "randomUUID").mockReturnValue("0000-id" as `${string}-${string}-${string}-${string}-${string}`);
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: /^Sport/ }));
    expect(stored().calendars).toMatchObject([{ id: "0000-id", name: "Sport", kind: "palette", createdAt: "2026-12-02" }]);
    expect(screen.getByRole("button", { name: "Oui" })).toBeInTheDocument();
  });

  it("la barre d'onglets suit la vue : Jour, Calendriers (aussi pour un mois), Ensemble, aucune sur un formulaire", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ calendars: [water], entries: {} }));
    render(<App />);
    const current = () => screen.queryAllByRole("link", { current: "page" }).map((a) => a.textContent);
    expect(current()).toEqual(["Jour"]);
    goTo("#calendriers");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Calendriers");
    expect(current()).toEqual(["Calendriers"]);
    goTo("#calendrier/eau");
    expect(current()).toEqual(["Calendriers"]);
    goTo("#ensemble");
    expect(current()).toEqual(["Ensemble"]);
    goTo("#nouveau");
    expect(screen.queryByRole("navigation", { name: "Navigation principale" })).toBeNull();
    goTo("#calendrier/eau/modifier");
    expect(screen.queryByRole("navigation", { name: "Navigation principale" })).toBeNull();
  });

  it("crée un calendrier, revient à Aujourd'hui et l'enregistre", async () => {
    vi.spyOn(crypto, "randomUUID").mockReturnValue("0000-id" as `${string}-${string}-${string}-${string}-${string}`);
    render(<App />);
    goTo("#nouveau");
    await userEvent.type(screen.getByLabelText("Nom"), "Eau");
    await userEvent.click(screen.getByRole("button", { name: "Créer" }));
    expect(window.location.hash).toBe("");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Aujourd'hui");
    expect(stored()).toEqual({
      calendars: [{ id: "0000-id", name: "Eau", createdAt: "2026-12-02", kind: "number", unit: "", decimals: 0, step: 1, goal: null, atMost: false, scale: null }],
      entries: {},
    });
    await userEvent.click(screen.getByRole("button", { name: "Ajouter 1 à Eau" }));
    expect(stored().entries).toEqual({ "0000-id": { "2026-12-02": { value: 1 } } });
  });

  it("garde les calendriers existants et ouvre la vue mois", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ calendars: [water, mood], entries: { eau: { "2026-12-01": { value: 3 } } } }));
    render(<App />);
    goTo("#calendrier/humeur");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Humeur");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("décembre 2026");
    goTo("#calendrier/eau");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Eau");
    await userEvent.click(screen.getByRole("button", { name: /^mercredi 2 décembre/ }));
    await userEvent.type(screen.getByLabelText("Valeur (verres)"), "5");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(stored()).toEqual({ calendars: [water, mood], entries: { eau: { "2026-12-01": { value: 3 }, "2026-12-02": { value: 5 } } } });
  });

  it("revient à Aujourd'hui pour un calendrier inconnu ou une autre route", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ calendars: [water], entries: {} }));
    render(<App />);
    goTo("#calendrier/inconnu");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Aujourd'hui");
    goTo("#eau");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Aujourd'hui");
  });

  it("modifie un calendrier depuis sa vue mois, et efface les jours d'une couleur retirée", async () => {
    vi.spyOn(crypto, "randomUUID").mockReturnValue("0000-new" as `${string}-${string}-${string}-${string}-${string}`);
    const entries = { humeur: { "2026-12-01": { value: "bien" }, "2026-12-02": { value: "bof" } }, eau: { "2026-12-01": { value: 3 } } };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ calendars: [water, mood], entries }));
    render(<App />);
    goTo("#calendrier/humeur");
    await userEvent.click(screen.getByRole("link", { name: "Modifier" }));
    goTo(window.location.hash);
    expect(window.location.hash).toBe("#calendrier/humeur/modifier");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Modifier le calendrier");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une couleur" }));
    await userEvent.type(screen.getByLabelText("Nom de la couleur 3"), "Top");
    await userEvent.click(screen.getByRole("button", { name: "Retirer la couleur 2" }));
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(window.location.hash).toBe("#calendrier/humeur");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Humeur");
    expect(stored()).toEqual({
      calendars: [water, { ...mood, options: [mood.options[0], { id: "0000-new", label: "Top", hue: "rouge" }] }],
      entries: { eau: { "2026-12-01": { value: 3 } }, humeur: { "2026-12-01": { value: "bien" } } },
    });
  });

  it("supprime un calendrier et ses jours", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ calendars: [water, mood], entries: { humeur: { "2026-12-01": { value: "bien" } } } }));
    render(<App />);
    goTo("#calendrier/humeur/modifier");
    await userEvent.click(screen.getByRole("button", { name: "Supprimer" }));
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la suppression" }));
    expect(window.location.hash).toBe("");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Aujourd'hui");
    expect(stored()).toEqual({ calendars: [water], entries: {} });
  });

  it("réordonne les calendriers et garde l'ordre", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ calendars: [water, mood], entries: {} }));
    render(<App />);
    goTo("#calendriers");
    await userEvent.click(screen.getByRole("button", { name: "Réordonner" }));
    await userEvent.click(screen.getByRole("button", { name: "Monter Humeur" }));
    expect(stored().calendars).toEqual([mood, water]);
    const order = screen.getByRole("list", { name: "Ordre des calendriers" });
    expect(within(order).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["⋮⋮Humeur↑↓", "⋮⋮Eau↑↓"]);
  });

  it("une modification d'un calendrier inconnu ramène à Aujourd'hui", () => {
    render(<App />);
    goTo("#calendrier/inconnu/modifier");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Aujourd'hui");
  });

  it("tous les calendriers, puis un jour passé ouvert pour la saisie", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ calendars: [water, mood], entries: { eau: { "2026-11-30": { value: 3 } } } }));
    render(<App />);
    goTo("#ensemble");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Ensemble");
    await userEvent.click(screen.getByRole("button", { name: "Mois précédent" }));
    await userEvent.click(screen.getByRole("button", { name: "lundi 30 novembre : Eau 3 verres" }));
    expect(screen.getByRole("link", { name: "Saisir ce jour" }).getAttribute("href")).toBe("#jour/2026-11-30");
    goTo("#jour/2026-11-30");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Lundi 30 novembre");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter 1 à Eau" }));
    expect(stored().entries.eau).toEqual({ "2026-11-30": { value: 4 } });
    // Un autre jour remonte la vue sur ce jour.
    goTo("#jour/2026-12-01");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Mardi 1 décembre");
  });

  it("garde le choix « Afficher les valeurs » d'une visite à l'autre", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ calendars: [water], entries: { eau: { "2026-12-01": { value: 3 } } } }));
    const first = render(<App />);
    goTo("#ensemble");
    const toggle = () => screen.getByRole("checkbox", { name: "Afficher les valeurs" }) as HTMLInputElement;
    expect(toggle().checked).toBe(false);
    await userEvent.click(toggle());
    expect(toggle().checked).toBe(true);
    expect(JSON.parse(localStorage.getItem("jourajour.prefs.v1")!)).toEqual({ showValues: true, swiped: false });
    first.unmount();
    render(<App />);
    expect(toggle().checked).toBe(true);
    await userEvent.click(toggle());
    expect(JSON.parse(localStorage.getItem("jourajour.prefs.v1")!)).toEqual({ showValues: false, swiped: false });
  });

  it("le premier glissement range l'indice, pour de bon", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ calendars: [water], entries: {} }));
    const first = render(<App />);
    expect(document.querySelector(".swipe-hint")).not.toBeNull();
    const main = document.querySelector("main")!;
    fireEvent.touchStart(main, { touches: [{ clientX: 300, clientY: 300 }] });
    fireEvent.touchEnd(main, { changedTouches: [{ clientX: 100, clientY: 300 }] });
    expect(document.querySelector(".swipe-hint")).toBeNull();
    expect(JSON.parse(localStorage.getItem("jourajour.prefs.v1")!)).toEqual({ showValues: false, swiped: true });
    first.unmount();
    render(<App />);
    expect(document.querySelector(".swipe-hint")).toBeNull();
  });

  it("un jour invalide ou futur ouvre aujourd'hui", () => {
    render(<App />);
    for (const hash of ["#jour/2026-12-03", "#jour/2026-02-30", "#jour/", "#2026-11-30"]) {
      goTo("#jour/2026-11-30");
      goTo(hash);
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Aujourd'hui");
    }
    goTo("#jour/2026-12-02");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Aujourd'hui");
  });
});
