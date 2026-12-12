import { useState } from "react";
import { DayEditor } from "../components/DayEditor";
import { hueVars } from "../components/hueVars";
import { YearOverview } from "../components/YearOverview";
import { useViewHeading } from "../hooks/useViewHeading";
import { formatAmount } from "../lib/amount";
import type { Calendar, NumberCalendar } from "../lib/calendars";
import {
  WEEKDAY_INITIALS,
  dayNumber,
  formatDayLong,
  formatMonth,
  monthDays,
  monthGrid,
  monthIndex,
  monthOf,
  shiftMonth,
  yearMonths,
  type YearMonth,
} from "../lib/dates";
import { entryText } from "../lib/entryText";
import { clearEntry, getEntry, recentValues, setEntry, type Entries, type Entry } from "../lib/entries";
import { hueOf } from "../lib/hues";
import { scaleBands } from "../lib/palettes";
import { goalReached, numberLook, numberStats, paletteCounts, yearReference } from "../lib/stats";
import type { LevelScale } from "../lib/stats";

interface Props {
  calendar: Calendar;
  entries: Entries;
  today: string;
  onEntriesChange: (entries: Entries) => void;
}

/** Ce qu'une case affiche et ce qu'elle annonce, selon le type du calendrier. */
function describe(calendar: Calendar, entry: Entry | undefined, reference: LevelScale) {
  if (!entry) return { short: "", spoken: "non saisi", className: "cell", style: undefined, reached: false };
  const { short, spoken, hue } = entryText(calendar, entry);
  if (hue) return { short, spoken, className: "cell filled", style: { background: hue.color, color: hue.ink }, reached: false };
  // Un chiffre : la teinte de son échelle, ou celle du calendrier plus soutenue vers la référence.
  const look = numberLook(calendar as NumberCalendar, entry.value as number, reference);
  // Objectif atteint : un repère dans la case plutôt qu'une autre couleur, qui irait contre celles choisies.
  const reached = goalReached(calendar as NumberCalendar, entry.value as number);
  return {
    short,
    spoken: reached ? `${spoken}, objectif atteint` : spoken,
    className: `cell filled tone-${look.level}`,
    style: hueVars(look.hue),
    reached,
  };
}

/**
 * Un calendrier, mois par mois (une case par jour) ou année par année (douze petits mois),
 * avec le bilan de la période affichée.
 */
