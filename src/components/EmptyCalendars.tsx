import type { CalendarDraft } from "../lib/calendars";
import { TEMPLATES } from "../lib/templates";

/** Aucun calendrier encore : des modèles en un geste, ou le formulaire. Le même sur Jour, Calendriers et Ensemble. */
export function EmptyCalendars({ onCreate }: { onCreate: (draft: CalendarDraft) => void }) {
  return (
    <div className="empty">
      <p>Aucun calendrier pour l'instant.</p>
      <p className="hint">Un calendrier suit une habitude : à chaque jour, un chiffre ou une couleur.</p>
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
  );
}
