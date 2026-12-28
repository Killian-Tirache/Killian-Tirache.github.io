import * as THREE from 'three';
import { borne, lerp } from './outils';
import type { Pointeur } from './pointeur';

/** Une compétence : plaque de verre et son mot. Ressorts : position (x, y, z), rotation (rx, ry, rz), pli. */
export interface Pastille {
  groupe: THREE.Group;
  /** Place d'origine, puis place et taille une fois adaptées à l'écran. */
  x: number;
  y: number;
  z: number;
  x0: number;
  y0: number;
  echelle: number;
  l: number;
  h: number;
  uPli: { value: number };
  ecart: Float32Array;
  elan: Float32Array;
}

export const creerPastille = (groupe: THREE.Group, x: number, y: number, z: number, l: number, h: number, uPli: { value: number }): Pastille =>
  ({ groupe, x, y, z, x0: x, y0: y, echelle: 1, l, h, uPli, ecart: new Float32Array(7), elan: new Float32Array(7) });

/** Les compétences réagissent comme les lettres : elles s'écartent, basculent, plient et rebondissent. */
export function animerPastilles(pastilles: Pastille[], cam: THREE.PerspectiveCamera, pointeur: Pointeur, tactile: boolean, calme: boolean) {
  const rayon = new THREE.Vector3(), oeil = new THREE.Vector3(), avant = new THREE.Vector2(), vit = new THREE.Vector2();
  let dernier = 0, suivi = false;

  return (p: number, vitesse: number) => {
    const ms = performance.now(), dt = Math.min(0.034, (ms - dernier) / 1000 || 0.016);
    dernier = ms;
    const { ecran, present, neuf, choc } = pointeur;
    if (!suivi || neuf || !present) vit.set(0, 0);
    else vit.set(lerp(vit.x, (ecran.x - avant.x) / dt, 0.35), lerp(vit.y, (ecran.y - avant.y) / dt, 0.35));
    avant.copy(ecran);
    suivi = present;
    oeil.setFromMatrixPosition(cam.matrixWorld);
    rayon.set(ecran.x, ecran.y, 0.5).unproject(cam).sub(oeil);
    const demi = Math.tan((cam.fov * Math.PI) / 360);

    pastilles.forEach((c, i) => {
      const D = -c.z - p, { groupe, ecart: e, elan: v } = c;
      groupe.visible = D > 0.3 && D < 62;
      if (!groupe.visible) return;
      groupe.scale.setScalar(c.echelle);
      if (calme) return void groupe.position.set(c.x0, c.y0, c.z);

      const but = [0, 0, 0, 0, 0, 0, 0];
      if (tactile) { // sans curseur, c'est le défilement qui fait tanguer
        but[3] = -vitesse * (0.3 + 0.12 * Math.sin(i * 2.1));
        but[5] = vitesse * 0.12 * Math.sin(i * 1.7);
      }
      if ((present || choc) && D > 2) { // un appui bref est déjà relevé quand l'image se calcule
        const k = (c.z - oeil.z) / rayon.z, L = (c.l * c.echelle) / 2, H = (c.h * c.echelle) / 2;
        const dx = c.x0 - oeil.x - rayon.x * k, dy = c.y0 - oeil.y - rayon.y * k;
        const d = Math.hypot(Math.max(Math.abs(dx) - L, 0), Math.max(Math.abs(dy) - H, 0));
        const f = Math.exp((-d * d) / 1.3) * borne((36 - D) / 10), tx = borne(dx / L, -1.2, 1.2), ty = borne(dy / H, -1.2, 1.2);
        if (present) {
          but[0] = tx * f * 0.6; but[1] = ty * f * 0.45; but[2] = -f * 0.9; // s'écarte et s'enfonce
          but[3] += -ty * f * 0.42; but[4] = tx * f * 0.38; // bascule sous le curseur
          but[6] = f * 0.55;
        }
        const vx = borne(vit.x * demi * cam.aspect * D, -24, 24), vy = borne(vit.y * demi * D, -24, 24);
        v[0] += vx * f * dt * 3; v[1] += vy * f * dt * 3;
        v[5] += (vx * ty - vy * tx) * f * dt * 1.1;
        v[6] += Math.abs(vx) * f * dt * 1.6;
        if (choc) { v[0] += tx * f * 4; v[1] += ty * f * 3 + f * 1.5; v[2] -= f * 13; v[3] -= ty * f * 4; v[4] += tx * f * 4; v[6] += f * 9; }
      }
      for (let n = 0; n < 2; n++) for (let j = 0; j < 7; j++) {
        v[j] += (((but[j] - e[j]) * (95 + (i % 4) * 8) - v[j] * 7) * dt) / 2;
        e[j] += (v[j] * dt) / 2;
      }
      groupe.position.set(c.x0 + e[0], c.y0 + e[1], c.z + e[2]);
      groupe.rotation.set(borne(e[3], -0.7, 0.7), borne(e[4], -0.6, 0.6), borne(e[5], -0.35, 0.35));
      c.uPli.value = vitesse + borne(e[6], -1.6, 1.6) * Math.min(1, (6 / (c.l * c.echelle)) ** 2); // un mot long ne plie pas plus qu'un court
    });
  };
}
