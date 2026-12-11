import { formatAmount, shiftAmount } from "../lib/amount";
import type { Calendar } from "../lib/calendars";
import type { Entry } from "../lib/entries";
import { hueOf } from "../lib/hues";
import type { LevelScale } from "../lib/stats";
import { goalReached, meetsGoal, numberLook } from "../lib/stats";
import { hueVars } from "./hueVars";

interface Props {
  calendar: Calendar;
  entry: Entry | undefined;
  /** La saisie de la veille, pour la reprendre en un geste tant que le jour est vide. */
  previous: Entry | undefined;
  /** Échelle des intensités d'un chiffre (`yearReference`), pour colorer la valeur. */
  reference: LevelScale;
  /** Nouvelle saisie du jour, ou `null` pour l'effacer. */
  onSave: (entry: Entry | null) => void;
  onEdit: () => void;
}

/** Un calendrier dans la vue « Jour » : une ligne (nom, saisie en un geste) pour le jour choisi. */
export function CalendarRow({ calendar, entry, previous, reference, onSave, onEdit }: Props) {
  return (
    <>
      <div className="row-name">
        <div className="row-line">
          <h2 className="row-title">
            <a href={`#calendrier/${calendar.id}`}>{calendar.name}</a>
          </h2>
          <button type="button" className="more" aria-label={`Détails et note de ${calendar.name}`} title="Détails et note" onClick={onEdit}>
            …
          </button>
        </div>
        {calendar.kind === "number" && <Goal calendar={calendar} entry={entry} />}
        {calendar.kind === "palette" && <Chosen calendar={calendar} entry={entry} />}
        {entry?.note && <p className="note">{entry.note}</p>}
      </div>
      <div className="row-control">
        {calendar.kind === "number" ? (
          <NumberInput calendar={calendar} entry={entry} previous={previous} reference={reference} onSave={onSave} />
        ) : (
          <div className="dots" role="group" aria-label={`Couleur du jour pour ${calendar.name}`}>
            {calendar.options.map((option) => {
              const pressed = entry?.value === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  className="dot-choice"
                  aria-pressed={pressed}
                  title={option.label}
                  onClick={() => onSave(pressed ? null : { ...entry, value: option.id })}
                >
                  <span className="swatch" style={{ background: hueOf(option.hue).color }} aria-hidden="true" />
                  <span className="sr-only">{option.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

function NumberInput({
  calendar,
  entry,
  previous,
  reference,
  onSave,
}: {
  calendar: Extract<Calendar, { kind: "number" }>;
  entry: Entry | undefined;
  previous: Entry | undefined;
  reference: LevelScale;
  onSave: (entry: Entry) => void;
}) {
  const value = entry ? (entry.value as number) : 0;
  const { step, decimals } = calendar;
  const shift = (delta: number) => shiftAmount(value, delta);
  const stepText = formatAmount(step, Number.isInteger(step) ? 0 : decimals);
  // La teinte est reposée sur la valeur : une échelle de palette remplace celle de la carte.
  const reached = entry !== undefined && goalReached(calendar, value);
  const look = entry && numberLook(calendar, value, reference);
  return (
    <>
    <div
      className="stepper"
      onKeyDown={(event) => {
        // « + » et « − » au clavier, quand le focus est sur la saisie de ce calendrier.
        if (event.key === "+") onSave({ ...entry, value: shift(step) });
        else if (event.key === "-" && value !== 0) onSave({ ...entry, value: shift(-step) });
      }}
    >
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
    {entry === undefined && previous !== undefined && (
      <button type="button" className="same" onClick={() => onSave({ value: previous.value })}>
        Comme hier ({formatAmount(previous.value as number, calendar.decimals)}
        {calendar.unit !== "" && ` ${calendar.unit}`})
      </button>
    )}
    </>
  );
}

/** Objectif du calendrier sous son nom, avec l'état du jour une fois saisi. */
function Goal({ calendar, entry }: { calendar: Extract<Calendar, { kind: "number" }>; entry: Entry | undefined }) {
  const { goal, atMost } = calendar;
  if (goal === null) return null;
  return (
    <p className="goal">
      Objectif : {atMost && "au plus "}
      {formatAmount(goal, calendar.decimals)}
      {entry !== undefined && (meetsGoal(goal, atMost, entry.value as number) ? " · atteint" : atMost && " · dépassé")}
    </p>
  );
}

/** La couleur choisie du jour, nommée sous le nom du calendrier : les pastilles seules ne disent pas laquelle est laquelle. */
function Chosen({ calendar, entry }: { calendar: Extract<Calendar, { kind: "palette" }>; entry: Entry | undefined }) {
  const option = calendar.options.find((candidate) => candidate.id === entry?.value);
  return option ? <p className="goal">{option.label}</p> : null;
}
