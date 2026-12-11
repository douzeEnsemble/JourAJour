import type { Calendar } from "../lib/calendars";
import { hueVars } from "./hueVars";
import { formatMonth, formatMonthName, monthDays, monthGrid, monthIndex, monthOf, yearMonths, type YearMonth } from "../lib/dates";
import { getEntry, type Entries } from "../lib/entries";
import { entryText } from "../lib/entryText";
import { filledCount, goalReached, numberLook, yearReference } from "../lib/stats";

interface Props {
  calendar: Calendar;
  entries: Entries;
  today: string;
  year: number;
  /** Ouvre un mois dans la vue mois. */
  onOpenMonth: (month: YearMonth) => void;
}

/**
 * Une année d'un calendrier en douze petits mois. Une case par jour : la couleur choisie,
 * ou pour un chiffre une intensité de la teinte du calendrier (classes `level-1` à `level-4`).
 * Chaque mois est un bouton qui ouvre la vue mois ; le détail des jours se lit là-bas.
 */
export function YearOverview({ calendar, entries, today, year, onOpenMonth }: Props) {
  const months = yearMonths(year);
  const reference = yearReference(calendar, entries, year);
  const current = monthIndex(monthOf(today));

  /** Classes et couleur de la case d'un jour. */
  const dayLook = (day: string) => {
    const entry = getEntry(entries, calendar.id, day);
    const hue = entry && entryText(calendar, entry).hue;
    const number = entry && calendar.kind === "number" ? { calendar, value: entry.value as number } : undefined;
    const look = number && numberLook(number.calendar, number.value, reference);
    const reached = number && goalReached(number.calendar, number.value);
    return {
      className: ["mini-day", day > today && "future", day === today && "today", reached && "reached", look && `level-${look.level}`].filter(Boolean).join(" "),
      style: hue ? { background: hue.color } : look && hueVars(look.hue),
    };
  };

  return (
    <ol className="year-grid">
      {months.map((month) => (
        <li key={month.month}>
          <button
            type="button"
            className="mini-month"
            disabled={monthIndex(month) > current}
            aria-label={`${formatMonth(month)} : ${filledCount(calendar.id, entries, monthDays(month))} j saisis`}
            onClick={() => onOpenMonth(month)}
          >
            <span className="mini-title" aria-hidden="true">
              {formatMonthName(month)}
            </span>
            <span className="mini-grid" aria-hidden="true">
              {monthGrid(month).map((day, i) => {
                // Clé par position : la grille est positionnelle, cases vides comprises.
                if (day === null) return <span key={i} />;
                const { className, style } = dayLook(day);
                return <span key={i} className={className} style={style} />;
              })}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
