import { useState } from "react";
import { CalendarCard } from "../components/CalendarCard";
import { DayEditor } from "../components/DayEditor";
import { useViewHeading } from "../hooks/useViewHeading";
import type { Calendar } from "../lib/calendars";
import { WEEKDAY_INITIALS, addDays, dayNumber, formatDayLong, formatDayTitle, weekOf } from "../lib/dates";
import { clearEntry, getEntry, setEntry, type Entries, type Entry } from "../lib/entries";

interface Props {
  calendars: Calendar[];
  entries: Entries;
  today: string;
  onEntriesChange: (entries: Entries) => void;
}

/** Écran d'ouverture : tous les calendriers, saisie du jour choisi dans la semaine. */
export function TodayView({ calendars, entries, today, onEntriesChange }: Props) {
  const heading = useViewHeading("Aujourd'hui");
  const [day, setDay] = useState(today);
  const [editing, setEditing] = useState<Calendar | null>(null);
  const week = weekOf(day);

  const save = (calendar: Calendar, entry: Entry | null) =>
    onEntriesChange(entry ? setEntry(entries, calendar.id, day, entry) : clearEntry(entries, calendar.id, day));

  return (
    <main className="page">
      <h1 ref={heading} tabIndex={-1}>
        {day === today ? "Aujourd'hui" : formatDayTitle(day)}
      </h1>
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
          <ul className="cards">
            {calendars.map((calendar) => (
              <li key={calendar.id} className="card">
                <CalendarCard
                  calendar={calendar}
                  entry={getEntry(entries, calendar.id, day)}
                  onSave={(entry) => save(calendar, entry)}
                  onEdit={() => setEditing(calendar)}
                />
              </li>
            ))}
          </ul>
          <a className="button primary" href="#nouveau">
            Nouveau calendrier
          </a>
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
