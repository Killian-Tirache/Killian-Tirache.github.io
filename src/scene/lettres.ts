import * as THREE from 'three';
import type { Monde } from '../data/mondes';
import { borne, lerp } from './outils';
import type { Pointeur } from './pointeur';
import { LETTRE, LETTRE_SOMMET } from './shaders';
import { CAPITALE, largeur, sculpter, type Glyphe } from './textures';

export type Uniformes = Record<string, { value: unknown }>;

/** Ressorts d'une lettre : position (x, y, z), rotation (rx, ry, rz), étirement, pli (x, y). */
interface Lettre {
  maille: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  x0: number;
  y0: number;
  raideur: number;
  ecart: Float32Array;
  elan: Float32Array;
}
export interface Titre { groupe: THREE.Group; L: number; H: number; echelle: number; lettres: Lettre[] }

const ESPACE = -4;
const INTERLIGNE = 262;

export function creerTitres(scene: THREE.Scene, plan: THREE.BufferGeometry, communs: Uniformes) {
  const glyphes = new Map<string, Glyphe>();
  const glyphe = (c: string) => {
    let g = glyphes.get(c);
    if (!g) glyphes.set(c, (g = sculpter(c)));
    return g;
  };

  return (lignes: string[], m: Monde, z: number): Titre => {
    const groupe = new THREE.Group(), lettres: Lettre[] = [];
    const L = Math.max(...lignes.map((l) => largeur(l, ESPACE)));
    lignes.forEach((ligne, i) => [...ligne].forEach((c, j) => {
      if (c === ' ') return;
      const g = glyphe(c);
      const maille = new THREE.Mesh(plan, new THREE.ShaderMaterial({
        vertexShader: LETTRE_SOMMET, fragmentShader: LETTRE, transparent: true, depthWrite: false, depthTest: false,
        uniforms: {
          ...communs,
          uSdf: { value: g.texture }, uB: { value: new THREE.Vector2(g.l / 2, g.h / 2) }, uPli: { value: new THREE.Vector2() },
          uC: { value: new THREE.Color(m.lettre) }, uLueur: { value: new THREE.Color(m.lueur) }, uCorps: { value: m.corps ?? 0.5 },
        },
      }));
      const x = largeur(ligne.slice(0, j + 1), ESPACE) - largeur(c, ESPACE) + largeur(c, 0) / 2 - largeur(ligne, ESPACE) / 2;
      const x0 = x / CAPITALE, y0 = (((lignes.length - 1) / 2 - i) * INTERLIGNE) / CAPITALE;
      maille.layers.set(2);
      maille.frustumCulled = false;
      maille.renderOrder = z - Math.hypot(x0, y0) * 0.02; // du bord vers le centre : la tranche d'une lettre passe derrière sa voisine
      maille.position.set(x0, y0, 0);
      groupe.add(maille);
      lettres.push({ maille, x0, y0, raideur: 120 + ((j * 37) % 5) * 9, ecart: new Float32Array(9), elan: new Float32Array(9) });
    }));
    groupe.position.z = z;
    scene.add(groupe);
    return { groupe, L: L + 140, H: CAPITALE + 140 + INTERLIGNE * (lignes.length - 1), echelle: 1, lettres };
  };
}

