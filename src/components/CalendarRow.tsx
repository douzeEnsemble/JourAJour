import { useState } from "react";
import { formatAmount, shiftAmount, unitFor } from "../lib/amount";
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
  /** `undoable` : un geste d'un coup, que l'écran propose d'annuler. */
  onSave: (entry: Entry | null, undoable?: boolean) => void;
  onEdit: () => void;
}

/** Un calendrier dans la vue « Jour » : une ligne (nom, saisie en un geste) pour le jour choisi. */
export function CalendarRow({ calendar, entry, previous, reference, onSave, onEdit }: Props) {
  // Un jour vide qui propose « Comme la veille » garde la place du bouton une fois saisi : la carte ne rétrécit pas sous le pouce.
  const same = entry === undefined && previous !== undefined ? sameText(calendar, previous) : null;
  const [reserve] = useState(same !== null);
  return (
    <>
      <div className="row-name">
        <div className="row-line">
          <h2 className="row-title">
            <a href={`#calendrier/${calendar.id}`}>{calendar.name}</a>
          </h2>
          <button type="button" className="more" aria-label={`Détails et note de ${calendar.name}`} title="Détails et note" onClick={onEdit}>
            <span aria-hidden="true">✎ </span>Note
          </button>
        </div>
        {calendar.kind === "number" && <Goal calendar={calendar} entry={entry} />}
        {same !== null && (
          <button type="button" className="same" onClick={() => onSave({ value: previous!.value }, true)}>
            Comme la veille ({same})
          </button>
        )}
        {reserve && entry !== undefined && <span className="same-slot" aria-hidden="true" />}
        {entry?.note && <p className="note">{entry.note}</p>}
      </div>
      <div className="row-control">
        {calendar.kind === "number" ? (
          <NumberInput calendar={calendar} entry={entry} reference={reference} onSave={onSave} />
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
                  <span className="dot-label">{option.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

/** Ce que « Comme la veille » reprendrait (la valeur, avec son unité, ou le nom de la couleur), ou `null` : rien à proposer (un zéro ne vaut pas la peine, une couleur disparue non plus). */
function sameText(calendar: Calendar, previous: Entry): string | null {
  if (calendar.kind === "palette") return calendar.options.find((option) => option.id === previous.value)?.label ?? null;
  const value = previous.value as number;
  if (value === 0) return null;
  const amount = formatAmount(value, calendar.decimals);
  return calendar.unit === "" ? amount : `${amount} ${unitFor(calendar.unit, value)}`;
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
  onSave: (entry: Entry | null) => void;
}) {
  const value = entry ? (entry.value as number) : 0;
  const { step, decimals } = calendar;
  const shift = (delta: number) => shiftAmount(value, delta);
  const stepText = formatAmount(step, Number.isInteger(step) ? 0 : decimals);
  // La teinte est reposée sur la valeur : une échelle de palette remplace celle de la carte.
  const clears = entry !== undefined && value === 0;
  const reached = entry !== undefined && goalReached(calendar, value);
  const look = entry && numberLook(calendar, value, reference);
  return (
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
          aria-label={clears ? `Effacer ${calendar.name}` : `Retirer ${stepText} à ${calendar.name}`}
          disabled={entry === undefined}
          // À 0, − efface le jour (il se rétablit par « Annuler ») : un chiffre se vide sans passer par la saisie détaillée.
          onClick={() => onSave(clears ? null : { ...entry, value: shift(-step) })}
        >
          −
        </button>
        <span className={look ? `amount tone-${look.level}` : "amount unset"} style={look && hueVars(look.hue)}>
          {entry ? formatAmount(value, calendar.decimals) : "—"}
          {entry && calendar.unit !== "" && <span className="unit"> {unitFor(calendar.unit, value)}</span>}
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
