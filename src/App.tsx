import { useState } from "react";
import { navigate, useHashRoute } from "./hooks/useHashRoute";
import { APP_VERSION } from "./lib/appVersion";
import { buildCalendar } from "./lib/calendars";
import { toIsoDay } from "./lib/dates";
import type { Entries } from "./lib/entries";
import { loadState, saveState, type AppState } from "./lib/storage";
import { CalendarForm } from "./views/CalendarForm";
import { MonthView } from "./views/MonthView";
import { TodayView } from "./views/TodayView";

const CALENDAR_ROUTE = "calendrier/";

/**
 * Seul propriétaire de l'état : chaque changement passe par `update`, qui
 * enregistre et met à jour l'affichage ensemble. Routes : `#nouveau`,
 * `#calendrier/<id>`, sinon « Aujourd'hui ».
 */
export default function App() {
  const route = useHashRoute();
  const [state, setState] = useState(() => loadState(localStorage));
  // Jour figé à l'ouverture : une app restée ouverte après minuit garde la veille jusqu'au rechargement.
  const [today] = useState(() => toIsoDay(new Date()));

  const update = (next: AppState) => {
    saveState(localStorage, next);
    setState(next);
  };
  const setEntries = (entries: Entries) => update({ ...state, entries });

  const calendar = route.name.startsWith(CALENDAR_ROUTE)
    ? state.calendars.find((c) => c.id === route.name.slice(CALENDAR_ROUTE.length))
    : undefined;

  let view;
  if (route.name === "nouveau") {
    view = (
      <CalendarForm
        onCreate={(draft) => {
          update({ ...state, calendars: [...state.calendars, buildCalendar(draft, () => crypto.randomUUID(), today)] });
          navigate("");
        }}
      />
    );
  } else if (calendar) {
    view = <MonthView key={calendar.id} calendar={calendar} entries={state.entries} today={today} onEntriesChange={setEntries} />;
  } else {
    view = <TodayView calendars={state.calendars} entries={state.entries} today={today} onEntriesChange={setEntries} />;
  }

  return (
    <>
      {view}
      <footer className="foot">Version {APP_VERSION}</footer>
    </>
  );
}
