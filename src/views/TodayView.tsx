import { useEffect, useState } from "react";
import { CalendarRow } from "../components/CalendarRow";
import { DayEditor } from "../components/DayEditor";
import { navigate } from "../hooks/useHashRoute";
import { useViewHeading } from "../hooks/useViewHeading";
import type { Calendar, CalendarDraft } from "../lib/calendars";
import { WEEKDAY_INITIALS, addDays, dayNumber, formatDayLong, formatDayTitle, monthOf, weekOf } from "../lib/dates";
import { clearEntry, getEntry, recentValues, setEntry, type Entries, type Entry } from "../lib/entries";
import { yearReference } from "../lib/stats";
import { TEMPLATES } from "../lib/templates";

interface Props {
  calendars: Calendar[];
  entries: Entries;
  today: string;
  /** Jour affiché à l'ouverture (`#jour/<jour>`), aujourd'hui par défaut. */
  initialDay?: string;
  onEntriesChange: (entries: Entries) => void;
  /** Crée un calendrier depuis un modèle du premier lancement. */
  onCreate: (draft: CalendarDraft) => void;
}

const SUGGESTIONS = 5;
/** Combien de temps « Annuler » reste proposé après un effacement. */
const UNDO_DELAY = 6000;
/** Flèches du clavier : jour précédent ou suivant. */
const ARROW_DAYS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

/** Ce qu'un « Annuler » rétablit : la saisie d'un calendrier un jour donné, avec le texte annoncé. */
interface Undo {
  calendar: Calendar;
  day: string;
  previous: Entry;
  text: string;
}

/** Écran d'ouverture : tous les calendriers, saisie du jour choisi dans la semaine. */
export function TodayView({ calendars, entries, today, initialDay = today, onEntriesChange, onCreate }: Props) {
  const heading = useViewHeading("Aujourd'hui");
  const [day, setDay] = useState(initialDay);
  const [editing, setEditing] = useState<Calendar | null>(null);
  const [announce, setAnnounce] = useState("");
  const [undo, setUndo] = useState<Undo | null>(null);
  const week = weekOf(day);

  // « Annuler » ne reste proposé que quelques secondes (sans proposition, remettre à rien ne change rien).
  useEffect(() => {
    const timer = setTimeout(() => setUndo(null), UNDO_DELAY);
    return () => clearTimeout(timer);
  }, [undo]);

  // ← et → changent de jour (sans dépasser aujourd'hui), sauf dans un champ, dans la saisie détaillée, ou avec Alt/Ctrl/Cmd (Alt + ← revient en arrière).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const delta = ARROW_DAYS[event.key];
      if (!delta || editing || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select")) return;
      // Les jours ISO se trient comme du texte : le plus tôt des deux, jamais après aujourd'hui.
      const next = [addDays(day, delta), today].sort()[0];
      if (next === day) return;
      setDay(next);
      setAnnounce(formatDayLong(next));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [day, today, editing]);

  const save = (calendar: Calendar, entry: Entry | null) => {
    const previous = getEntry(entries, calendar.id, day);
    // Effacer, ou changer une couleur, n'a pas de geste inverse : on propose d'annuler.
    if (previous && (entry === null || (calendar.kind === "palette" && entry.value !== previous.value))) {
      const text = `${calendar.name} : ${entry ? "remplacé" : "effacé"}`;
      setUndo({ calendar, day, previous, text });
      setAnnounce(text);
    }
    onEntriesChange(entry ? setEntry(entries, calendar.id, day, entry) : clearEntry(entries, calendar.id, day));
  };

  return (
    <main className="page">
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
            Revenir à aujourd'hui
          </button>
        )}
        {day === today && <p className="day-date">{formatDayLong(day)}</p>}
      </div>
      <nav className="week" aria-label="Choisir le jour">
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
      </nav>
      {calendars.length === 0 ? (
        <div className="empty">
          <p>Aucun calendrier pour l'instant.</p>
          <ul className="templates" aria-label="Démarrer avec un modèle">
            {TEMPLATES.map((template) => (
              <li key={template.id}>
                <button type="button" onClick={() => onCreate(template.draft)}>
                  {template.label}
                  <small>{template.hint}</small>
                </button>
              </li>
            ))}
          </ul>
          <a className="button primary" href="#nouveau">
            Créer un calendrier
          </a>
        </div>
      ) : (
        <>
          <ul className="rows">
            {calendars.map((calendar) => {
              const reference = yearReference(calendar, entries, monthOf(day).year);
              return (
                <li key={calendar.id} className="row">
                  <CalendarRow
                    calendar={calendar}
                    entry={getEntry(entries, calendar.id, day)}
                    previous={getEntry(entries, calendar.id, addDays(day, -1))}
                    reference={reference}
                    onSave={(next) => save(calendar, next)}
                    onEdit={() => setEditing(calendar)}
                  />
                </li>
              );
            })}
          </ul>
          <p className="hint">
            « … » ouvre le détail du jour : note et valeurs récentes.<span className="kbd-hint"> ← et → changent de jour ; « + » et « - » ajustent le chiffre sous le focus.</span>
          </p>
          <p className="sr-only" aria-live="polite">
            {announce}
          </p>
          <div className="actions">
            <a className="button" href="#nouveau">
              Nouveau calendrier
            </a>
          </div>
        </>
      )}
      {undo && undo.day === day && (
        <div className="toast">
          <span>{undo.text}</span>
          <button
            type="button"
            onClick={() => {
              onEntriesChange(setEntry(entries, undo.calendar.id, undo.day, undo.previous));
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
            save(editing, entry);
            setAnnounce(`${editing.name} : ${entry ? "enregistré" : "effacé"}`);
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </main>
  );
}
