import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useViewHeading } from "./useViewHeading";

function View({ title }: { title: string }) {
  const ref = useViewHeading(title);
  return (
    <>
      <button type="button">Avant</button>
      <h1 ref={ref} tabIndex={-1}>
        {title}
      </h1>
    </>
  );
}

describe("useViewHeading", () => {
  it("met le titre de l'onglet à jour et place le focus sur le h1", () => {
    const { rerender } = render(<View title="Eau" />);
    expect(document.title).toBe("Eau · JourAJour");
    expect(document.activeElement).toBe(screen.getByRole("heading"));
    screen.getByRole("button").focus();
    rerender(<View title="Sommeil" />);
    expect(document.title).toBe("Sommeil · JourAJour");
    expect(document.activeElement).toBe(screen.getByRole("button"));
  });
});
