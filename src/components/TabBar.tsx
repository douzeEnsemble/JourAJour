export type Tab = "jour" | "calendriers" | "ensemble";

const TABS: readonly { id: Tab; label: string; href: string }[] = [
  { id: "jour", label: "Jour", href: "#" },
  { id: "calendriers", label: "Calendriers", href: "#calendriers" },
  { id: "ensemble", label: "Ensemble", href: "#ensemble" },
];

/** Navigation principale, fixée en bas de l'écran (à portée du pouce) ; l'onglet courant porte `aria-current`. */
export function TabBar({ current }: { current: Tab }) {
  return (
    <nav className="tabbar" aria-label="Navigation principale">
      <ul>
        {TABS.map((tab) => (
          <li key={tab.id}>
            <a href={tab.href} aria-current={tab.id === current ? "page" : undefined}>
              {tab.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
