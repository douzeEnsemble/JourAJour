import { useRef, useState } from "react";
import type { Calendar } from "../lib/calendars";
import { dropIndex } from "../lib/reorder";

interface Props {
  calendars: Calendar[];
  /** Déplace un calendrier de `delta` places dans la liste (−1 : vers le haut). */
  onMove: (id: string, delta: number) => void;
  /** Texte à annoncer aux lecteurs d'écran après un déplacement. */
  onAnnounce: (text: string) => void;
}

/** La liste des calendriers à réordonner : poignée à glisser, ou boutons ↑/↓ qui restent focalisables aux extrémités. */
export function ReorderList({ calendars, onMove, onAnnounce }: Props) {
  // Glisser-déposer : la ligne saisie et celle sous le doigt ; l'ordre ne change qu'au lâcher.
  const [drag, setDrag] = useState<{ from: number; over: number } | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const rowAt = (y: number) =>
    dropIndex(
      [...list.current!.children].map((li) => {
        const box = li.getBoundingClientRect();
        return box.top + box.height / 2;
      }),
      y,
    );

  // Les boutons restent focalisables aux extrémités (aria-disabled) : un bouton
  // désactivé perdrait le focus juste après le déplacement.
  const move = (calendar: Calendar, index: number, delta: number) => {
    const to = index + delta;
    if (to < 0 || to >= calendars.length) return;
    onMove(calendar.id, delta);
    onAnnounce(`${calendar.name} : position ${to + 1} sur ${calendars.length}`);
  };

  return (
    <ol className="order-list" aria-label="Ordre des calendriers" ref={list}>
      {calendars.map((calendar, i) => (
        <li key={calendar.id} className={drag?.from === i ? "dragging" : drag?.over === i ? "drop-target" : undefined}>
          <span
            className="grip"
            aria-hidden="true"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              setDrag({ from: i, over: i });
            }}
            onPointerMove={(event) => drag && setDrag({ from: drag.from, over: rowAt(event.clientY) })}
            onPointerUp={() => {
              if (drag && drag.over !== drag.from) move(calendar, i, drag.over - drag.from);
              setDrag(null);
            }}
            onPointerCancel={() => setDrag(null)}
          >
            ⋮⋮
          </span>
          <span className="order-name">{calendar.name}</span>
          <button type="button" aria-label={`Monter ${calendar.name}`} aria-disabled={i === 0} onClick={() => move(calendar, i, -1)}>
            ↑
          </button>
          <button
            type="button"
            aria-label={`Descendre ${calendar.name}`}
            aria-disabled={i === calendars.length - 1}
            onClick={() => move(calendar, i, 1)}
          >
            ↓
          </button>
        </li>
      ))}
    </ol>
  );
}
