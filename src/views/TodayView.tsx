import { useState } from "react";
import { CalendarCard } from "../components/CalendarCard";
import { hueVars } from "../components/hueVars";
import { DayEditor } from "../components/DayEditor";
import { navigate } from "../hooks/useHashRoute";
import { useViewHeading } from "../hooks/useViewHeading";
import { wideCards } from "../lib/bento";
import type { Calendar } from "../lib/calendars";
import { WEEKDAY_INITIALS, addDays, dayNumber, formatDayLong, formatDayTitle, monthOf, weekOf } from "../lib/dates";
import { clearEntry, getEntry, setEntry, type Entries, type Entry } from "../lib/entries";
import { valueLook, yearReference } from "../lib/stats";

interface Props {
  calendars: Calendar[];
  entries: Entries;
  today: string;
  /** Jour affiché à l'ouverture (`#jour/<jour>`), aujourd'hui par défaut. */
  initialDay?: string;
  onEntriesChange: (entries: Entries) => void;
  /** Déplace un calendrier de `delta` places dans la liste (−1 : vers le haut). */
  onMove: (id: string, delta: number) => void;
}

/** Écran d'ouverture : tous les calendriers, saisie du jour choisi dans la semaine. */
export function TodayView({ calendars, entries, today, initialDay = today, onEntriesChange, onMove }: Props) {
  const heading = useViewHeading("Aujourd'hui");
  const [day, setDay] = useState(initialDay);
  const [editing, setEditing] = useState<Calendar | null>(null);
  const [ordering, setOrdering] = useState(false);
  const [announce, setAnnounce] = useState("");
  const week = weekOf(day);
  const wide = wideCards(calendars.map((calendar) => calendar.kind));

  // Les boutons restent focalisables aux extrémités (aria-disabled) : un bouton
  // désactivé perdrait le focus juste après le déplacement.
  const move = (calendar: Calendar, index: number, delta: number) => {
    const to = index + delta;
    if (to < 0 || to >= calendars.length) return;
    onMove(calendar.id, delta);
    setAnnounce(`${calendar.name} : position ${to + 1} sur ${calendars.length}`);
  };

  const save = (calendar: Calendar, entry: Entry | null) =>
    onEntriesChange(entry ? setEntry(entries, calendar.id, day, entry) : clearEntry(entries, calendar.id, day));

  return (
    <main className="page">
      <div className="day-head">
        <h1 ref={heading} tabIndex={-1}>
          {day === today ? "Aujourd'hui" : formatDayTitle(day)}
        </h1>
        {day !== today && (
          <button
            type="button"
            className="primary"
            onClick={() => {
              setDay(today);
              // Ouvert par #jour/<jour> : l'adresse revient aussi à aujourd'hui.
              navigate("");
              // Le bouton disparaît : le focus va au titre, qui annonce le jour.
              heading.current!.focus();
            }}
          >
            Aujourd'hui
          </button>
        )}
      </div>
      <nav className="week" aria-label="Choisir le jour">
        <button type="button" className="week-nav" aria-label="Semaine précédente" onClick={() => setDay(addDays(day, -7))}>
          ‹
        </button>
        <ol>
          {week.map((d, i) => (
            <li key={d}>
              <button type="button" aria-pressed={d === day} disabled={d > today} onClick={() => setDay(d)}>
                <span className="sr-only">{formatDayLong(d)}</span>
                <span aria-hidden="true">{WEEKDAY_INITIALS[i]}</span>
                <b aria-hidden="true">{dayNumber(d)}</b>
              </button>
            </li>
          ))}
        </ol>
        <button
          type="button"
          className="week-nav"
          aria-label="Semaine suivante"
          disabled={week[6] >= today}
          // Les jours ISO se trient comme du texte : le plus tôt des deux, jamais après aujourd'hui.
          onClick={() => setDay([addDays(day, 7), today].sort()[0])}
        >
          ›
        </button>
      </nav>
      {calendars.length === 0 ? (
        <div className="empty">
          <p>Aucun calendrier pour l'instant.</p>
          <a className="button primary" href="#nouveau">
            Créer un calendrier
          </a>
        </div>
      ) : (
        <>
          {ordering ? (
            <ol className="order-list" aria-label="Ordre des calendriers">
              {calendars.map((calendar, i) => (
                <li key={calendar.id}>
                  <span className="order-name">{calendar.name}</span>
                  <button
                    type="button"
                    aria-label={`Monter ${calendar.name}`}
                    aria-disabled={i === 0}
                    onClick={() => move(calendar, i, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label={`Descendre ${calendar.name}`}
                    aria-disabled={i === calendars.length - 1}
                    onClick={() => move(calendar, i, 1)}
                  >
                    ↓
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <ul className="cards">
              {calendars.map((calendar, i) => {
                const entry = getEntry(entries, calendar.id, day);
                const reference = yearReference(calendar, entries, monthOf(day).year);
                const look = valueLook(calendar, entry, reference);
                return (
                  // La carte prend la couleur de la valeur du jour, au fond plus soutenu quand elle monte (`tint-0` à `tint-4`) ;
                  // neutre et légère tant que rien n'est saisi.
                  <li key={calendar.id} className={`card tint-${look.level}${wide[i] ? " wide" : ""}`} style={hueVars(look.hue)}>
                    <CalendarCard
                      calendar={calendar}
                      entry={entry}
                      reference={reference}
                      onSave={(next) => save(calendar, next)}
                      onEdit={() => setEditing(calendar)}
                    />
                  </li>
                );
              })}
            </ul>
          )}
          <p className="sr-only" aria-live="polite">
            {announce}
          </p>
          <div className="actions">
            <a className="button primary" href="#nouveau">
              Nouveau calendrier
            </a>
            <a className="button" href="#ensemble">
              Tous les calendriers
            </a>
            {calendars.length > 1 && (
              <button type="button" aria-pressed={ordering} onClick={() => setOrdering(!ordering)}>
                Réordonner
              </button>
            )}
          </div>
        </>
      )}
      {editing && (
        <DayEditor
          calendar={editing}
          day={day}
          entry={getEntry(entries, editing.id, day)}
          onSave={(entry) => {
            save(editing, entry);
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </main>
  );
}
