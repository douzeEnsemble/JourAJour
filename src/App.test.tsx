import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("affiche l'accueil provisoire et la version de construction", () => {
    const { container } = render(<App />);
    expect(container.innerHTML).toBe(
      '<main class="page"><h1>JourAJour</h1>' +
        '<p class="lead">Suivez vos habitudes jour par jour, dans plusieurs calendriers.</p>' +
        "<p class=\"empty\">Aucun calendrier pour l'instant.</p></main>" +
        '<footer class="foot">Version 9.9.9-test</footer>',
    );
  });
});
