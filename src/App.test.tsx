import { act, render, screen } from "@testing-library/react";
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

  it("ouvre sur Aujourd'hui, avec la version de construction", () => {
    const { container } = render(<App />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Aujourd'hui");
    expect(screen.getByRole("button", { name: "mercredi 2 décembre" }).getAttribute("aria-pressed")).toBe("true");
    expect(container.lastElementChild!.outerHTML).toBe('<footer class="foot">Version 9.9.9-test</footer>');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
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
      calendars: [{ id: "0000-id", name: "Eau", hue: "bleu", createdAt: "2026-12-02", kind: "number", unit: "", decimals: 0, goal: null }],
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
});
