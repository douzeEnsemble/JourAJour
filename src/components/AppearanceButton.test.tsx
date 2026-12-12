import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Appearance } from "../lib/appearance";
import { AppearanceButton } from "./AppearanceButton";

const value: Appearance = { theme: "auto", largeText: false, highContrast: true, reduceMotion: false };
const setup = async () => {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<AppearanceButton value={value} onChange={onChange} />);
  const open = screen.getByRole("button", { name: "Apparence et accessibilité" });
  await user.click(open);
  return { user, onChange, open };
};

describe("AppearanceButton", () => {
  it("n'ouvre le dialogue qu'à la demande", () => {
    render(<AppearanceButton value={value} onChange={vi.fn()} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button").getAttribute("aria-haspopup")).toBe("dialog");
  });

  it("montre les réglages actuels et signale chaque changement", async () => {
    const { user, onChange } = await setup();
    expect(screen.getByRole("dialog", { name: "Apparence et accessibilité" })).toBeTruthy();
    expect((screen.getByRole("checkbox", { name: "Contraste élevé" }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole("radio", { name: "Auto" }) as HTMLInputElement).checked).toBe(true);
    await user.click(screen.getByRole("radio", { name: "Sombre" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...value, theme: "dark" });
    await user.click(screen.getByRole("radio", { name: "Clair" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...value, theme: "light" });
    await user.click(screen.getByRole("checkbox", { name: "Texte plus grand" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...value, largeText: true });
    await user.click(screen.getByRole("checkbox", { name: "Contraste élevé" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...value, highContrast: false });
    await user.click(screen.getByRole("checkbox", { name: "Réduire les animations" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...value, reduceMotion: true });
  });

  it("se ferme par « Fermer », Échap ou le voile, et rend le focus", async () => {
    const { user, open } = await setup();
    await user.click(screen.getByRole("button", { name: "Fermer" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(open);
    await user.click(open);
    await user.keyboard("a");
    expect(screen.getByRole("dialog")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.click(open);
    await user.click(screen.getByRole("heading", { name: "Apparence et accessibilité" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    await user.click(document.querySelector(".overlay")!);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
