import { formatAmount } from "../lib/amount";
import type { Calendar } from "../lib/calendars";
import type { Entry } from "../lib/entries";
import { hueOf } from "../lib/hues";

interface Props {
  calendar: Calendar;
  entry: Entry | undefined;
  /** Nouvelle saisie du jour, ou `null` pour l'effacer. */
  onSave: (entry: Entry | null) => void;
  onEdit: () => void;
}

/** Un calendrier dans la vue « Aujourd'hui » : saisie en un geste pour le jour choisi. */
export function CalendarCard({ calendar, entry, onSave, onEdit }: Props) {
  return (
    <>
      <h2 className="card-title">
        <span className="dot" style={{ background: hueOf(calendar.hue).color }} aria-hidden="true" />
        <a href={`#calendrier/${calendar.id}`}>{calendar.name}</a>
      </h2>
      {calendar.kind === "number" ? (
        <NumberInput calendar={calendar} entry={entry} onSave={onSave} />
      ) : (
        <div className="chips" role="group" aria-label={`Couleur du jour pour ${calendar.name}`}>
          {calendar.options.map((option) => (
            <button
              key={option.id}
              type="button"
              className="chip"
              aria-pressed={entry?.value === option.id}
              onClick={() => onSave(entry?.value === option.id ? null : { ...entry, value: option.id })}
            >
              <span className="swatch" style={{ background: hueOf(option.hue).color }} aria-hidden="true" />
              {option.label}
            </button>
          ))}
        </div>
      )}
      <button type="button" className="link" aria-label={`Saisir ${calendar.name}`} onClick={onEdit}>
        Saisir
      </button>
      {entry?.note && <p className="note">{entry.note}</p>}
    </>
  );
}

function NumberInput({
  calendar,
  entry,
  onSave,
}: {
  calendar: Extract<Calendar, { kind: "number" }>;
  entry: Entry | undefined;
  onSave: (entry: Entry) => void;
}) {
  const value = entry ? (entry.value as number) : 0;
  const reached = entry !== undefined && calendar.goal !== null && value >= calendar.goal;
  return (
    <>
      <div className="stepper">
        <button
          type="button"
          className="step"
          aria-label={`Retirer 1 à ${calendar.name}`}
          disabled={value === 0}
          onClick={() => onSave({ ...entry, value: Math.max(0, value - 1) })}
        >
          −
        </button>
        <span className="amount">
          {entry ? formatAmount(value, calendar.decimals) : "—"}
          {calendar.unit !== "" && <span className="unit"> {calendar.unit}</span>}
        </span>
        <button
          type="button"
          className="step"
          aria-label={`Ajouter 1 à ${calendar.name}`}
          onClick={() => onSave({ ...entry, value: value + 1 })}
        >
          +
        </button>
      </div>
      {calendar.goal !== null && (
        <p className="goal">
          Objectif : {formatAmount(calendar.goal, calendar.decimals)}
          {reached && " · atteint"}
        </p>
      )}
    </>
  );
}