export function MonthView({ calendar, entries, today, onEntriesChange }: Props) {
  const heading = useViewHeading(calendar.name);
  const current = monthOf(today);
  const [month, setMonth] = useState(current);
  const [yearly, setYearly] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const days = yearly ? yearMonths(month.year).flatMap(monthDays) : monthDays(month);
  const isLast = yearly ? month.year === current.year : monthIndex(month) === monthIndex(current);
  const span = yearly ? 12 : 1;
  // Avancer d'un an ne dépasse jamais le mois courant.
  const step = (delta: number) => {
    const next = shiftMonth(month, delta);
    // Stryker disable next-line EqualityOperator: à égalité, next et current sont le même mois
    setMonth(monthIndex(next) > monthIndex(current) ? current : next);
  };

  return (
    <main className="page">
      <p className="back">
        <a href="#">‹ Aujourd'hui</a>
        <a className="button" href={`#calendrier/${calendar.id}/modifier`}>
          Modifier
        </a>
      </p>
      <h1 ref={heading} tabIndex={-1}>
        {calendar.name}
      </h1>
      <div className="segmented" role="group" aria-label="Affichage">
        <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>
          Mois
        </button>
        <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>
          Année
        </button>
      </div>
      <div className="month-nav">
        <button type="button" aria-label={yearly ? "Année précédente" : "Mois précédent"} onClick={() => step(-span)}>
          ‹
        </button>
        <h2 aria-live="polite">{yearly ? month.year : formatMonth(month)}</h2>
        <button type="button" aria-label={yearly ? "Année suivante" : "Mois suivant"} disabled={isLast} onClick={() => step(span)}>
          ›
        </button>
      </div>
      {yearly ? (
        <YearOverview
          calendar={calendar}
          entries={entries}
          today={today}
          year={month.year}
          onOpenMonth={(picked) => {
            setMonth(picked);
            setYearly(false);
          }}
        />
      ) : (
        <MonthGrid calendar={calendar} entries={entries} today={today} month={month} onPick={setEditing} />
      )}
      {yearly && (
        <ul className="legend year-key" aria-label="Repères des petites cases">
          {calendar.kind === "number" && calendar.goal !== null && (
            <li>
              <span className="mini-day reached key-mini" aria-hidden="true" />
              objectif atteint
            </li>
          )}
          <li>
            <span className="mini-day key-mini" aria-hidden="true" />
            non saisi
          </li>
          <li>
            <span className="mini-day today key-mini" aria-hidden="true" />
            aujourd'hui
          </li>
          <li>
            <span className="mini-day future key-mini" aria-hidden="true" />à venir
          </li>
        </ul>
      )}
      {calendar.kind === "number" ? (
        <>
          <NumberSummary calendar={calendar} entries={entries} days={days} />
          {calendar.scale && (
            <ul className="legend scale-key" aria-label="Couleurs selon la valeur">
              {scaleBands(calendar.scale, calendar.unit).map(({ hue, label }) => (
                <li key={label}>
                  <span className="swatch" style={{ background: hueOf(hue).color }} aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <ul className="legend" aria-label="Jours par couleur">
          {paletteCounts(calendar, entries, days).map((count, i) => (
            <li key={calendar.options[i].id}>
              <span className="swatch" style={{ background: hueOf(calendar.options[i].hue).color }} aria-hidden="true" />
              {`${calendar.options[i].label} : ${count} j`}
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <DayEditor
          calendar={calendar}
          day={editing}
          entry={getEntry(entries, calendar.id, editing)}
          suggestions={recentValues(entries, calendar.id, 5)}
          onSave={(entry) => {
            onEntriesChange(entry ? setEntry(entries, calendar.id, editing, entry) : clearEntry(entries, calendar.id, editing));
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </main>
  );
}

function MonthGrid({
  calendar,
  entries,
  today,
  month,
  onPick,
}: {
  calendar: Calendar;
  entries: Entries;
  today: string;
  month: YearMonth;
  onPick: (day: string) => void;
}) {
  const reference = yearReference(calendar, entries, month.year);
  return (
    <>
      <div className="month-head" aria-hidden="true">
        {WEEKDAY_INITIALS.map((initial, i) => (
          <span key={i}>{initial}</span>
        ))}
      </div>
      <ol className="month-grid">
        {monthGrid(month).map((day, i) => {
          // Clé par position : la grille est positionnelle, cases vides comprises.
          if (day === null) return <li key={i} aria-hidden="true" />;
          const entry = getEntry(entries, calendar.id, day);
          const { short, spoken, className, style, reached } = describe(calendar, entry, reference);
          return (
            <li key={i}>
              <button
                type="button"
                className={className}
                style={style}
                disabled={day > today}
                title="Saisir ce jour"
                aria-current={day === today ? "date" : undefined}
                onClick={() => onPick(day)}
              >
                <span aria-hidden="true">{dayNumber(day)}</span>
                {reached && (
                  <i className="goal-mark" aria-hidden="true">
                    ✓
                  </i>
                )}
                <b aria-hidden="true">{short}</b>
                <span className="sr-only">{`${formatDayLong(day)} : ${spoken}`}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </>
  );
}

function NumberSummary({
  calendar,
  entries,
  days,
}: {
  calendar: Extract<Calendar, { kind: "number" }>;
  entries: Entries;
  days: string[];
}) {
  const { count, total, average, goalDays } = numberStats(calendar, entries, days);
  return (
    <dl className="stats">
      <div>
        <dt>Total</dt>
        <dd>{formatAmount(total, calendar.decimals)}</dd>
      </div>
      <div>
        <dt>Moyenne</dt>
        <dd>{average === null ? "—" : formatAmount(average, calendar.decimals)}</dd>
      </div>
      <div>
        <dt>Jours saisis</dt>
        <dd>{count}</dd>
      </div>
      {goalDays !== null && (
        <div>
          <dt>Objectif atteint</dt>
          <dd>{`${goalDays} j sur ${count}`}</dd>
        </div>
      )}
    </dl>
  );
}
