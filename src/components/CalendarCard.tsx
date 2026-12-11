import { formatAmount } from "../lib/amount";
import type { Calendar } from "../lib/calendars";
import type { Entry } from "../lib/entries";
import { hueOf } from "../lib/hues";
import type { LevelScale } from "../lib/stats";
import { goalReached, meetsGoal, numberLook } from "../lib/stats";
import { hueVars } from "./hueVars";

interface Props {
  calendar: Calendar;
  entry: Entry | undefined;
  /** Échelle des intensités d'un chiffre (`yearReference`), pour colorer la valeur. */
  reference: LevelScale;
  /** Nouvelle saisie du jour, ou `null` pour l'effacer. */
  onSave: (entry: Entry | null) => void;
  onEdit: () => void;
}

/** Un calendrier dans la vue « Aujourd'hui » : saisie en un geste pour le jour choisi. */
export function CalendarCard({ calendar, entry, reference, onSave, onEdit }: Props) {
  return (
    <>
      <div className="card-head">
        <h2 className="card-title">
          <a href={`#calendrier/${calendar.id}`}>{calendar.name}</a>
        </h2>
        <button type="button" className="link" aria-label={`Saisir ${calendar.name}`} onClick={onEdit}>
          Saisir
        </button>
      </div>
      {calendar.kind === "number" ? (
        <NumberInput calendar={calendar} entry={entry} reference={reference} onSave={onSave} />
      ) : (
        <div className="chips" role="group" aria-label={`Couleur du jour pour ${calendar.name}`}>
          {calendar.options.map((option) => {
            const pressed = entry?.value === option.id;
            const hue = hueOf(option.hue);
            return (
              <button
                key={option.id}
                type="button"
                className="chip"
                aria-pressed={pressed}
                // Couleur choisie : la pastille entière prend la teinte (encre contrastée garantie par hues.ts).
                style={pressed ? { background: hue.color, color: hue.ink } : undefined}
                onClick={() => onSave(pressed ? null : { ...entry, value: option.id })}
              >
                <span className="swatch" style={{ background: hue.color }} aria-hidden="true" />
                {option.label}
              </button>
            );
          })}
        </div>
      )}
      {entry?.note && <p className="note">{entry.note}</p>}
    </>
  );
}

function NumberInput({
  calendar,
  entry,
  reference,
  onSave,
}: {
  calendar: Extract<Calendar, { kind: "number" }>;
  entry: Entry | undefined;
  reference: LevelScale;
  onSave: (entry: Entry) => void;
}) {
  const value = entry ? (entry.value as number) : 0;
  const { goal, atMost, step, decimals } = calendar;
  // Arrondi au centième (précision maximale d'une saisie) : 0,1 + 0,2 ne doit pas donner 0,30000000000000004.
  const shift = (delta: number) => Math.max(0, Math.round((value + delta) * 100) / 100);
  const stepText = formatAmount(step, Number.isInteger(step) ? 0 : decimals);
  // La teinte est reposée sur la valeur : une échelle de palette remplace celle de la carte.
  const reached = entry !== undefined && goalReached(calendar, value);
  const look = entry && numberLook(calendar, value, reference);
  return (
    <>
      <div className="stepper">
        <button
          type="button"
          className="step"
          aria-label={`Retirer ${stepText} à ${calendar.name}`}
          disabled={value === 0}
          onClick={() => onSave({ ...entry, value: shift(-step) })}
        >
          −
        </button>
        <span className={look ? `amount tone-${look.level}` : "amount"} style={look && hueVars(look.hue)}>
          {entry ? formatAmount(value, calendar.decimals) : "—"}
          {calendar.unit !== "" && <span className="unit"> {calendar.unit}</span>}
          {reached && (
            <span className="amount-check" aria-hidden="true">
              {" "}
              ✓
            </span>
          )}
        </span>
        <button
          type="button"
          className="step"
          aria-label={`Ajouter ${stepText} à ${calendar.name}`}
          onClick={() => onSave({ ...entry, value: shift(step) })}
        >
          +
        </button>
      </div>
      {goal !== null && !atMost && (
        <div className="progress" aria-hidden="true">
          <span style={{ width: `${progress(value, goal, entry !== undefined) * 100}%` }} />
        </div>
      )}
      {goal !== null && (
        <p className="goal">
          Objectif : {atMost && "au plus "}
          {formatAmount(goal, calendar.decimals)}
          {entry !== undefined && (meetsGoal(goal, atMost, value) ? " · atteint" : atMost && " · dépassé")}
        </p>
      )}
    </>
  );
}

/** Part de l'objectif atteinte, entre 0 et 1 ; un objectif de 0 n'est atteint qu'une fois le jour saisi. */
function progress(value: number, goal: number, filled: boolean): number {
  return goal === 0 ? Number(filled) : Math.min(value / goal, 1);
}
