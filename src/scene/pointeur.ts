import * as THREE from 'three';

/** Ce que font le curseur ou le doigt, lu une fois par image par tout ce qui y réagit. */
export interface Pointeur {
  /** Position de -1 à 1. */
  ecran: THREE.Vector2;
  present: boolean;
  /** Vient de se poser : sa vitesse ne veut encore rien dire. */
  neuf: boolean;
  /** Clic ou appui depuis la dernière image. */
  choc: boolean;
}

export function suivrePointeur(calme: boolean, taille: () => { w: number; h: number }, signal: AbortSignal): Pointeur {
  const p: Pointeur = { ecran: new THREE.Vector2(9, 9), present: false, neuf: false, choc: false };
  if (calme) return p;
  const lire = (e: PointerEvent) => {
    const { w, h } = taille();
    p.ecran.set((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2);
    p.present = true;
  };
  const quitter = () => { p.present = false; };
  addEventListener('pointermove', lire, { passive: true, signal });
  addEventListener('pointerdown', (e) => { lire(e); p.neuf = p.choc = true; }, { passive: true, signal });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') quitter(); }, { passive: true, signal });
  addEventListener('pointercancel', quitter, { signal });
  document.documentElement.addEventListener('pointerleave', quitter, { signal });
  return p;
}
