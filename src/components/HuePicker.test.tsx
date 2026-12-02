import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { HUES } from "../lib/hues";
import { HueGrid, HuePicker } from "./HuePicker";

function Picker({ onChange }: { onChange: (hue: string) => void }) {
  const [value, setValue] = useState("vert");
  return (
    <>
      <HuePicker
        label="Teinte"
        name="t"
        value={value}
        onChange={(hue) => {
          onChange(hue);
          setValue(hue);
        }}
      />
      <button type="button">Ailleurs</button>
    </>
  );
}

const toggle = () => screen.getByRole("button", { name: /^Teinte : / });

describe("HueGrid", () => {
  it("montre chaque teinte avec son aperçu et son nom", () => {
    const { container } = render(<HueGrid name="g" value="rouge" onChange={vi.fn()} />);
    expect(container.querySelector("label")!.outerHTML).toMatchInlineSnapshot(`"<label class="hue-choice"><input type="radio" checked="" name="g"><span class="swatch" style="background: rgb(198, 40, 40);" aria-hidden="true"></span>Rouge</label>"`);
    expect(screen.getAllByRole("radio")).toHaveLength(HUES.length);
    expect(screen.getByLabelText("Rouge")).toBeChecked();
    expect(screen.getByLabelText("Ardoise")).not.toBeChecked();
  });

  it("signale le choix, même sans rien à faire après", async () => {
    const onChange = vi.fn();
    render(<HueGrid name="g" value="rouge" onChange={onChange} />);
    await userEvent.click(screen.getByLabelText("Sable"));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("sable");
  });
});

describe("HuePicker", () => {
  it("fermé, montre la teinte choisie", () => {
    const { container } = render(<Picker onChange={vi.fn()} />);
    expect(container.querySelector(".hue-toggle")!.outerHTML).toMatchInlineSnapshot(`"<button type="button" class="hue-toggle" aria-expanded="false" aria-label="Teinte : Vert"><span class="swatch" style="background: rgb(46, 125, 50);" aria-hidden="true"></span><span aria-hidden="true">▾</span></button>"`);
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("s'ouvre et se referme avec son bouton", async () => {
    const { container } = render(<Picker onChange={vi.fn()} />);
    await userEvent.click(toggle());
    expect(toggle().getAttribute("aria-expanded")).toBe("true");
    const panel = screen.getByRole("group", { name: "Teinte" });
    expect(panel.firstElementChild!.outerHTML).toBe('<legend class="sr-only">Teinte</legend>');
    expect(container.querySelector(".hue-panel")).toBe(panel);
    expect(screen.getByLabelText("Vert")).toBeChecked();
    await userEvent.click(toggle());
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("un choix au pointeur referme et rend le focus au bouton", async () => {
    const onChange = vi.fn();
    render(<Picker onChange={onChange} />);
    await userEvent.click(toggle());
    await userEvent.click(screen.getByLabelText("Indigo"));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("indigo");
    expect(screen.queryByRole("group")).toBeNull();
    expect(toggle()).toHaveAccessibleName("Teinte : Indigo");
    expect(toggle()).toHaveFocus();
  });

  it("au clavier, parcourir les teintes laisse ouvert ; Échap referme", async () => {
    const onChange = vi.fn();
    render(<Picker onChange={onChange} />);
    await userEvent.click(toggle());
    // Un clic de clavier (flèches, Espace) a `detail` à 0.
    fireEvent.click(screen.getByLabelText("Olive"), { detail: 0 });
    expect(onChange).toHaveBeenLastCalledWith("olive");
    expect(screen.getByRole("group")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByLabelText("Olive"), { key: "Enter" });
    expect(screen.getByRole("group")).toBeInTheDocument();
    screen.getByRole("button", { name: "Ailleurs" }).focus();
    fireEvent.keyDown(screen.getByLabelText("Olive"), { key: "Escape" });
    expect(screen.queryByRole("group")).toBeNull();
    expect(toggle()).toHaveFocus();
    expect(toggle()).toHaveAccessibleName("Teinte : Olive");
  });
});
