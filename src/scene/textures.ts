import * as THREE from 'three';
import { borne } from './outils';

const FAMILLE = '"Figtree Variable"';
export const POLICES = [`900 100px ${FAMILLE}`, `700 100px ${FAMILLE}`];

const urls = import.meta.glob<string>('../assets/vol/*.webp', { eager: true, query: '?url', import: 'default' });
export const urlCapture = (nom: string) => urls[`../assets/vol/${nom}.webp`];
export const estPortrait = (nom: string) => /^fairlio-[1-9]|-m\d$/.test(nom);

/** Hauteur d'une capitale pour un corps de 300 px. */
export const CAPITALE = 222;
const CORPS = 300;
const regle = document.createElement('canvas').getContext('2d')!;
/** Largeur d'un texte en capitales grasses. L'espacement est ajouté à la main : Safari ignore letterSpacing sur un canvas. */
export const largeur = (texte: string, espace: number) => {
  regle.font = `900 ${CORPS}px ${FAMILLE}`;
  return regle.measureText(texte).width + espace * texte.length;
};

function tracer(mot: string, graisse: number, marge: number, largeurPx: number) {
  const canvas = document.createElement('canvas');
  const x = canvas.getContext('2d', { willReadFrequently: true })!;
  const police = `${graisse} ${CORPS}px ${FAMILLE}`;
  x.font = police;
  const L = x.measureText(mot).width + marge * 2;
  const H = CORPS * 0.74 + marge * 2;
  const k = largeurPx / L;
  canvas.width = Math.round(largeurPx);
  canvas.height = Math.round(H * k);
  x.scale(k, k);
  x.font = police;
  x.textAlign = 'center';
  x.fillStyle = '#fff';
  x.fillText(mot, L / 2, marge + CORPS * 0.74);
  return { canvas, proportion: canvas.width / canvas.height };
}

export function texturerMot(mot: string) {
  const { canvas, proportion } = tracer(mot, 700, 80, 900);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.colorSpace = THREE.SRGBColorSpace;
  return { texture, proportion };
}

/** Transformée de distance euclidienne exacte (Felzenszwalb), sur place. */
function distances(g: Float64Array, w: number, h: number) {
  const n = Math.max(w, h);
  const f = new Float64Array(n), v = new Uint16Array(n), z = new Float64Array(n + 1);
  const ligne = (o: number, pas: number, m: number) => {
    v[0] = 0; z[0] = -1e20; z[1] = 1e20; f[0] = g[o];
    for (let q = 1, k = 0, s = 0; q < m; q++) {
      f[q] = g[o + q * pas];
      const q2 = q * q;
      do {
        const r = v[k];
        s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2;
      } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    for (let q = 0, k = 0; q < m; q++) {
      while (z[k + 1] < q) k++;
      const r = v[k];
      g[o + q * pas] = f[r] + (q - r) * (q - r);
    }
  };
  for (let x = 0; x < w; x++) ligne(x, w, h);
  for (let y = 0; y < h; y++) ligne(y * w, 1, w);
}

/** Distance signée au bord (positive dans la forme), à partir d'une couverture de 0 à 1. */
function distanceSignee(couverture: (i: number) => number, w: number, h: number, decalage = 0) {
  const dehors = new Float64Array(w * h), dedans = new Float64Array(w * h), d = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const a = couverture(i);
    dehors[i] = a === 1 ? 0 : a === 0 ? 1e20 : Math.max(0, 0.5 - a) ** 2;
    dedans[i] = a === 1 ? 1e20 : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2;
  }
  distances(dehors, w, h);
  distances(dedans, w, h);
  for (let i = 0; i < w * h; i++) d[i] = decalage + Math.sqrt(dedans[i]) - Math.sqrt(dehors[i]);
  return d;
}

export interface Glyphe { texture: THREE.DataTexture; l: number; h: number }

/** Une capitale en champ de distance, aux angles arrondis. Tailles en hauteurs de capitale. */
export function sculpter(lettre: string): Glyphe {
  const l = largeur(lettre, 0) + 180;
  const { canvas, proportion } = tracer(lettre, 900, 90, Math.round(l * 1.15));
  const w = canvas.width, h = canvas.height;
  const px = canvas.getContext('2d')!.getImageData(0, 0, w, h).data;
  const brut = distanceSignee((i) => px[i * 4 + 3] / 255, w, h);
  // Angles arrondis : on rétrécit la lettre, puis on la regonfle
  const r = ((0.07 * CAPITALE) / l) * w;
  let d = distanceSignee((i) => borne(brut[i] - r + 0.5), w, h, r);
  // Trois passes de flou adoucissent l'arête au milieu des traits
  for (let passe = 0; passe < 3; passe++) {
    const e = d.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      e[i] = (d[i] * 4 + (d[i - 1] + d[i + 1] + d[i - w] + d[i + w]) * 2 + d[i - w - 1] + d[i - w + 1] + d[i + w - 1] + d[i + w + 1]) / 16;
    }
    d = e;
  }
  const demi = new Uint16Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) demi[(h - 1 - y) * w + x] = THREE.DataUtils.toHalfFloat(d[y * w + x] / w);
  const texture = new THREE.DataTexture(demi, w, h, THREE.RedFormat, THREE.HalfFloatType);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return { texture, l: l / CAPITALE, h: l / proportion / CAPITALE };
}

/** Charge une capture ; `fini` est appelé quand elle est prête à être dessinée. */
export function charger(nom: string, fini: () => void) {
  const texture = new THREE.Texture();
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const image = new Image();
  image.src = urlCapture(nom);
  image.decode().then(() => {
    texture.image = image;
    texture.needsUpdate = true;
    fini();
  }).catch(() => { /* capture absente : le cadre reste invisible */ });
  return texture;
}
