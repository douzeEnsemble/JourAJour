import { useState, type FormEvent } from "react";
import { useViewHeading } from "../hooks/useViewHeading";
import type { Decimals } from "../lib/amount";
import {
  DEFAULT_DRAFT,
  MAX_LABEL_LENGTH,
  MAX_NAME_LENGTH,
  MAX_OPTIONS,
  MAX_UNIT_LENGTH,
  MIN_OPTIONS,
  draftError,
  draftOf,
  type Calendar,
  type CalendarDraft,
} from "../lib/calendars";
import { ArmedButton } from "../components/ArmedButton";
import { countDaysOutside, type Entries } from "../lib/entries";
import { HuePicker } from "../components/HuePicker";
import { PALETTES, applyPalette, unusedHue, usesPalette, type Palette } from "../lib/palettes";
import { hueOf } from "../lib/hues";

/** Ce qu'il faut pour modifier un calendrier existant plutôt qu'en créer un. */
export interface Editing {
  calendar: Calendar;
  entries: Entries;
  onDelete: () => void;
}

interface Props {
  editing?: Editing;
  onSave: (draft: CalendarDraft) => void;
}

/**
 * Création ou modification d'un calendrier : nom, type de valeur (fixé une
 * fois pour toutes à la création), couleur, puis réglages propres au type.
 */
