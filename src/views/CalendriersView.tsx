import { useState } from "react";
import { EmptyCalendars } from "../components/EmptyCalendars";
import { ReorderList } from "../components/ReorderList";
import { useViewHeading } from "../hooks/useViewHeading";
import type { Calendar, CalendarDraft } from "../lib/calendars";

interface Props {
  calendars: Calendar[];
  /** Déplace un calendrier de `delta` places dans la liste (−1 : vers le haut). */
  onMove: (id: string, delta: number) => void;
  /** Crée un calendrier depuis un modèle (état vide). */
  onCreate: (draft: CalendarDraft) => void;
}

const KIND_LABEL: Record<Calendar["kind"], string> = { number: "Chiffre", palette: "Couleurs" };

/** Onglet « Calendriers » : tous les calendriers, chacun menant à son mois ou à sa modification, et leur ordre. */
export function CalendriersView({ calendars, onMove, onCreate }: Props) {
  const heading = useViewHeading("Calendriers");
  const [ordering, setOrdering] = useState(false);
  const [announce, setAnnounce] = useState("");
  return (
    <main className="page">
      <h1 ref={heading} tabIndex={-1}>
        Calendriers
      </h1>
      {calendars.length === 0 ? (
        <EmptyCalendars onCreate={onCreate} />
      ) : ordering ? (
        <>
          <p className="hint">Faites glisser la poignée ⋮⋮, ou utilisez ↑ et ↓. L'ordre est aussi celui de l'écran Jour.</p>
          <ReorderList calendars={calendars} onMove={onMove} onAnnounce={setAnnounce} />
        </>
      ) : (
        <ul className="calendar-list">
          {calendars.map((calendar) => (
            <li key={calendar.id}>
              <a className="calendar-link" href={`#calendrier/${calendar.id}`}>
                {calendar.name}
              </a>
              <span className="kind">{KIND_LABEL[calendar.kind]}</span>
              <a className="button" href={`#calendrier/${calendar.id}/modifier`} aria-label={`Modifier ${calendar.name}`}>
                Modifier
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      {calendars.length > 0 && (
        <div className="actions">
          <a className="button primary" href="#nouveau">
            Nouveau calendrier
          </a>
          {calendars.length > 1 && (
            <button type="button" className={ordering ? "primary" : undefined} aria-pressed={ordering} onClick={() => setOrdering(!ordering)}>
              {ordering ? "Terminé" : "Réordonner"}
            </button>
          )}
        </div>
      )}
      <details className="advanced gestures">
        <summary>Gestes et raccourcis</summary>
        <ul>
          <li>Jour : toucher le nom d'un calendrier ouvre son mois ; « Détails » ouvre la note et la saisie précise.</li>
          <li>Couleurs : toucher à nouveau la couleur choisie la retire. Chiffres : − à 0 efface le jour.</li>
          <li>« Comme la veille » reprend d'un geste la valeur du jour d'avant.</li>
          <li>Glisser à gauche ou à droite sur l'écran Jour change de jour ; au clavier, ← et → aussi, et « + » et « - » ajustent le chiffre sous le focus.</li>
          <li>Après un effacement, un remplacement ou une saisie précise, « Annuler » reste proposé 6 secondes.</li>
        </ul>
      </details>
    </main>
  );
}
