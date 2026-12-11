import { useState, type CSSProperties } from "react";
import { hueVars } from "../components/hueVars";
import { useViewHeading } from "../hooks/useViewHeading";
import type { Calendar, NumberCalendar } from "../lib/calendars";
import { WEEKDAY_INITIALS, dayNumber, formatDayLong, formatMonth, monthGrid, monthIndex, monthOf, shiftMonth, type YearMonth } from "../lib/dates";
import { getEntry, type Entries } from "../lib/entries";
import { entryText, type EntryText } from "../lib/entryText";
import { goalReached, numberLook, yearReference } from "../lib/stats";

/** Aspect d'une valeur : sa classe (`tone-N` ou `filled`), ses variables de teinte, et l'encre d'une couleur choisie. */
interface ValueLook {
  className: string;
  style: CSSProperties;
  ink?: string;
}

interface Props {
  calendars: Calendar[];
  entries: Entries;
  today: string;
  /** Écrire la valeur dans chaque repère (le chiffre, ou le nom de la couleur), ou ne garder que les couleurs. */
  showValues: boolean;
  onShowValuesChange: (show: boolean) => void;
}

/**
 * Tous les calendriers sur un même mois : dans chaque case, une ligne par calendrier, dans
 * l'ordre de la liste (la couleur choisie, ou le chiffre sur la teinte du calendrier).
 * Toucher une case la sélectionne : le panneau du jour détaille alors chaque calendrier (nom, valeur,
 * objectif atteint) et mène à la saisie de ce jour (`#jour/<jour>`). Pas d'infobulle seule : au doigt, il
 * n'y a pas de survol.
 */
