import { useEffect, useRef, useState } from 'react';
import type { Monde } from '../data/mondes';

/** Initiales en lettres de verre. Purement décoratif : sans WebGL, la page s'en passe. */
export default function Initiales({ monde }: { monde: Monde }) {
  const hote = useRef<HTMLDivElement>(null);
  const place = useRef<HTMLDivElement>(null);
  const [absent, setAbsent] = useState(false);

  useEffect(() => {
    const arret = new AbortController();
    let retirer = () => {};
    import('../scene/initiales')
      .then(({ poserInitiales }) => poserInitiales(hote.current!, {
        monde, texte: 'KT', place: place.current!, signal: arret.signal,
        calme: matchMedia('(prefers-reduced-motion: reduce)').matches,
      }))
      .then((fin) => {
        if (arret.signal.aborted) return fin();
        retirer = fin;
        hote.current?.classList.add('pret');
      })
      .catch((erreur) => {
        if (arret.signal.aborted) return;
        console.warn('Scène 3D indisponible, page sans décor.', erreur);
        setAbsent(true);
      });
    return () => { arret.abort(); retirer(); };
  }, [monde]);

  if (absent) return null;
  return (
    <div ref={place} className="initiales" aria-hidden="true">
      <div ref={hote} className="initiales__scene" />
    </div>
  );
}
