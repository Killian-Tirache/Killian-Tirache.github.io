import { useEffect, useLayoutEffect, useRef } from 'react';

/** Repart du haut à chaque changement de page et y place le focus pour les lecteurs d'écran. */
export default function ScrollToTop({ pathname }: { pathname: string }) {
  const precedent = useRef(pathname);

  // Avant l'affichage : l'accueil peut ensuite retrouver sa propre position
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    if (precedent.current === pathname) return;
    precedent.current = pathname;
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [pathname]);

  return null;
}
