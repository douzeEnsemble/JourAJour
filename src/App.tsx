import { APP_VERSION } from "./lib/appVersion";

/** Accueil provisoire : la mise en place du dépôt précède les fonctionnalités. */
export default function App() {
  return (
    <>
      <main className="page">
        <h1>JourAJour</h1>
        <p className="lead">Suivez vos habitudes jour par jour, dans plusieurs calendriers.</p>
        <p className="empty">Aucun calendrier pour l'instant.</p>
      </main>
      <footer className="foot">Version {APP_VERSION}</footer>
    </>
  );
}