export function CalendarForm({ editing, onSave }: Props) {
  const title = editing ? "Modifier le calendrier" : "Nouveau calendrier";
  const heading = useViewHeading(title);
  const [draft, setDraft] = useState(() => (editing ? draftOf(editing.calendar) : DEFAULT_DRAFT));
  const lostDays =
    editing?.calendar.kind === "palette"
      ? countDaysOutside(
          editing.entries,
          editing.calendar.id,
          draft.options.map((option) => option.id),
        )
      : 0;
  const savedDays = editing ? Object.keys(editing.entries[editing.calendar.id] ?? {}).length : 0;
  const roundedDays = editing?.calendar.kind === "number" && draft.decimals < editing.calendar.decimals ? savedDays : 0;
  // Les réglages avancés restent repliés tant qu'on garde les valeurs par défaut ; une erreur qui s'y cache les déplie.
  const [advanced, setAdvanced] = useState(
    () => draft.decimals !== DEFAULT_DRAFT.decimals || draft.step !== DEFAULT_DRAFT.step || draft.scale !== DEFAULT_DRAFT.scale,
  );
  const [error, setError] = useState<string | null>(null);
  const patch = (change: Partial<CalendarDraft>) => setDraft({ ...draft, ...change });
  const setOption = (index: number, change: Partial<CalendarDraft["options"][number]>) =>
    patch({ options: draft.options.map((option, i) => (i === index ? { ...option, ...change } : option)) });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const problem = draftError(draft);
    if (problem === null) onSave(draft);
    else {
      setError(problem);
      // Sans le nom ni l'objectif, ce qui reste en erreur est dans les réglages avancés.
      if (draftError({ ...draft, name: "x", goal: "" }) !== null) setAdvanced(true);
    }
  };

  return (
    <main className="page">
      <h1 ref={heading} tabIndex={-1}>
        {title}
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
        <fieldset className="kind">
          <legend>Type de valeur</legend>
          {editing && <p className="hint">Le type ne change pas après la création.</p>}
          <label className="choice">
            <input
              type="radio"
              name="kind"
              checked={draft.kind === "number"}
              disabled={editing !== undefined}
              onChange={() => patch({ kind: "number" })}
            />
            <span>
              <b>Chiffre</b> 6 verres, 7,5 heures, 11 240 pas
            </span>
          </label>
          <label className="choice">
            <input
              type="radio"
              name="kind"
              checked={draft.kind === "palette"}
              disabled={editing !== undefined}
              onChange={() => patch({ kind: "palette" })}
            />
            <span>
              <b>Couleurs</b> une couleur par jour, avec votre légende
            </span>
          </label>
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
            <label htmlFor="cal-goal">Objectif quotidien (facultatif)</label>
            <input
              id="cal-goal"
              inputMode="decimal"
              autoComplete="off"
              value={draft.goal}
              onChange={(event) => patch({ goal: event.target.value })}
            />
            <label className="choice">
              <input type="checkbox" checked={draft.atMost} onChange={(event) => patch({ atMost: event.target.checked })} />
              <span>Objectif « au plus » (moins, c'est mieux)</span>
            </label>
            <details
              className="advanced"
              open={advanced}
              onToggle={(event) => setAdvanced(event.currentTarget.open)}
            >
              <summary>
                Réglages avancés <small>précision, pas, couleurs</small>
              </summary>
              <div className="form">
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
                {roundedDays > 0 && (
                  <p className="hint">
                    {roundedDays === 1
                      ? "Le jour déjà saisi s'affichera arrondi à cette précision."
                      : `Les ${roundedDays} jours déjà saisis s'afficheront arrondis à cette précision.`}
                  </p>
                )}
                <label htmlFor="cal-step">Pas des boutons + et −</label>
                <input
                  id="cal-step"
                  inputMode="decimal"
                  autoComplete="off"
                  value={draft.step}
                  onChange={(event) => patch({ step: event.target.value })}
                />
                <fieldset>
                  <legend>Couleurs selon la valeur (facultatif)</legend>
                  <p className="hint">Sans palette, le chiffre prend la teinte du calendrier, plus soutenue vers l'objectif.</p>
                  <div className="palettes">
                    {PALETTES.map((palette) => (
                      <PaletteButton
                        key={palette.id}
                        palette={palette}
                        pressed={draft.scale === palette.id}
                        // Un second clic sur la palette choisie revient à la teinte du calendrier.
                        onClick={() => patch({ scale: draft.scale === palette.id ? "" : palette.id })}
                      />
                    ))}
                  </div>
                  {draft.scale !== "" && (
                    <div className="scale-range">
                      <label htmlFor="cal-scale-min">Minimum (première couleur)</label>
                      <input
                        id="cal-scale-min"
                        inputMode="decimal"
                        autoComplete="off"
                        value={draft.scaleMin}
                        onChange={(event) => patch({ scaleMin: event.target.value })}
                      />
                      <label htmlFor="cal-scale-max">Maximum (dernière couleur)</label>
                      <input
                        id="cal-scale-max"
                        inputMode="decimal"
                        autoComplete="off"
                        value={draft.scaleMax}
                        onChange={(event) => patch({ scaleMax: event.target.value })}
                      />
                    </div>
                  )}
                </fieldset>
              </div>
            </details>
          </>
        ) : (
          <>
            <fieldset>
              <legend>Palette</legend>
              <div className="palettes">
                {PALETTES.map((palette) => (
                  <PaletteButton
                    key={palette.id}
                    palette={palette}
                    pressed={usesPalette(draft.options, palette)}
                    onClick={() => patch({ options: applyPalette(draft.options, palette) })}
                  />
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
        {lostDays > 0 && (
          <p className="warning" role="status">
            {lostDays === 1
              ? "1 jour noté avec une couleur retirée sera effacé."
              : `${lostDays} jours notés avec une couleur retirée seront effacés.`}
          </p>
        )}
        {error !== null && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="actions sticky">
          <button type="submit" className="primary">
            {editing ? "Enregistrer" : "Créer"}
          </button>
          <a className="button" href={editing ? `#calendrier/${editing.calendar.id}` : "#"}>
            Annuler
          </a>
        </div>
      </form>
      {editing && (
        <section className="danger-zone" aria-labelledby="danger-title">
          <h2 id="danger-title">Supprimer le calendrier</h2>
          <p>Le calendrier et tous ses jours notés disparaissent de cet appareil.</p>
          <ArmedButton label="Supprimer" armedLabel="Confirmer la suppression" onConfirm={editing.onDelete} />
        </section>
      )}
    </main>
  );
}

/** Une palette à choisir : ses teintes en aperçu, puis son nom. */
function PaletteButton({ palette, pressed, onClick }: { palette: Palette; pressed: boolean; onClick: () => void }) {
  return (
    <button type="button" className="palette" aria-pressed={pressed} onClick={onClick}>
      <span className="palette-swatches" aria-hidden="true">
        {palette.hues.map((hue) => (
          <span key={hue} className="swatch" style={{ background: hueOf(hue).color }} />
        ))}
      </span>
      {palette.name}
    </button>
  );
}
