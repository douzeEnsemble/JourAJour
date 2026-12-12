import { useEffect, useRef, useState, type CSSProperties } from "react";
import { hueVars } from "../components/hueVars";
import { useViewHeading } from "../hooks/useViewHeading";
import { EmptyCalendars } from "../components/EmptyCalendars";
import type { Calendar, CalendarDraft, NumberCalendar } from "../lib/calendars";
import { WEEKDAY_INITIALS, dayNumber, formatDayLong, formatMonth, monthGrid, monthIndex, monthOf, shiftMonth, type YearMonth } from "../lib/dates";
import { getEntry, type Entries } from "../lib/entries";
import { entryText, type EntryText } from "../lib/entryText";
import { hueOf } from "../lib/hues";
import { entryReachesGoal, legendHues, numberLook, yearReference } from "../lib/stats";

/** La valeur d'un calendrier un jour donné : son texte, son objectif, et son aspect (classe `tone-N` ou `filled`, variables de teinte, encre d'une couleur choisie). */
interface DayValue {
  text: EntryText;
  reached: boolean;
  /** Ce que lisent à voix haute les infobulles et les lecteurs d'écran. */
  said: string;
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
  /** Crée un calendrier depuis un modèle (état vide). */
  onCreate: (draft: CalendarDraft) => void;
}

/**
 * Tous les calendriers sur un même mois : dans chaque case, une ligne par calendrier, dans
 * l'ordre de la liste (la couleur choisie, ou le chiffre sur la teinte du calendrier).
 * Toucher une case la sélectionne : le panneau du jour détaille alors chaque calendrier (nom, valeur,
 * objectif atteint) et mène à la saisie de ce jour (`#jour/<jour>`). Pas d'infobulle seule : au doigt, il
 * n'y a pas de survol.
 */
export function OverviewView({ calendars, entries, today, showValues, onShowValuesChange, onCreate }: Props) {
  const heading = useViewHeading("Ensemble");
  const current = monthOf(today);
  const [month, setMonth] = useState(current);
  const [selected, setSelected] = useState<string | null>(null);
  const changeMonth = (next: YearMonth) => {
    setMonth(next);
    setSelected(null);
  };
  // Une référence par calendrier, sur l'année du mois affiché : les mêmes teintes que dans sa vue mois.
  const references = calendars.map((calendar) => yearReference(calendar, entries, month.year));

  /** Ce que chaque calendrier a pour un jour (`undefined` sans saisie), et ce qui s'en dit à voix haute. */
  const describeDay = (day: string) => {
    const values = calendars.map((calendar, c): DayValue | undefined => {
      const entry = getEntry(entries, calendar.id, day);
      if (!entry) return undefined;
      const text = entryText(calendar, entry);
      // Objectif atteint (chiffres seulement) : un ✓ devant le chiffre, et dit à voix haute.
      const reached = entryReachesGoal(calendar, entry);
      const said = `${text.spoken}${reached ? ", objectif atteint" : ""}`;
      // L'aspect de la valeur, le même dans la case et dans le panneau : une couleur choisie,
      // ou le chiffre sur la teinte du calendrier.
      if (text.hue) return { text, reached, said, className: "filled", style: { background: text.hue.color }, ink: text.hue.ink };
      const { level, hue } = numberLook(calendar as NumberCalendar, entry.value as number, references[c]);
      return { text, reached, said, className: `tone-${level}`, style: hueVars(hue) };
    });
    const spoken = calendars.flatMap((calendar, c) => {
      const value = values[c];
      return value ? [`${calendar.name} ${value.said}`] : [];
    });
    return { values, spoken };
  };

  return (
    <main className="page">
      <h1 ref={heading} tabIndex={-1}>
        Ensemble
      </h1>
      {calendars.length === 0 ? (
        <EmptyCalendars onCreate={onCreate} />
      ) : (
        <>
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
            <p className="hint" id="overview-key-hint">
              Dans chaque case, de haut en bas :
            </p>
            <ol className="overview-key" aria-labelledby="overview-key-hint">
              {calendars.map((calendar) => (
                <li key={calendar.id}>
                  <span className="key-swatch" aria-hidden="true">
                    {legendHues(calendar).map((hue, i) => (
                      <i key={i} style={{ background: hueOf(hue).color }} />
                    ))}
                  </span>
                  {calendar.name}
                  {legendDetail(calendar)}
                </li>
              ))}
            </ol>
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
            const { values, spoken } = describeDay(day);
            const content = (
              <>
                <span aria-hidden="true">{dayNumber(day)}</span>
                <span className="marks" aria-hidden="true">
                  {calendars.map((calendar, c) => {
                    const value = values[c];
                    // Infobulle : le nom du calendrier et ce qui est saisi, la ligne n'ayant pas d'autre légende.
                    const title = `${calendar.name} : ${value ? value.said : "non saisi"}`;
                    if (!value) return <i key={calendar.id} className="mark unset" title={title} />;
                    // Le ✓ de l'objectif reste même sans les valeurs : ce n'en est pas une.
                    const shown = showValues ? (value.text.hue ? value.text.spoken : value.text.short) : "";
                    const label = [value.reached ? "✓" : "", shown].filter(Boolean).join(" ");
                    return (
                      <i
                        key={calendar.id}
                        className={`mark ${value.className}`}
                        style={value.ink && shown ? { ...value.style, color: value.ink } : value.style}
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
                  title="Voir le détail du jour"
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
          {selected && <DayPanel day={selected} calendars={calendars} values={describeDay(selected).values} onClose={() => setSelected(null)} />}
        </div>
        </>
      )}
    </main>
  );
}

/** Ce que dit une teinte de la clé : les noms de la légende d'un calendrier en couleurs, l'unité d'un chiffre. */
function legendDetail(calendar: Calendar) {
  if (calendar.kind === "palette") return ` : ${calendar.options.map((option) => option.label).join(", ")}`;
  const unit = calendar.unit === "" ? "" : ` (${calendar.unit})`;
  if (calendar.scale) return unit;
  // Sans échelle de couleurs, une seule teinte dont l'intensité se lit selon l'objectif.
  if (calendar.goal !== null && calendar.atMost) return `${unit} : plus foncé = limite dépassée`;
  return `${unit} : ${calendar.goal === null ? "plus foncé = plus haut" : "plus foncé = plus près de l'objectif"}`;
}

/** Le détail d'un jour : une ligne par calendrier (pastille, nom, valeur), puis la saisie ou la fermeture. */
function DayPanel({
  day,
  calendars,
  values,
  onClose,
}: {
  day: string;
  calendars: Calendar[];
  values: (DayValue | undefined)[];
  onClose: () => void;
}) {
  // Le panneau s'ouvre sous la grille : l'amener à l'écran (au-dessus de la barre d'onglets, voir `scroll-margin`).
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    panel.current!.scrollIntoView({ block: "nearest" });
  }, [day]);
  return (
    <section ref={panel} className="day-panel" aria-label={`Détail du ${formatDayLong(day)}`}>
      <h3>{formatDayLong(day)}</h3>
      <ul>
        {calendars.map((calendar, c) => {
          const value = values[c];
          return (
            <li key={calendar.id}>
              {`${calendar.name} : `}
              {value ? (
                <span className={`value ${value.className}`} style={value.ink ? { ...value.style, color: value.ink } : value.style}>
                  {value.text.spoken}
                </span>
              ) : (
                "non saisi"
              )}
              {value?.reached && " ✓ objectif atteint"}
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
