import './Home.css';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Lien from '../../components/Lien';
import Formulaire from '../../components/Formulaire';
import { LINKEDIN, MONDES, peindre } from '../../data/mondes';
import { PAGE_META } from '../../data/pageMeta';
import { projectsData } from '../../data/projects';
import usePageMeta from '../../hooks/usePageMeta';
import type { Vol } from '../../scene/vol';

const CARTELS = MONDES.slice(0, -1);
const CONTACT = MONDES[MONDES.length - 1];
/** Où en était le vol quand on a quitté l'accueil, pour y revenir avec le bouton Précédent. */
let dernier: { avancement: number; actif: number } | null = null;

const couverture = (url?: string) => projectsData.find((p) => url === `/projects/${p.id}/`);

export default function Home({ retour, surPret }: { retour: boolean; surPret: () => void }) {
  usePageMeta(PAGE_META.home);
  const { hash, key } = useLocation();
  // D'où part le vol : là où on l'avait quitté, ou le monde demandé dans l'adresse
  const [depart] = useState(() => {
    const id = hash.slice(1) || 'accueil';
    return retour && dernier ? { id, ...dernier } : { id, avancement: null, actif: Math.max(0, MONDES.findIndex((m) => m.id === id)) };
  });
  const hote = useRef<HTMLDivElement>(null);
  const piste = useRef<HTMLDivElement>(null);
  const arrivee = useRef<HTMLElement>(null);
  const vol = useRef<Vol | null>(null);
  const [actif, setActif] = useState(depart.actif);
  const actifRef = useRef(actif);
  // Sans WebGL, les mêmes contenus se lisent dans une page simple
  const [plat, setPlat] = useState(false);

  useLayoutEffect(() => peindre(MONDES[depart.actif]), [depart]);

  useEffect(() => {
    const arret = new AbortController();
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('../../scene/vol')
      .then(({ decoller }) => decoller(hote.current!, {
        mondes: MONDES, piste: piste.current!, arrivee: arrivee.current!, calme, signal: arret.signal,
        surMonde: (i) => { actifRef.current = i; peindre(MONDES[i]); setActif(i); },
      }))
      .then((v) => {
        if (arret.signal.aborted) return v.arreter();
        vol.current = v;
        if (depart.avancement !== null) v.reprendre(depart.avancement);
        else v.aller(depart.id, true);
        hote.current?.classList.add('pret');
        surPret();
        document.documentElement.classList.add('en-vol'); // d'un monde à l'autre, les couleurs glissent
      })
      .catch((erreur) => {
        if (arret.signal.aborted) return;
        console.warn('Scène 3D indisponible, affichage simple.', erreur);
        setPlat(true);
        surPret();
      });
    return () => {
      arret.abort();
      document.documentElement.classList.remove('en-vol');
      if (vol.current) dernier = { avancement: vol.current.avancement(), actif: actifRef.current };
      vol.current?.arreter();
      vol.current = null;
    };
  }, [depart, surPret]);

  // Un clic dans un menu change l'ancre : la caméra vole jusqu'au monde demandé
  useEffect(() => {
    const id = hash.slice(1) || 'accueil';
    if (plat) document.getElementById(`cartel-${id}`)?.scrollIntoView();
    else vol.current?.aller(id);
  }, [hash, key, plat]);

  return (
    <main id="main-content" className={plat ? 'accueil plat' : 'accueil'} tabIndex={-1}>
      <div ref={hote} className="scene" aria-hidden="true" />
      <div ref={piste} className="piste" />

      <div className="cartels">
        {CARTELS.map((m, i) => {
          const projet = plat ? couverture(m.lien?.url) : undefined;
          return (
            <section key={m.id} id={`cartel-${m.id}`} className={`cartel verre${i === actif ? ' actif' : ''}`}>
              {i ? <h2>{m.nom}</h2> : <h1>Développeur web <span className="insecable">full-stack</span></h1>}
              <p>
                {m.texte}
                {m.second && <> <Lien url={m.second.url} intitule={`${m.second.libelle} : ${m.nom}`}>{m.second.libelle}</Lien></>}
              </p>
              {m.lien && <Lien url={m.lien.url} className="bouton" intitule={i ? `${m.lien.libelle} : ${m.nom}` : undefined}>{m.lien.libelle}</Lien>}
              {projet && <img src={projet.image} alt={`Aperçu de ${projet.title}`} width={projet.imageWidth} height={projet.imageHeight} loading="lazy" />}
            </section>
          );
        })}
      </div>

      <section ref={arrivee} id={`cartel-${CONTACT.id}`} className="arrivee">
        <div className="verre">
          <div>
            <h2>Je cherche une alternance à Bordeaux.</h2>
            <p>Développement full-stack, disponible immédiatement. Une semaine à l’école, deux semaines en entreprise.</p>
            <p><Lien url={LINKEDIN}>Voir mon LinkedIn</Lien></p>
          </div>
          <Formulaire />
        </div>
      </section>

      {!plat && (
        <nav className="reperes verre" aria-label="Étapes du parcours">
          <span className={`reperes__curseur ${actif % 2 ? 'impair' : 'pair'}`} style={{ translate: `0 ${actif * 100}%` }} aria-hidden="true" />
          {MONDES.map((m, i) => (
            <Lien key={m.id} url={i ? `/#${m.id}` : '/'} className={i === actif ? 'ici' : undefined}>{m.nom}</Lien>
          ))}
        </nav>
      )}
    </main>
  );
}
