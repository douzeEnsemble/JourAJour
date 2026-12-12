import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TEMPLATES } from "../lib/templates";
import { EmptyCalendars } from "./EmptyCalendars";

describe("EmptyCalendars", () => {
  it("dit qu'il n'y a rien, propose les modèles et le formulaire", () => {
    const { container } = render(<EmptyCalendars onCreate={vi.fn()} />);
    expect(container.innerHTML).toMatchInlineSnapshot(`"<div class="empty"><p>Aucun calendrier pour l'instant.</p><p class="hint">Un calendrier suit une habitude : à chaque jour, un chiffre ou une couleur.</p><ul class="templates" aria-label="Démarrer avec un modèle"><li><button type="button">Eau<small>chiffre · L</small></button></li><li><button type="button">Sommeil<small>chiffre · h</small></button></li><li><button type="button">Humeur<small>couleurs · 5 choix</small></button></li><li><button type="button">Sport<small>oui / non · deux couleurs</small></button></li></ul><a class="button primary" href="#nouveau">Créer un calendrier</a></div>"`);
  });

  it("un modèle crée son calendrier d'un geste", async () => {
    const onCreate = vi.fn();
    render(<EmptyCalendars onCreate={onCreate} />);
    await userEvent.click(screen.getByRole("button", { name: /^Humeur/ }));
    expect(onCreate).toHaveBeenCalledExactlyOnceWith(TEMPLATES[2].draft);
  });
});