export function OverviewView({ calendars, entries, today, showValues, onShowValuesChange }: Props) {
  const heading = useViewHeading("Tous les calendriers");
  const current = monthOf(today);
  const [month, setMonth] = useState(current);
  const [selected, setSelected] = useState<string | null>(null);
  const changeMonth = (next: YearMonth) => {
    setMonth(next);
    setSelected(null);
  };
  // Une référence par calendrier, sur l'année du mois affiché : les mêmes teintes que dans sa vue mois.
  const references = calendars.map((calendar) => yearReference(calendar, entries, month.year));

  /** Ce que chaque calendrier a pour un jour : texte, objectif atteint, et ce qui s'en dit à voix haute. */
  const describeDay = (day: string) => {
    const texts = calendars.map((calendar) => {
      const entry = getEntry(entries, calendar.id, day);
      return entry && entryText(calendar, entry);
    });
    // Objectif atteint (chiffres seulement) : un ✓ devant le chiffre, et dit à voix haute.
    const reached = calendars.map(
      (calendar, c) => calendar.kind === "number" && texts[c] !== undefined && goalReached(calendar, getEntry(entries, calendar.id, day)!.value as number),
    );
    const spokenOf = texts.map((text, c) => (text ? `${text.spoken}${reached[c] ? ", objectif atteint" : ""}` : ""));
    const spoken = calendars.flatMap((calendar, c) => (texts[c] ? [`${calendar.name} ${spokenOf[c]}`] : []));
    // L'aspect de chaque valeur, le même dans la case et dans le panneau : une couleur choisie,
    // ou le chiffre sur la teinte du calendrier.
    const looks = calendars.map((calendar, c): ValueLook | undefined => {
      const text = texts[c];
      if (!text) return undefined;
      if (text.hue) return { className: "filled", style: { background: text.hue.color }, ink: text.hue.ink };
      const { level, hue } = numberLook(calendar as NumberCalendar, getEntry(entries, calendar.id, day)!.value as number, references[c]);
      return { className: `tone-${level}`, style: hueVars(hue) };
    });
    return { texts, reached, spokenOf, spoken, looks };
  };

  return (
    <main className="page">
      <p className="back">
        <a href="#">‹ Aujourd'hui</a>
      </p>
      <h1 ref={heading} tabIndex={-1}>
        Tous les calendriers
      </h1>
      <div className="month-nav">
        <button type="button" aria-label="Mois précédent" onClick={() => changeMonth(shiftMonth(month, -1))}>
          ‹
        </button>
        <h2 aria-live="polite">{formatMonth(month)}</h2>
        <button
          type="button"
          aria-label="Mois suivant"
          disabled={monthIndex(month) === monthIndex(current)}
          onClick={() => changeMonth(shiftMonth(month, 1))}
        >
          ›
        </button>
      </div>
      <label className="choice">
        <input type="checkbox" checked={showValues} onChange={(event) => onShowValuesChange(event.target.checked)} />
        <span>Afficher les valeurs</span>
      </label>
      <div className="month-head" aria-hidden="true">
        {WEEKDAY_INITIALS.map((initial, i) => (
          <span key={i}>{initial}</span>
        ))}
      </div>
      <ol className="month-grid overview-grid">
        {monthGrid(month).map((day, i) => {
          // Clé par position : la grille est positionnelle, cases vides comprises.
          if (day === null) return <li key={i} aria-hidden="true" />;
          const { texts, reached, spokenOf, spoken, looks } = describeDay(day);
          const content = (
            <>
              <span aria-hidden="true">{dayNumber(day)}</span>
              <span className="marks" aria-hidden="true">
                {calendars.map((calendar, c) => {
                  const text = texts[c];
                  // Infobulle : le nom du calendrier et ce qui est saisi, la ligne n'ayant pas d'autre légende.
                  const title = `${calendar.name} : ${text ? spokenOf[c] : "non saisi"}`;
                  const look = looks[c];
                  if (!text || !look) return <i key={calendar.id} className="mark" title={title} />;
                  // Le ✓ de l'objectif reste même sans les valeurs : ce n'en est pas une.
                  const shown = showValues ? (text.hue ? text.spoken : text.short) : "";
                  const label = [reached[c] ? "✓" : "", shown].filter(Boolean).join(" ");
                  return (
                    <i
                      key={calendar.id}
                      className={`mark ${look.className}`}
                      style={look.ink && shown ? { ...look.style, color: look.ink } : look.style}
                      title={title}
                    >
                      {label}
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
                <button
                  type="button"
                  className={day === selected ? "cell overview-cell selected" : "cell overview-cell"}
                  aria-pressed={day === selected}
                  aria-current={day === today ? "date" : undefined}
                  onClick={() => setSelected(day === selected ? null : day)}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ol>
      <div aria-live="polite">
        {selected && <DayPanel day={selected} calendars={calendars} describe={describeDay(selected)} onClose={() => setSelected(null)} />}
      </div>
    </main>
  );
}

/** Le détail d'un jour : une ligne par calendrier (pastille, nom, valeur), puis la saisie ou la fermeture. */
function DayPanel({
  day,
  calendars,
  describe,
  onClose,
}: {
  day: string;
  calendars: Calendar[];
  describe: { texts: (EntryText | undefined)[]; reached: boolean[]; looks: (ValueLook | undefined)[] };
  onClose: () => void;
}) {
  const { texts, reached, looks } = describe;
  return (
    <section className="day-panel" aria-label={`Détail du ${formatDayLong(day)}`}>
      <h3>{formatDayLong(day)}</h3>
      <ul>
        {calendars.map((calendar, c) => {
          const text = texts[c];
          const look = looks[c];
          return (
            <li key={calendar.id}>
              {`${calendar.name} : `}
              {text && look ? (
                <span className={`value ${look.className}`} style={look.ink ? { ...look.style, color: look.ink } : look.style}>
                  {text.spoken}
                </span>
              ) : (
                "non saisi"
              )}
              {reached[c] && " ✓ objectif atteint"}
            </li>
          );
        })}
      </ul>
      <div className="actions">
        <a className="button primary" href={`#jour/${day}`}>
          Saisir ce jour
        </a>
        <button type="button" className="button" onClick={onClose}>
          Fermer
        </button>
      </div>
    </section>
  );
}
