import { useEffect, useRef, useState, type TouchEvent } from "react";
import { CalendarRow } from "../components/CalendarRow";
import { DayEditor } from "../components/DayEditor";
import { EmptyCalendars } from "../components/EmptyCalendars";
import { navigate } from "../hooks/useHashRoute";
import { useViewHeading } from "../hooks/useViewHeading";
import type { Calendar, CalendarDraft } from "../lib/calendars";
import { WEEKDAY_INITIALS, addDays, dayNumber, formatDayLong, formatDayTitle, isValidIsoDay, monthOf, weekOf } from "../lib/dates";
import { clearEntry, getEntry, recentValues, setEntry, type Entries, type Entry } from "../lib/entries";
import { entryText } from "../lib/entryText";
import { yearReference } from "../lib/stats";

interface Props {
  calendars: Calendar[];
  entries: Entries;
  today: string;
  /** Jour affiché à l'ouverture (`#jour/<jour>`), aujourd'hui par défaut. */
  initialDay?: string;
  /** L'indice « Glissez » a déjà servi : on ne le montre plus. */
  swiped: boolean;
  onSwiped: () => void;
  onEntriesChange: (entries: Entries) => void;
  /** Crée un calendrier depuis un modèle du premier lancement. */
  onCreate: (draft: CalendarDraft) => void;
}

const SUGGESTIONS = 5;
/** Combien de temps « Annuler » reste proposé après un effacement. */
const UNDO_DELAY = 10000;
/** Flèches du clavier : jour précédent ou suivant. */
const ARROW_DAYS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

/** Glissement horizontal d'au moins cette distance (px), au moins trois fois plus large que haut : jour précédent ou suivant. */
const SWIPE_MIN = 90;

/** Ce qu'un « Annuler » rétablit : la saisie d'un calendrier un jour donné (rien, s'il n'y en avait pas), avec le texte annoncé. */
interface Undo {
  calendar: Calendar;
  day: string;
  previous: Entry | undefined;
  text: string;
}

