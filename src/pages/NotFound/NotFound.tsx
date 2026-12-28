import Lien from '../../components/Lien';
import { MONDES } from '../../data/mondes';
import { NOT_FOUND_META } from '../../data/pageMeta';
import usePageMeta from '../../hooks/usePageMeta';
import usePalette from '../../hooks/usePalette';

export default function NotFound() {
  usePageMeta(NOT_FOUND_META);
  usePalette(MONDES[0]);

  return (
    <main id="main-content" className="page" tabIndex={-1}>
      <div className="texte">
        <h1>Tu t’es perdu ?</h1>
        <p className="chapeau">Erreur 404 : cette page n’existe pas, ou n’existe plus.</p>
        <p className="actions">
          <Lien url="/" className="bouton">Retour à l’accueil</Lien>
          <Lien url="/#under-the-deep">Voir les projets</Lien>
        </p>
      </div>
    </main>
  );
}
