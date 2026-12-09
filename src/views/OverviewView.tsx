import { useState } from "react";
import { hueVars } from "../components/hueVars";
import { useViewHeading } from "../hooks/useViewHeading";
import type { Calendar, NumberCalendar } from "../lib/calendars";
import { WEEKDAY_INITIALS, dayNumber, formatDayLong, formatMonth, monthGrid, monthIndex, monthOf, shiftMonth } from "../lib/dates";
import { getEntry, type Entries } from "../lib/entries";
import { entryText } from "../lib/entryText";
import { hueOf } from "../lib/hues";
import { numberLook, yearReference } from "../lib/stats";

interface Props {
  calendars: Calendar[];
  entries: Entries;
  today: string;
}

/**
 * Tous les calendriers sur un même mois : dans chaque case, une ligne par calendrier, dans
 * l'ordre de la liste (la couleur choisie, ou le chiffre sur la teinte du calendrier).
 * Une case mène à la saisie de ce jour (`#jour/<jour>`).
 */
export function OverviewView({ calendars, entries, today }: Props) {
  const heading = useViewHeading("Tous les calendriers");
  const current = monthOf(today);
  const [month, setMonth] = useState(current);
  // Une référence par calendrier, sur l'année du mois affiché : les mêmes teintes que dans sa vue mois.
  const references = calendars.map((calendar) => yearReference(calendar, entries, month.year));

  return (
    <main className="page">
      <p className="back">
        <a href="#">‹ Aujourd'hui</a>
      </p>
      <h1 ref={heading} tabIndex={-1}>
        Tous les calendriers
      </h1>
      <div className="month-nav">
        <button type="button" aria-label="Mois précédent" onClick={() => setMonth(shiftMonth(month, -1))}>
          ‹
        </button>
        <h2 aria-live="polite">{formatMonth(month)}</h2>
        <button
          type="button"
          aria-label="Mois suivant"
          disabled={monthIndex(month) === monthIndex(current)}
          onClick={() => setMonth(shiftMonth(month, 1))}
        >
          ›
        </button>
      </div>
      <div className="month-head" aria-hidden="true">
        {WEEKDAY_INITIALS.map((initial, i) => (
          <span key={i}>{initial}</span>
        ))}
      </div>
      <ol className="month-grid overview-grid">
        {monthGrid(month).map((day, i) => {
          // Clé par position : la grille est positionnelle, cases vides comprises.
          if (day === null) return <li key={i} aria-hidden="true" />;
          const texts = calendars.map((calendar) => {
            const entry = getEntry(entries, calendar.id, day);
            return entry && entryText(calendar, entry);
          });
          const spoken = calendars.flatMap((calendar, c) => {
            const text = texts[c];
            return text ? [`${calendar.name} ${text.spoken}`] : [];
          });
          const content = (
            <>
              <span aria-hidden="true">{dayNumber(day)}</span>
              <span className="marks" aria-hidden="true">
                {calendars.map((calendar, c) => {
                  const text = texts[c];
                  if (!text) return <i key={calendar.id} className="mark" />;
                  if (text.hue) return <i key={calendar.id} className="mark filled" style={{ background: text.hue.color }} />;
                  const value = getEntry(entries, calendar.id, day)!.value as number;
                  const look = numberLook(calendar as NumberCalendar, value, references[c]);
                  return (
                    <i key={calendar.id} className={`mark tone-${look.level}`} style={hueVars(look.hue)}>
                      {text.short}
                    </i>
                  );
                })}
              </span>
              <span className="sr-only">{`${formatDayLong(day)} : ${spoken.join(", ") || "rien de saisi"}`}</span>
            </>
          );
          return (
            <li key={i}>
              {day > today ? (
                <span className="cell overview-cell future">
                  <span aria-hidden="true">{dayNumber(day)}</span>
                  <span className="sr-only">{formatDayLong(day)}</span>
                </span>
              ) : (
                <a className="cell overview-cell" href={`#jour/${day}`} aria-current={day === today ? "date" : undefined}>
                  {content}
                </a>
              )}
            </li>
          );
        })}
      </ol>
      <ul className="legend" aria-label="Calendriers, dans l'ordre des lignes">
        {calendars.map((calendar) => (
          <li key={calendar.id}>
            <span className="dot" style={{ background: hueOf(calendar.hue).color }} aria-hidden="true" />
            {calendar.name}
          </li>
        ))}
      </ul>
    </main>
  );
}
