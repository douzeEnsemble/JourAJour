import { useState } from "react";
import { DayEditor } from "../components/DayEditor";
import { useViewHeading } from "../hooks/useViewHeading";
import { formatAmount } from "../lib/amount";
import type { Calendar } from "../lib/calendars";
import { WEEKDAY_INITIALS, dayNumber, formatDayLong, formatMonth, monthDays, monthGrid, monthOf, shiftMonth } from "../lib/dates";
import { clearEntry, getEntry, setEntry, type Entries, type Entry } from "../lib/entries";
import { hueOf } from "../lib/hues";
import { numberStats, paletteCounts } from "../lib/stats";

interface Props {
  calendar: Calendar;
  entries: Entries;
  today: string;
  onEntriesChange: (entries: Entries) => void;
}

/** Ce qu'une case affiche et ce qu'elle annonce, selon le type du calendrier. */
function describe(calendar: Calendar, entry: Entry | undefined) {
  if (!entry) return { short: "", spoken: "non saisi", style: undefined };
  if (calendar.kind === "number") {
    const amount = formatAmount(entry.value as number, calendar.decimals);
    return { short: amount, spoken: calendar.unit === "" ? amount : `${amount} ${calendar.unit}`, style: undefined };
  }
  const option = calendar.options.find((o) => o.id === entry.value)!;
  const hue = hueOf(option.hue);
  return { short: "", spoken: option.label, style: { background: hue.color, color: hue.ink } };
}

/** Un calendrier, mois par mois : une case par jour, et le bilan du mois. */
export function MonthView({ calendar, entries, today, onEntriesChange }: Props) {
  const heading = useViewHeading(calendar.name);
  const current = monthOf(today);
  const [month, setMonth] = useState(current);
  const [editing, setEditing] = useState<string | null>(null);
  const grid = monthGrid(month);
  const days = monthDays(month);
  const isCurrent = month.year === current.year && month.month === current.month;

  return (
    <main className="page">
      <p className="back">
        <a href="#">‹ Aujourd'hui</a>
        <a className="button" href={`#calendrier/${calendar.id}/modifier`}>
          Modifier
        </a>
      </p>
      <h1 ref={heading} tabIndex={-1}>
        <span className="dot" style={{ background: hueOf(calendar.hue).color }} aria-hidden="true" />
        {calendar.name}
      </h1>
      <div className="month-nav">
        <button type="button" aria-label="Mois précédent" onClick={() => setMonth(shiftMonth(month, -1))}>
          ‹
        </button>
        <h2 aria-live="polite">{formatMonth(month)}</h2>
        <button type="button" aria-label="Mois suivant" disabled={isCurrent} onClick={() => setMonth(shiftMonth(month, 1))}>
          ›
        </button>
      </div>
      <div className="month-head" aria-hidden="true">
        {WEEKDAY_INITIALS.map((initial, i) => (
          <span key={i}>{initial}</span>
        ))}
      </div>
      <ol className="month-grid">
        {grid.map((day, i) => {
          // Clé par position : la grille est positionnelle, cases vides comprises.
          if (day === null) return <li key={i} aria-hidden="true" />;
          const entry = getEntry(entries, calendar.id, day);
          const { short, spoken, style } = describe(calendar, entry);
          return (
            <li key={i}>
              <button
                type="button"
                className={entry ? "cell filled" : "cell"}
                style={style}
                disabled={day > today}
                aria-current={day === today ? "date" : undefined}
                onClick={() => setEditing(day)}
              >
                <span aria-hidden="true">{dayNumber(day)}</span>
                <b aria-hidden="true">{short}</b>
                <span className="sr-only">{`${formatDayLong(day)} : ${spoken}`}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {calendar.kind === "number" ? (
        <NumberSummary calendar={calendar} entries={entries} days={days} />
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
      {goalDays !== null && (
        <div>
          <dt>Objectif atteint</dt>
          <dd>{`${goalDays} j sur ${count}`}</dd>
        </div>
      )}
    </dl>
  );
}
