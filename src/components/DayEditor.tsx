import { useState, type FormEvent } from "react";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { formatAmount, parseAmount, shiftAmount } from "../lib/amount";
import type { Calendar, NumberCalendar } from "../lib/calendars";
import { formatDayTitle } from "../lib/dates";
import { MAX_NOTE_LENGTH, type Entry } from "../lib/entries";
import { hueOf } from "../lib/hues";

interface Props {
  calendar: Calendar;
  day: string;
  entry: Entry | undefined;
  /** Valeurs récemment saisies pour ce calendrier : raccourcis sous le champ (chiffres seulement). */
  suggestions?: number[];
  /** Nouvelle saisie du jour, ou `null` pour l'effacer. */
  onSave: (entry: Entry | null) => void;
  onClose: () => void;
}

/** Le pas de − et +, écrit comme sur la ligne du jour : sans décimale quand il est entier. */
const stepText = (calendar: NumberCalendar) => formatAmount(calendar.step, Number.isInteger(calendar.step) ? 0 : calendar.decimals);

/** Une valeur hors de l'échelle de couleurs prend la couleur de la tranche extrême : on le dit. */
function ScaleHint({ calendar, text }: { calendar: NumberCalendar; text: string }) {
  const { scale } = calendar;
  const typed = parseAmount(text, calendar.decimals);
  if (!scale || typed === null || (typed >= scale.min && typed <= scale.max)) return null;
  return (
    <p className="hint">
      Hors de l'échelle de couleurs ({formatAmount(scale.min, calendar.decimals)} à {formatAmount(scale.max, calendar.decimals)}) : la couleur est celle de la tranche la plus proche.
    </p>
  );
}

/** Panneau de saisie d'un jour : valeur selon le type du calendrier, et note facultative. */
export function DayEditor({ calendar, day, entry, suggestions = [], onSave, onClose }: Props) {
  const panel = useFocusTrap<HTMLDivElement>();
  const initialText = entry ? String(entry.value).replace(".", ",") : "";
  const [text, setText] = useState(initialText);
  const initialNote = entry?.note ?? "";
  const [note, setNote] = useState(initialNote);
  const touched = text !== initialText || note !== initialNote;
  const [error, setError] = useState<string | null>(null);
  // Toucher le voile avec une saisie non enregistrée ne ferme rien : on le dit.
  const [warned, setWarned] = useState(false);

  // Le champ reste du texte libre ; − et + et les raccourcis le réécrivent.
  const write = (value: number) => {
    setText(String(value).replace(".", ","));
    setError(null);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = calendar.kind === "number" ? parseAmount(text, calendar.decimals) : text;
    if (value === null || value === "") {
      setError(calendar.kind === "number" ? "Saisissez un nombre positif, avec une virgule ou un point (7,5)." : "Choisissez une couleur.");
      return;
    }
    const trimmed = note.trim();
    onSave(trimmed === "" ? { value } : { value, note: trimmed });
  };

  return (
    // Toucher le voile ferme la feuille, sauf s'il y a une saisie non enregistrée : un doigt qui dérape ne l'efface pas.
    <div
      className="overlay"
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        if (touched) setWarned(true);
        else onClose();
      }}
    >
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
              <div className="day-stepper">
                <input
                  id="day-value"
                  inputMode="decimal"
                  autoComplete="off"
                  value={text}
                  aria-invalid={error !== null}
                  aria-describedby={error === null ? undefined : "day-error"}
                  onChange={(event) => setText(event.target.value)}
                />
                <button
                  type="button"
                  className="step step-less"
                  aria-label={`Diminuer de ${stepText(calendar)}`}
                  onClick={() => write(shiftAmount(parseAmount(text, calendar.decimals) ?? 0, -calendar.step))}
                >
                  −
                </button>
                <button
                  type="button"
                  className="step step-more"
                  aria-label={`Augmenter de ${stepText(calendar)}`}
                  onClick={() => write(shiftAmount(parseAmount(text, calendar.decimals) ?? 0, calendar.step))}
                >
                  +
                </button>
              </div>
              <ScaleHint calendar={calendar} text={text} />
              {suggestions.length > 0 && (
                <div className="quick" role="group" aria-label="Valeurs récentes">
                  <span aria-hidden="true">Récentes :</span>
                  {suggestions.map((value) => (
                    <button
                      key={value}
                      type="button"
                      className="chip"
                      aria-pressed={parseAmount(text, calendar.decimals) === value}
                      onClick={() => write(value)}
                    >
                      {formatAmount(value, calendar.decimals)}
                    </button>
                  ))}
                </div>
              )}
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
          {warned && touched && (
            <p className="hint" role="status">
              Modifications non enregistrées : Enregistrer, ou Annuler pour les abandonner.
            </p>
          )}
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
