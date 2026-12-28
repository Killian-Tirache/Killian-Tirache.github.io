import './Project.css';
import { useParams } from 'react-router-dom';
import Lien from '../../components/Lien';
import PiedDePage from '../../components/PiedDePage';
import { MONDES, type Monde } from '../../data/mondes';
import { getProjectPageMeta } from '../../data/pageMeta';
import { projectsData, type IProject } from '../../data/projects';
import useApparition from '../../hooks/useApparition';
import usePageMeta from '../../hooks/usePageMeta';
import usePalette from '../../hooks/usePalette';
import NotFound from '../NotFound/NotFound';

const mondeDuProjet = (id: number) => MONDES.find((m) => m.fiche?.url === `/projects/${id}/`);

export default function Project() {
  const { id } = useParams<{ id: string }>();
  const rang = projectsData.findIndex((p) => String(p.id) === id);
  const projet = projectsData[rang];
  const monde = projet && mondeDuProjet(projet.id);
  if (!projet || !monde) return <NotFound />;
  return <Fiche key={projet.id} projet={projet} monde={monde} suivant={projectsData[(rang + 1) % projectsData.length]} />;
}

/** Le statut, où l'adresse du site devient un lien. */
function Statut({ projet }: { projet: IProject }) {
  const url = projet.links?.[0]?.url;
  const adresse = url && new URL(url).host;
  if (!adresse || !projet.status?.includes(adresse)) return projet.status;
  const [avant, apres] = projet.status.split(adresse);
  return <>{avant}<Lien url={url}>{adresse}</Lien>{apres}</>;
}

function Fiche({ projet, monde, suivant }: { projet: IProject; monde: Monde; suivant: IProject }) {
  usePageMeta(getProjectPageMeta(projet.id));
  usePalette(monde);
  useApparition();
  const apres = mondeDuProjet(suivant.id);
  const portraits = projet.gallery?.some((s) => s.portrait);

  return (
    <>
      <main id="main-content" className="page fiche" tabIndex={-1}>
        <header className="fiche__tete">
          <h1>{projet.title}</h1>
          <p className="chapeau">{projet.tagline}</p>
          <p className="actions">
            {projet.links?.map((l) => <Lien key={l.url} url={l.url} className="bouton">{l.label}</Lien>)}
            <Lien url={`/#${monde.id}`}>Retour aux projets</Lien>
          </p>
          <img className="fiche__couverture monte" src={projet.image} alt={`Aperçu de ${projet.title}`} width={projet.imageWidth} height={projet.imageHeight} />
        </header>

        <section className="fiche__projet">
          <div className="texte monte">
            <h2>Le projet</h2>
            <p className="chapeau">{projet.description}</p>
            {projet.context?.map((paragraphe) => <p key={paragraphe.slice(0, 32)}>{paragraphe}</p>)}
          </div>
          <dl className="verre monte">
            {projet.year && <div><dt>Période</dt><dd>{projet.year}</dd></div>}
            {projet.role && <div><dt>Rôle</dt><dd>{projet.role}</dd></div>}
            {projet.status && <div><dt>Statut</dt><dd><Statut projet={projet} /></dd></div>}
            {projet.linksNote && <div><dt>Code</dt><dd>{projet.linksNote}</dd></div>}
          </dl>
        </section>

        {projet.stats && (
          <ul className="fiche__chiffres" aria-label="Le projet en chiffres">
            {projet.stats.map((s) => <li key={s.label} className="monte"><strong>{s.value}</strong><span>{s.label}</span></li>)}
          </ul>
        )}

        {projet.gallery && (
          <section>
            <h2 className="monte">En images</h2>
            {projet.galleryNote && <p className="fiche__note monte">{projet.galleryNote}</p>}
            <div className={portraits ? 'fiche__galerie portraits' : 'fiche__galerie'}>
              {projet.gallery.map((s) => (
                <figure key={s.src} className="monte">
                  <img src={s.src} alt="" width={s.width} height={s.height} loading="lazy" />
                  <figcaption>{s.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {projet.highlights && (
          <section>
            <h2 className="monte">Ce qu’il y a sous le capot</h2>
            <div className="fiche__capot">
              {projet.highlights.map((p) => <article key={p.title} className="verre monte"><h3>{p.title}</h3><p>{p.text}</p></article>)}
            </div>
            <ul className="pastilles monte" aria-label="Technologies utilisées">
              {projet.technologies.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </section>
        )}

        {apres && (
          <Lien
            url={`/projects/${suivant.id}/`}
            className="fiche__suivant monte"
            intitule={`Projet suivant : ${suivant.title}`}
            style={{ background: `linear-gradient(${apres.haut}, ${apres.basPage ?? apres.bas})`, color: apres.encre }}
          >
            <span>Projet suivant</span>
            <strong style={{ color: apres.lettre }}>{suivant.title}</strong>
          </Lien>
        )}
      </main>
      <PiedDePage />
    </>
  );
}
