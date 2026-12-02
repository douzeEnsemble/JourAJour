import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ARM_DELAY_MS, ArmedButton } from "./ArmedButton";

describe("ArmedButton", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const setup = () => {
    const onConfirm = vi.fn();
    const view = render(<ArmedButton label="Supprimer" armedLabel="Confirmer" onConfirm={onConfirm} />);
    return { onConfirm, ...view };
  };

  it("s'arme au premier clic et confirme au second", () => {
    const { onConfirm, container } = setup();
    expect(container.innerHTML).toBe('<button type="button" class="danger">Supprimer</button>');
    // Au repos, aucun minuteur ne tourne.
    expect(vi.getTimerCount()).toBe(0);
    fireEvent.click(screen.getByRole("button"));
    expect(container.innerHTML).toBe('<button type="button" class="danger armed">Confirmer</button>');
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button"));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("se désarme au bout du délai", () => {
    const { onConfirm } = setup();
    expect(ARM_DELAY_MS).toBe(3000);
    fireEvent.click(screen.getByRole("button"));
    act(() => vi.advanceTimersByTime(ARM_DELAY_MS - 1));
    expect(screen.getByRole("button").textContent).toBe("Confirmer");
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("button").textContent).toBe("Supprimer");
    fireEvent.click(screen.getByRole("button"));
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("n'oublie pas son minuteur quand il disparaît", () => {
    const { unmount } = setup();
    fireEvent.click(screen.getByRole("button"));
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
