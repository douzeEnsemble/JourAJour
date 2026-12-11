import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Calendar } from "../lib/calendars";
import { mood, sleep, water } from "../test/fixtures";
import { ReorderList } from "./ReorderList";

function setup(calendars: Calendar[] = [water, mood]) {
  const onMove = vi.fn();
  const onAnnounce = vi.fn();
  const view = render(<ReorderList calendars={calendars} onMove={onMove} onAnnounce={onAnnounce} />);
  return { onMove, onAnnounce, ...view };
}

describe("ReorderList", () => {
  it("une ligne par calendrier : poignée, nom, monter et descendre, les extrémités en aria-disabled", () => {
    const { container } = setup();
    expect(container.innerHTML).toMatchInlineSnapshot(`"<ol class="order-list" aria-label="Ordre des calendriers"><li><span class="grip" aria-hidden="true">⋮⋮</span><span class="order-name">Eau</span><button type="button" aria-label="Monter Eau" aria-disabled="true">↑</button><button type="button" aria-label="Descendre Eau" aria-disabled="false">↓</button></li><li><span class="grip" aria-hidden="true">⋮⋮</span><span class="order-name">Humeur</span><button type="button" aria-label="Monter Humeur" aria-disabled="false">↑</button><button type="button" aria-label="Descendre Humeur" aria-disabled="true">↓</button></li></ol>"`);
  });

  it("monter et descendre déplacent d'une place et annoncent la position, sans bouger aux extrémités", async () => {
    const { onMove, onAnnounce, rerender } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Monter Eau" }));
    await userEvent.click(screen.getByRole("button", { name: "Descendre Humeur" }));
    expect(onMove).not.toHaveBeenCalled();
    expect(onAnnounce).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Descendre Eau" }));
    expect(onMove).toHaveBeenCalledExactlyOnceWith("eau", 1);
    expect(onAnnounce).toHaveBeenLastCalledWith("Eau : position 2 sur 2");
    rerender(<ReorderList calendars={[mood, water]} onMove={onMove} onAnnounce={onAnnounce} />);
    await userEvent.click(screen.getByRole("button", { name: "Monter Eau" }));
    expect(onMove).toHaveBeenLastCalledWith("eau", -1);
    expect(onAnnounce).toHaveBeenLastCalledWith("Eau : position 1 sur 2");
  });

  describe("glisser-déposer", () => {
    // jsdom ne mesure rien : chaque ligne fait 40 px de haut, la première commence à 0.
    const withRects = (items: Element[]) =>
      items.forEach((li, i) => {
        li.getBoundingClientRect = () => ({ top: i * 40, height: 40 }) as DOMRect;
      });
    const capture = vi.fn();
    const open = (calendars: Calendar[]) => {
      Element.prototype.setPointerCapture = capture;
      const view = setup(calendars);
      const rows = [...view.container.querySelectorAll(".order-list li")];
      withRects(rows);
      return { ...view, rows, grip: (i: number) => rows[i].querySelector(".grip")! };
    };

    it("lâcher une ligne plus bas la déplace du bon nombre de places, avec annonce", () => {
      const { onMove, onAnnounce, grip, rows } = open([water, mood, sleep]);
      fireEvent.pointerDown(grip(0), { pointerId: 7 });
      expect(capture).toHaveBeenCalledExactlyOnceWith(7);
      expect(rows[0].className).toBe("dragging");
      fireEvent.pointerMove(grip(0), { clientY: 100 });
      expect(rows[2].className).toBe("drop-target");
      fireEvent.pointerUp(grip(0));
      expect(onMove).toHaveBeenCalledExactlyOnceWith("eau", 2);
      expect(rows.map((li) => li.className)).toEqual(["", "", ""]);
      expect(onAnnounce).toHaveBeenLastCalledWith("Eau : position 3 sur 3");
    });

    it("lâcher sur place ne change rien ; un mouvement sans appui est ignoré ; annuler rend la main", () => {
      const { onMove, grip, rows } = open([water, mood]);
      fireEvent.pointerMove(grip(0), { clientY: 100 });
      expect(rows[1].className).toBe("");
      fireEvent.pointerDown(grip(1), { pointerId: 1 });
      fireEvent.pointerMove(grip(1), { clientY: 60 });
      fireEvent.pointerUp(grip(1));
      fireEvent.pointerUp(grip(1));
      expect(onMove).not.toHaveBeenCalled();
      fireEvent.pointerDown(grip(0), { pointerId: 1 });
      fireEvent.pointerCancel(grip(0));
      expect(rows[0].className).toBe("");
      fireEvent.pointerDown(grip(1), { pointerId: 1 });
      fireEvent.pointerMove(grip(1), { clientY: 5 });
      fireEvent.pointerUp(grip(1));
      expect(onMove).toHaveBeenCalledExactlyOnceWith("humeur", -1);
    });
  });
});