/** Écran d'ouverture : tous les calendriers, saisie du jour choisi dans la semaine. */
export function TodayView({ calendars, entries, today, initialDay = today, swiped, onSwiped, onEntriesChange, onCreate }: Props) {
  const heading = useViewHeading("Aujourd'hui");
  const [day, setDay] = useState(initialDay);
  const [editing, setEditing] = useState<Calendar | null>(null);
  const [announce, setAnnounce] = useState("");
  const [undo, setUndo] = useState<Undo | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const week = weekOf(day);

  // « Annuler » ne reste proposé que quelques secondes (sans proposition, remettre à rien ne change rien).
  useEffect(() => {
    const timer = setTimeout(() => setUndo(null), UNDO_DELAY);
    return () => clearTimeout(timer);
  }, [undo]);

  // Jour précédent ou suivant, sans dépasser aujourd'hui (les jours ISO se trient comme du texte : le plus tôt des deux).
  const go = (delta: number) => {
    const next = [addDays(day, delta), today].sort()[0];
    if (next === day) {
      // Seul aujourd'hui arrête : jamais de jour futur.
      setAnnounce("Aujourd'hui : pas de jour suivant");
      return;
    }
    setDay(next);
    setAnnounce(formatDayLong(next));
  };

  // ← et → changent de jour, sauf dans un champ, dans la saisie détaillée, ou avec Alt/Ctrl/Cmd (Alt + ← revient en arrière).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const delta = ARROW_DAYS[event.key];
      if (!delta || editing || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select")) return;
      go(delta);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const onTouchEnd = (event: TouchEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || editing) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    // Glisser vers la gauche avance d'un jour, vers la droite recule.
    if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dy) < Math.abs(dx) / 3) {
      go(-Math.sign(dx));
      if (!swiped) onSwiped();
    }
  };

  /** `undoable` : un geste d'un seul coup (saisie détaillée, « Comme la veille »), qui n'a pas d'inverse sous la main. */
  const save = (calendar: Calendar, entry: Entry | null, undoable = false) => {
    const previous = getEntry(entries, calendar.id, day);
    const changed = entry === null || previous?.value !== entry.value || previous.note !== entry.note;
    // − et + s'annulent l'un l'autre ; changer ou retirer une couleur, ou un geste d'un coup, se proposent à l'annulation.
    if (changed && (undoable || (previous !== undefined && (entry === null || calendar.kind === "palette")))) {
      const text = `${calendar.name} : ${entry === null ? "effacé" : previous ? "remplacé" : "enregistré"}`;
      setUndo({ calendar, day, previous, text });
      setAnnounce(text);
    } else {
      // − et +, première couleur : pas d'« Annuler », mais le lecteur d'écran entend la valeur (effacer passe toujours par la proposition).
      setAnnounce(`${calendar.name} : ${entryText(calendar, entry!).spoken}`);
    }
    onEntriesChange(entry ? setEntry(entries, calendar.id, day, entry) : clearEntry(entries, calendar.id, day));
  };

  return (
    <main
      className="page day-page"
      onTouchStart={(event) => (swipeStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY })}
      onTouchEnd={onTouchEnd}
    >
      <div className="day-head">
        <h1 ref={heading} tabIndex={-1}>
          {day === today ? "Aujourd'hui" : formatDayTitle(day)}
        </h1>
        <div className="week-arrows" role="group" aria-label="Changer de semaine">
          <button type="button" className="week-nav" aria-label="Semaine précédente" onClick={() => setDay(addDays(day, -7))}>
            ‹
          </button>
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
        </div>
        <p className="day-date">
          {day === today ? (
            formatDayLong(day)
          ) : (
            <button
              type="button"
              className="link"
              onClick={() => {
                setDay(today);
                // Ouvert par #jour/<jour> : l'adresse revient aussi à aujourd'hui.
                navigate("");
                // Le bouton disparaît : le focus va au titre, qui annonce le jour.
                heading.current!.focus();
              }}
            >
              Revenir à aujourd'hui
            </button>
          )}
          <input
            type="date"
            className="day-pick"
            aria-label="Choisir un jour"
            max={today}
            value={day}
            onChange={(event) => {
              // Un champ vidé n'est pas un jour : on garde celui qu'on regarde.
              if (!isValidIsoDay(event.target.value)) return;
              const next = [event.target.value, today].sort()[0];
              setDay(next);
              setAnnounce(formatDayLong(next));
            }}
          />
        </p>
      </div>
      <nav className="week" aria-label="Choisir le jour">
        <ol>
          {week.map((d, i) => (
            <li key={d}>
              <button type="button" aria-pressed={d === day} aria-current={d === today ? "date" : undefined} disabled={d > today} onClick={() => setDay(d)}>
                <span className="sr-only">{formatDayLong(d)}</span>
                <span aria-hidden="true">{WEEKDAY_INITIALS[i]}</span>
                <b aria-hidden="true">{dayNumber(d)}</b>
              </button>
            </li>
          ))}
        </ol>
      </nav>
      {calendars.length === 0 ? (
        <EmptyCalendars onCreate={onCreate} />
      ) : (
        <>
          <ul className="rows">
            {calendars.map((calendar) => {
              const reference = yearReference(calendar, entries, monthOf(day).year);
              return (
                <li key={`${calendar.id}-${day}`} className="row">
                  <CalendarRow
                    calendar={calendar}
                    entry={getEntry(entries, calendar.id, day)}
                    previous={getEntry(entries, calendar.id, addDays(day, -1))}
                    reference={reference}
                    onSave={(next, undoable) => save(calendar, next, undoable)}
                    onEdit={() => setEditing(calendar)}
                  />
                </li>
              );
            })}
          </ul>
          {!swiped && <p className="hint swipe-hint">Glissez à gauche ou à droite pour changer de jour.</p>}
          <p className="sr-only" aria-live="polite">
            {announce}
          </p>
        </>
      )}
      {undo && (
        <div className="toast">
          <span>{undo.day === day ? undo.text : `${undo.text} (${formatDayLong(undo.day)})`}</span>
          <button
            type="button"
            onClick={() => {
              onEntriesChange(
                undo.previous
                  ? setEntry(entries, undo.calendar.id, undo.day, undo.previous)
                  : clearEntry(entries, undo.calendar.id, undo.day),
              );
              setAnnounce(`${undo.calendar.name} : rétabli`);
              setUndo(null);
            }}
          >
            Annuler
          </button>
        </div>
      )}
      {editing && (
        <DayEditor
          calendar={editing}
          day={day}
          entry={getEntry(entries, editing.id, day)}
          suggestions={recentValues(entries, editing.id, SUGGESTIONS)}
          onSave={(entry) => {
            save(editing, entry, true);
            setAnnounce(`${editing.name} : ${entry ? "enregistré" : "effacé"}`);
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </main>
  );
}
