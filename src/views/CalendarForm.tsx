import { useState, type FormEvent } from "react";
import { useViewHeading } from "../hooks/useViewHeading";
import type { Decimals } from "../lib/amount";
import { DEFAULT_DRAFT, MAX_LABEL_LENGTH, MAX_NAME_LENGTH, MAX_OPTIONS, MAX_UNIT_LENGTH, MIN_OPTIONS, draftError, type CalendarDraft } from "../lib/calendars";
import { HueGrid, HuePicker } from "../components/HuePicker";
import { PALETTES, paletteOf, unusedHue } from "../lib/palettes";
import { hueOf } from "../lib/hues";

interface Props {
  onCreate: (draft: CalendarDraft) => void;
}

/** Création d'un calendrier : nom, type de valeur (fixé une fois pour toutes), couleur. */
export function CalendarForm({ onCreate }: Props) {
  const heading = useViewHeading("Nouveau calendrier");
  const [draft, setDraft] = useState(DEFAULT_DRAFT);
  const [error, setError] = useState<string | null>(null);
  const patch = (change: Partial<CalendarDraft>) => setDraft({ ...draft, ...change });
  const setOption = (index: number, change: Partial<CalendarDraft["options"][number]>) =>
    patch({ options: draft.options.map((option, i) => (i === index ? { ...option, ...change } : option)) });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const problem = draftError(draft);
    if (problem === null) onCreate(draft);
    else setError(problem);
  };

  return (
    <main className="page">
      <h1 ref={heading} tabIndex={-1}>
        Nouveau calendrier
      </h1>
      <form className="form" onSubmit={submit} noValidate>
        <label htmlFor="cal-name">Nom</label>
        <input
          id="cal-name"
          autoComplete="off"
          maxLength={MAX_NAME_LENGTH}
          value={draft.name}
          onChange={(event) => patch({ name: event.target.value })}
        />
        <fieldset>
          <legend>Type de valeur</legend>
          <label className="choice">
            <input type="radio" name="kind" checked={draft.kind === "number"} onChange={() => patch({ kind: "number" })} />
            <span>
              <b>Chiffre</b> 6 verres, 7,5 heures, 11 240 pas
            </span>
          </label>
          <label className="choice">
            <input type="radio" name="kind" checked={draft.kind === "palette"} onChange={() => patch({ kind: "palette" })} />
            <span>
              <b>Couleurs</b> une couleur par jour, avec votre légende
            </span>
          </label>
        </fieldset>
        <fieldset>
          <legend>Couleur du calendrier</legend>
          <HueGrid name="hue" value={draft.hue} onChange={(hue) => patch({ hue })} />
        </fieldset>
        {draft.kind === "number" ? (
          <>
            <label htmlFor="cal-unit">Unité (facultative)</label>
            <input
              id="cal-unit"
              autoComplete="off"
              maxLength={MAX_UNIT_LENGTH}
              value={draft.unit}
              onChange={(event) => patch({ unit: event.target.value })}
            />
            <label htmlFor="cal-decimals">Précision</label>
            <select
              id="cal-decimals"
              value={draft.decimals}
              onChange={(event) => patch({ decimals: Number(event.target.value) as Decimals })}
            >
              <option value="0">Nombres entiers</option>
              <option value="1">1 décimale</option>
              <option value="2">2 décimales</option>
            </select>
            <label htmlFor="cal-goal">Objectif quotidien (facultatif)</label>
            <input
              id="cal-goal"
              inputMode="decimal"
              autoComplete="off"
              value={draft.goal}
              onChange={(event) => patch({ goal: event.target.value })}
            />
          </>
        ) : (
          <>
            <fieldset>
              <legend>Partir d'une palette</legend>
              <div className="palettes">
                {PALETTES.map((palette) => (
                  <button
                    key={palette.id}
                    type="button"
                    className="palette"
                    aria-pressed={paletteOf(draft.options) === palette}
                    onClick={() => patch({ options: [...palette.options] })}
                  >
                    <span className="palette-swatches" aria-hidden="true">
                      {palette.options.map((option) => (
                        <span key={option.hue} className="swatch" style={{ background: hueOf(option.hue).color }} />
                      ))}
                    </span>
                    {palette.name}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Légende</legend>
              <ol className="options">
                {draft.options.map((option, i) => (
                  <li key={i}>
                    <label htmlFor={`option-label-${i}`} className="sr-only">{`Nom de la couleur ${i + 1}`}</label>
                    <input
                      id={`option-label-${i}`}
                      autoComplete="off"
                      maxLength={MAX_LABEL_LENGTH}
                      value={option.label}
                      onChange={(event) => setOption(i, { label: event.target.value })}
                    />
                    <HuePicker
                      label={`Teinte de la couleur ${i + 1}`}
                      name={`option-hue-${i}`}
                      value={option.hue}
                      onChange={(hue) => setOption(i, { hue })}
                    />
                    <button
                      type="button"
                      aria-label={`Retirer la couleur ${i + 1}`}
                      disabled={draft.options.length <= MIN_OPTIONS}
                      onClick={() => patch({ options: draft.options.filter((_, j) => j !== i) })}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ol>
              <button
                type="button"
                disabled={draft.options.length >= MAX_OPTIONS}
                onClick={() => patch({ options: [...draft.options, { label: "", hue: unusedHue(draft.options) }] })}
              >
                Ajouter une couleur
              </button>
            </fieldset>
          </>
        )}
        {error !== null && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button type="submit" className="primary">
            Créer
          </button>
          <a className="button" href="#">
            Annuler
          </a>
        </div>
      </form>
    </main>
  );
}
