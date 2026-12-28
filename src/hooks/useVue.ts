import { useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { NavigationType, useLocation, useNavigationType, type Location } from 'react-router-dom';

interface Vue {
  location: Location;
  /** Arrivée par les boutons Précédent ou Suivant du navigateur. */
  retour: boolean;
}

/** D'où part la bulle : le dernier clic, ou le milieu de l'écran. */
let origine: { x: number; y: number } | null = null;
/** Le navigateur a déjà animé ce retour (geste de balayage sur mobile). */
let dejaAnime = false;

/**
 * La page affichée, qui suit l'adresse avec une transition : la nouvelle page s'ouvre dans une
 * bulle depuis le lien cliqué, et s'y referme au retour. Les styles sont dans styles/transition.css.
 */
export default function useVue(): Vue {
  const location = useLocation();
  const type = useNavigationType();
  const [vue, setVue] = useState<Vue>({ location, retour: type === NavigationType.Pop });

  useLayoutEffect(() => {
    const arret = new AbortController();
    addEventListener('click', (e) => {
      const cadre = e.detail || !(e.target instanceof Element) ? null : e.target.getBoundingClientRect(); // clavier : milieu du lien
      origine = cadre ? { x: cadre.x + cadre.width / 2, y: cadre.y + cadre.height / 2 } : { x: e.clientX, y: e.clientY };
    }, { capture: true, signal: arret.signal });
    addEventListener('popstate', (e) => { dejaAnime = e.hasUAVisualTransition; }, { signal: arret.signal });
    return () => arret.abort();
  }, []);

  // Une simple ancre ne change pas de page : elle passe tout de suite. La vue la retient, pour que la
  // page quittée garde sa dernière ancre jusqu'à la fin et ne reparte pas ailleurs.
  const memePage = location.pathname === vue.location.pathname;
  if (memePage && location !== vue.location) setVue({ location, retour: vue.retour });
  useLayoutEffect(() => {
    if (memePage) return;
    const retour = type === NavigationType.Pop;
    const montrer = () => flushSync(() => setVue({ location, retour }));
    const direct = !document.startViewTransition || type === NavigationType.Replace || (retour && dejaAnime)
      || matchMedia('(prefers-reduced-motion: reduce)').matches;
    dejaAnime = false;
    if (direct) return setVue({ location, retour });

    const racine = document.documentElement, { x, y } = origine ?? { x: innerWidth / 2, y: innerHeight / 2 };
    racine.style.setProperty('--bulle-x', `${x}px`);
    racine.style.setProperty('--bulle-y', `${y}px`);
    racine.style.setProperty('--bulle-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    racine.classList.toggle('retour', retour);
    const transition = document.startViewTransition(montrer);
    transition.ready.catch(() => {}); // interrompue par une autre navigation : la page est quand même affichée
  }, [memePage, location, type]);

  return vue;
}
