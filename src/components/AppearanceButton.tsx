import { useState } from "react";
import { useFocusTrap } from "../hooks/useFocusTrap";
import type { Appearance, Theme } from "../lib/appearance";

interface Props {
  value: Appearance;
  onChange: (next: Appearance) => void;
}

const FLAGS = [
  ["largeText", "Texte plus grand"],
  ["highContrast", "Contraste élevé"],
  ["reduceMotion", "Réduire les animations"],
] as const;

function Panel({ value, onChange, onClose }: Props & { onClose: () => void }) {
  const panel = useFocusTrap<HTMLDivElement>();
  return (
    <div className="overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div
        className="sheet appearance"
        role="dialog"
        aria-modal="true"
        aria-labelledby="appearance-title"
        ref={panel}
        onKeyDown={(event) => event.key === "Escape" && onClose()}
      >
        <div className="appearance-head">
          <h2 id="appearance-title">Apparence et accessibilité</h2>
          <button type="button" onClick={onClose}>
            Fermer
          </button>
        </div>
        <label className="choice">
          Thème
          <select value={value.theme} onChange={(event) => onChange({ ...value, theme: event.target.value as Theme })}>
            <option value="auto">Auto</option>
            <option value="light">Clair</option>
            <option value="dark">Sombre</option>
          </select>
        </label>
        {FLAGS.map(([key, label]) => (
          <label className="choice" key={key}>
            <input type="checkbox" checked={value[key]} onChange={(event) => onChange({ ...value, [key]: event.target.checked })} />
            {label}
          </label>
        ))}
      </div>
    </div>
  );
}

/** Bouton rond de la barre du haut : ouvre le thème et les réglages d'accessibilité. */
export function AppearanceButton(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="round" aria-label="Apparence et accessibilité" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
        </svg>
      </button>
      {open && <Panel {...props} onClose={() => setOpen(false)} />}
    </>
  );
}
