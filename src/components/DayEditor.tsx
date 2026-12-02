import { useState, type FormEvent } from "react";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { parseAmount } from "../lib/amount";
import type { Calendar } from "../lib/calendars";
import { formatDayTitle } from "../lib/dates";
import { MAX_NOTE_LENGTH, type Entry } from "../lib/entries";
import { hueOf } from "../lib/hues";

interface Props {
  calendar: Calendar;
  day: string;
  entry: Entry | undefined;
  /** Nouvelle saisie du jour, ou `null` pour l'effacer. */
  onSave: (entry: Entry | null) => void;
  onClose: () => void;
}

/** Panneau de saisie d'un jour : valeur selon le type du calendrier, et note facultative. */
export function DayEditor({ calendar, day, entry, onSave, onClose }: Props) {
  const panel = useFocusTrap<HTMLDivElement>();
  const [text, setText] = useState(entry ? String(entry.value).replace(".", ",") : "");
  const [note, setNote] = useState(entry?.note ?? "");
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = calendar.kind === "number" ? parseAmount(text, calendar.decimals) : text;
    if (value === null || value === "") {
      setError(calendar.kind === "number" ? "Saisissez un nombre positif." : "Choisissez une couleur.");
      return;
    }
    const trimmed = note.trim();
    onSave(trimmed === "" ? { value } : { value, note: trimmed });
  };

  return (
    <div className="overlay">
      <div
        ref={panel}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="day-editor-title"
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
      >
        <h2 id="day-editor-title">{formatDayTitle(day)}</h2>
        <p className="sheet-sub">{calendar.name}</p>
        <form className="form" onSubmit={submit} noValidate>
          {calendar.kind === "number" ? (
            <>
              <label htmlFor="day-value">{calendar.unit === "" ? "Valeur" : `Valeur (${calendar.unit})`}</label>
              <input
                id="day-value"
                inputMode="decimal"
                autoComplete="off"
                value={text}
                aria-invalid={error !== null}
                aria-describedby={error === null ? undefined : "day-error"}
                onChange={(event) => setText(event.target.value)}
              />
            </>
          ) : (
            <fieldset aria-describedby={error === null ? undefined : "day-error"}>
              <legend>Couleur du jour</legend>
              {calendar.options.map((option) => (
                <label key={option.id} className="choice">
                  <input
                    type="radio"
                    name="day-choice"
                    checked={text === option.id}
                    onChange={() => setText(option.id)}
                  />
                  <span className="swatch" style={{ background: hueOf(option.hue).color }} aria-hidden="true" />
                  {option.label}
                </label>
              ))}
            </fieldset>
          )}
          <label htmlFor="day-note">Note (facultative)</label>
          <textarea
            id="day-note"
            rows={2}
            maxLength={MAX_NOTE_LENGTH}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          {error !== null && (
            <p id="day-error" className="error" role="alert">
              {error}
            </p>
          )}
          <div className="actions">
            <button type="submit" className="primary">
              Enregistrer
            </button>
            {entry && (
              <button type="button" onClick={() => onSave(null)}>
                Effacer
              </button>
            )}
            <button type="button" onClick={onClose}>
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
