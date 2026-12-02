import { useRef, useState, type MouseEvent } from "react";
import { HUES, hueOf } from "../lib/hues";

interface GridProps {
  /** Nom du groupe de boutons radio. */
  name: string;
  value: string;
  onChange: (hue: string) => void;
  /** Appelé après un choix fait à la souris ou au doigt (pas au clavier, qui parcourt les teintes). */
  onPick?: () => void;
}

/** Toutes les teintes, chacune avec son aperçu et son nom. */
export function HueGrid({ name, value, onChange, onPick }: GridProps) {
  // Un clic venu du clavier (flèches, Espace) a `detail` à 0 : on ne ferme qu'au pointeur.
  const pick = (event: MouseEvent) => {
    if (event.detail > 0) onPick?.();
  };
  return (
    <div className="hues">
      {HUES.map((hue) => (
        <label key={hue.id} className="hue-choice">
          <input type="radio" name={name} checked={value === hue.id} onChange={() => onChange(hue.id)} onClick={pick} />
          <span className="swatch" style={{ background: hue.color }} aria-hidden="true" />
          {hue.label}
        </label>
      ))}
    </div>
  );
}

interface PickerProps {
  /** Nom accessible du choix, par exemple « Teinte de la couleur 2 ». */
  label: string;
  name: string;
  value: string;
  onChange: (hue: string) => void;
}

/**
 * Choix d'une teinte qui tient sur une ligne : un bouton montre la teinte
 * actuelle et déplie, sous la ligne, toutes les teintes avec leur aperçu.
 */
export function HuePicker({ label, name, value, onChange }: PickerProps) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const hue = hueOf(value);
  const close = () => {
    setOpen(false);
    toggle.current!.focus();
  };

  return (
    <>
      <button
        ref={toggle}
        type="button"
        className="hue-toggle"
        aria-expanded={open}
        aria-label={`${label} : ${hue.label}`}
        onClick={() => setOpen(!open)}
      >
        <span className="swatch" style={{ background: hue.color }} aria-hidden="true" />
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <fieldset
          className="hue-panel"
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
        >
          <legend className="sr-only">{label}</legend>
          <HueGrid name={name} value={value} onChange={onChange} onPick={close} />
        </fieldset>
      )}
    </>
  );
}