/** Fait réagir les lettres au curseur, aux appuis et, sur écran tactile, au défilement. */
export function animerLettres(titres: Titre[], cam: THREE.PerspectiveCamera, pointeur: Pointeur, tactile: boolean, calme: boolean) {
  const cur = { x: 0, y: 0, vx: 0, vy: 0, avant: false, titre: null as Titre | null };
  const rayon = new THREE.Vector3(), oeil = new THREE.Vector3(), { ecran } = pointeur;
  let dernier = 0;

  return (p: number, vitesse: number) => {
    const ms = performance.now(), dt = Math.min(0.034, (ms - dernier) / 1000 || 0.016);
    dernier = ms;
    let vise: Titre | null = null;
    for (const t of titres) {
      const D = -t.groupe.position.z - p;
      t.groupe.visible = D > 0.3 && D < 62;
      if (t.groupe.visible && D > 2.5 && (!vise || D < -vise.groupe.position.z - p)) vise = t;
    }
    if (calme) return;
    if (vise) { // curseur ramené dans les unités du titre
      const o = vise.groupe.position;
      oeil.setFromMatrixPosition(cam.matrixWorld);
      rayon.set(ecran.x, ecran.y, 0.5).unproject(cam).sub(oeil);
      const k = (o.z - oeil.z) / rayon.z;
      const x = (oeil.x + rayon.x * k - o.x) / vise.echelle, y = (oeil.y + rayon.y * k - o.y) / vise.echelle;
      const saut = cur.titre !== vise || !cur.avant || pointeur.neuf;
      cur.vx = saut ? 0 : lerp(cur.vx, borne((x - cur.x) / dt, -14, 14), 0.35);
      cur.vy = saut ? 0 : lerp(cur.vy, borne((y - cur.y) / dt, -14, 14), 0.35);
      cur.x = x; cur.y = y; cur.titre = vise; cur.avant = pointeur.present;
    } else cur.titre = null;
    for (const t of titres) {
      if (!t.groupe.visible) continue;
      for (const { maille, x0, y0, raideur, ecart: e, elan: v } of t.lettres) {
        const but = [0, 0, 0, 0, 0, 0, 0, 0, 0];
        if (tactile) { // sans curseur, c'est le défilement qui fait tanguer
          but[3] = -vitesse * (0.42 + 0.16 * Math.sin(x0 * 2.1 + y0));
          but[5] = vitesse * 0.13 * Math.sin(x0 * 1.7 + y0 * 3);
          but[7] = vitesse * 0.16;
        }
        const dx = x0 - cur.x, dy = y0 - cur.y;
        if (t === vise && pointeur.present) {
          const d = Math.hypot(dx, dy), f = Math.exp((-d * d) / 1.1);
          but[0] = dx * f * 0.3; but[1] = dy * f * 0.3; but[2] = -f * 0.32; // s'écarte et s'enfonce
          but[3] = -dy * f * 0.75; but[4] = dx * f * 0.85; // bascule sous le curseur
          but[6] = f * 0.05;
          v[0] += cur.vx * f * dt * 3.2; v[1] += cur.vy * f * dt * 3.2;
          v[5] += (cur.vx * dy - cur.vy * dx) * f * dt * 2.4;
          v[7] += cur.vx * f * dt * 5; v[8] += cur.vy * f * dt * 2.5;
        }
        if (t === vise && pointeur.choc) {
          const d = Math.hypot(dx, dy) + 0.15, f = Math.exp(-d * 0.75);
          v[0] += (dx / d) * f * 3; v[1] += (dy / d) * f * 3 + f * 1.2; v[2] -= f * 5;
          v[3] -= (dy / d) * f * 8; v[4] += (dx / d) * f * 8; v[6] -= f * 3.5;
        }
        for (let n = 0; n < 2; n++) for (let i = 0; i < 9; i++) {
          const pli = i > 5;
          v[i] += (((but[i] - e[i]) * raideur * (pli ? 1.5 : 1) - v[i] * (pli ? 7 : 8.5)) * dt) / 2;
          e[i] += (v[i] * dt) / 2;
        }
        maille.position.set(x0 + e[0], y0 + e[1], e[2]);
        maille.rotation.set(borne(e[3], -0.8, 0.8), borne(e[4], -0.8, 0.8), borne(e[5], -0.5, 0.5));
        const q = borne(e[6], -0.22, 0.22);
        maille.scale.set(1 - q * 0.7, 1 + q, 1);
        (maille.material.uniforms.uPli.value as THREE.Vector2).set(borne(e[7], -0.5, 0.5), borne(e[8], -0.35, 0.35));
      }
    }
  };
}
