import { useEffect } from 'react';

/** Les éléments `.monte` apparaissent une seule fois, en entrant dans l'écran ; ceux qui entrent ensemble se suivent de près. */
export default function useApparition() {
  useEffect(() => {
    const observateur = new IntersectionObserver((entrees) => {
      entrees.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
        (target as HTMLElement).style.setProperty('--retard', `${Math.min(i, 5) * 70}ms`);
        target.classList.add('visible');
        observateur.unobserve(target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.monte').forEach((e) => observateur.observe(e));
    return () => observateur.disconnect();
  }, []);
}
