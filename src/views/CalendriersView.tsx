import { useState } from "react";
import { ReorderList } from "../components/ReorderList";
import { useViewHeading } from "../hooks/useViewHeading";
import type { Calendar } from "../lib/calendars";

interface Props {
  calendars: Calendar[];
  /** Déplace un calendrier de `delta` places dans la liste (−1 : vers le haut). */
  onMove: (id: string, delta: number) => void;
}

const KIND_LABEL: Record<Calendar["kind"], string> = { number: "Chiffre", palette: "Couleurs" };

/** Onglet « Calendriers » : tous les calendriers, chacun menant à son mois ou à sa modification, et leur ordre. */
export function CalendriersView({ calendars, onMove }: Props) {
  const heading = useViewHeading("Calendriers");
  const [ordering, setOrdering] = useState(false);
  const [announce, setAnnounce] = useState("");
  return (
    <main className="page">
      <h1 ref={heading} tabIndex={-1}>
        Calendriers
      </h1>
      {calendars.length === 0 ? (
        <p className="lead">Aucun calendrier pour l'instant.</p>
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
    </main>
  );
}
