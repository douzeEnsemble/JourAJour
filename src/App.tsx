import { useLayoutEffect, useState } from "react";
import { AppearanceButton } from "./components/AppearanceButton";
import { TabBar, type Tab } from "./components/TabBar";
import { navigate, useHashRoute } from "./hooks/useHashRoute";
import { APP_VERSION } from "./lib/appVersion";
import { applyAppearance, loadAppearance, saveAppearance, type Appearance } from "./lib/appearance";
import { buildCalendar, moveCalendar, updateCalendar, type Calendar, type CalendarDraft } from "./lib/calendars";
import { isValidIsoDay, toIsoDay } from "./lib/dates";
import { sanitizeEntries, type Entries } from "./lib/entries";
import { loadPrefs, loadState, savePrefs, saveState, type AppState, type Prefs } from "./lib/storage";
import { CalendarForm } from "./views/CalendarForm";
import { CalendriersView } from "./views/CalendriersView";
import { MonthView } from "./views/MonthView";
import { OverviewView } from "./views/OverviewView";
import { TodayView } from "./views/TodayView";

const CALENDAR_ROUTE = "calendrier/";
const EDIT_SUFFIX = "/modifier";
const DAY_ROUTE = "jour/";
const newId = () => crypto.randomUUID();

/**
 * Seul propriétaire de l'état : chaque changement passe par `update`, qui
 * enregistre et met à jour l'affichage ensemble. Routes : `#nouveau`,
 * `#calendrier/<id>`, `#calendrier/<id>/modifier`, `#calendriers`, `#ensemble`, `#jour/<jour>`
 * (« Aujourd'hui » ouvert sur un jour passé), sinon « Aujourd'hui ».
 */
export default function App() {
  const route = useHashRoute();
  const [state, setState] = useState(() => loadState(localStorage));
  const [prefs, setPrefs] = useState(() => loadPrefs(localStorage));
  const changePrefs = (next: Prefs) => {
    savePrefs(localStorage, next);
    setPrefs(next);
  };
  const [appearance, setAppearance] = useState(() => loadAppearance(localStorage));
  // Avant l'affichage : pas d'éclair du mauvais thème.
  useLayoutEffect(() => applyAppearance(document.documentElement, appearance), [appearance]);
  const changeAppearance = (next: Appearance) => {
    saveAppearance(localStorage, next);
    setAppearance(next);
  };
  // Jour figé à l'ouverture : une app restée ouverte après minuit garde la veille jusqu'au rechargement.
  const [today] = useState(() => toIsoDay(new Date()));

  const update = (next: AppState) => {
    saveState(localStorage, next);
    setState(next);
  };
  const setEntries = (entries: Entries) => update({ ...state, entries });
  // Les jours devenus invalides (couleur retirée, calendrier supprimé) partent avec la nouvelle liste.
  const setCalendars = (calendars: Calendar[]) => update({ calendars, entries: sanitizeEntries(state.entries, calendars) });

  const create = (draft: CalendarDraft) => update({ ...state, calendars: [...state.calendars, buildCalendar(draft, newId, today)] });

  const editing = route.name.endsWith(EDIT_SUFFIX);
  const calendarId = route.name.slice(CALENDAR_ROUTE.length, editing ? -EDIT_SUFFIX.length : undefined);
  const calendar = route.name.startsWith(CALENDAR_ROUTE) ? state.calendars.find((c) => c.id === calendarId) : undefined;

  // Onglet de la barre du bas : aucun sur les formulaires, qu'on quitte par Enregistrer ou Annuler.
  let tab: Tab | null = "jour";
  let view;
  if (route.name === "nouveau") {
    tab = null;
    view = (
      <CalendarForm
        onSave={(draft) => {
          update({ ...state, calendars: [...state.calendars, buildCalendar(draft, newId, today)] });
          navigate("");
        }}
      />
    );
  } else if (calendar && editing) {
    tab = null;
    view = (
      <CalendarForm
        key={calendar.id}
        editing={{
          calendar,
          entries: state.entries,
          onDelete: () => {
            setCalendars(state.calendars.filter((c) => c !== calendar));
            navigate("");
          },
        }}
        onSave={(draft) => {
          setCalendars(state.calendars.map((c) => (c === calendar ? updateCalendar(calendar, draft, newId) : c)));
          navigate(`${CALENDAR_ROUTE}${calendar.id}`);
        }}
      />
    );
  } else if (route.name === "calendriers") {
    tab = "calendriers";
    view = <CalendriersView calendars={state.calendars} onMove={(id, delta) => setCalendars(moveCalendar(state.calendars, id, delta))} onCreate={create} />;
  } else if (route.name === "ensemble") {
    tab = "ensemble";
    view = (
      <OverviewView
        calendars={state.calendars}
        entries={state.entries}
        today={today}
        showValues={prefs.showValues}
        onShowValuesChange={(showValues) => changePrefs({ ...prefs, showValues })}
        onCreate={create}
      />
    );
  } else if (calendar) {
    tab = "calendriers";
    view = <MonthView key={calendar.id} calendar={calendar} entries={state.entries} today={today} onEntriesChange={setEntries} />;
  } else {
    const asked = route.name.slice(DAY_ROUTE.length);
    // Un jour invalide retombe sur aujourd'hui, un jour futur aussi (les jours ISO se trient comme du texte).
    const day = route.name.startsWith(DAY_ROUTE) && isValidIsoDay(asked) ? [asked, today].sort()[0] : today;
    view = (
      <TodayView
        key={day}
        initialDay={day}
        calendars={state.calendars}
        entries={state.entries}
        today={today}
        swiped={prefs.swiped}
        onSwiped={() => changePrefs({ ...prefs, swiped: true })}
        onEntriesChange={setEntries}
        onCreate={create}
      />
    );
  }

  return (
    <>
      <header className="brandbar">
        <a className="monogram" href="https://www.douzeensemble.fr/">
          <img src="./monogramme.svg" width="32" height="32" alt="Site douzeEnsemble" />
        </a>
        <AppearanceButton value={appearance} onChange={changeAppearance} />
      </header>
      {view}
      <footer className="foot">Version {APP_VERSION}</footer>
      {tab && <TabBar current={tab} />}
    </>
  );
}
