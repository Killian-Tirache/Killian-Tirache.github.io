import './Chargement.css';
import { useEffect, useRef } from 'react';
import { borne, doux, lerp } from '../scene/outils';

/** Le compteur avance par à-coups : [secondes, pourcentage]. */
const ETAPES = [[0, 0], [0.3, 27], [0.5, 33], [0.85, 70], [1, 75], [1.35, 100]];
const OUVERTURE = 0.95;
/** La scène 3D ne doit jamais retenir le visiteur plus longtemps. */
const PATIENCE = 6;

const compter = (t: number) => {
  const i = ETAPES.findIndex(([s]) => t < s);
  if (i < 0) return 100;
  const [s0, n0] = ETAPES[i - 1], [s1, n1] = ETAPES[i];
  return lerp(n0, n1, doux((t - s0) / (s1 - s0)));
};
const elan = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

/**
 * Écran d'arrivée : une bulle grossit avec le compteur, puis s'ouvre sur le site.
 * La classe `en-chargement` est posée par index.html, une fois par visite et jamais en mouvement réduit.
 */
export default function Chargement({ pret, fini }: { pret: boolean; fini: () => void }) {
  const hote = useRef<HTMLDivElement>(null);
  const nombre = useRef<HTMLSpanElement>(null);
  const etat = useRef({ pret, fini });
  useEffect(() => { etat.current = { pret, fini }; });

  useEffect(() => {
    const el = hote.current!, racine = document.documentElement, arret = new AbortController();
    const debut = performance.now();
    let image = 0, presse = false, ouvert = 0, r0 = 0;
    // Un clic, une touche ou la molette : le visiteur est pressé
    for (const geste of ['pointerdown', 'keydown', 'wheel']) addEventListener(geste, () => { presse = true; }, { passive: true, signal: arret.signal });

    const avancer = (ms: number) => {
      const t = Math.max(0, ms - debut) / 1000;
      if (!ouvert) {
        const libre = etat.current.pret || t > PATIENCE;
        const n = Math.min(presse ? 100 : compter(t), libre ? 100 : 96);
        r0 = Math.min(innerWidth, innerHeight, 900) * 0.2 * (0.62 * doux(borne(t / 0.3)) + 0.38 * (n / 100));
        el.style.setProperty('--r', `${r0}px`);
        nombre.current!.textContent = String(Math.round(n));
        if (n === 100) {
          ouvert = ms;
          el.classList.add('ouvert');
          racine.classList.remove('en-chargement'); // le site apparaît dans la bulle pendant qu'elle s'ouvre
        }
      } else {
        const k = borne((ms - ouvert) / 1000 / OUVERTURE);
        el.style.setProperty('--r', `${lerp(r0, Math.hypot(innerWidth, innerHeight) / 2 + 4, elan(k))}px`);
        if (k === 1) {
          try { sessionStorage.setItem('visite', '1'); } catch { /* stockage refusé : l'écran reviendra, sans gravité */ }
          return etat.current.fini();
        }
      }
      image = requestAnimationFrame(avancer);
    };
    image = requestAnimationFrame(avancer);
    return () => { cancelAnimationFrame(image); arret.abort(); };
  }, []);

  return (
    <div ref={hote} className="chargement" aria-hidden="true">
      <div className="chargement__fond" />
      <div className="chargement__bulle" />
      <span ref={nombre} className="chargement__nombre">0</span>
    </div>
  );
}
