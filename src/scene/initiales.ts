import * as THREE from 'three';
import type { Monde } from '../data/mondes';
import { animerLettres, creerTitres, type Uniformes } from './lettres';
import { borne, lerp } from './outils';
import { suivrePointeur } from './pointeur';
import { BULLE, CIEL, COPIE, PLEIN_ECRAN, sommet } from './shaders';
import { CAPITALE, POLICES } from './textures';

interface Options {
  monde: Monde;
  texte: string;
  /** Bloc vide de la page, à la place duquel les lettres s'affichent. */
  place: HTMLElement;
  calme: boolean;
  signal: AbortSignal;
}

const DISTANCE = 14, ANGLE = 30;
/** Sphères : couleur, rayon, position (x, y, z), en fraction de la place donnée dans la page. */
const BULLES = [
  ['#ff5c6c', 0.25, -0.33, 0.24, -0.55],
  ['#fff2bd', 0.2, 0.36, -0.28, -0.35],
  ['#7d95ff', 0.14, 0.33, 0.36, -0.7],
  ['#ff9a3d', 0.075, -0.2, -0.37, -0.2],
] as const;

/** Quelques lettres de verre posées dans une page, qui réagissent au curseur comme les titres de l'accueil. */
export async function poserInitiales(hote: HTMLElement, { monde, texte, place, calme, signal }: Options): Promise<() => void> {
  await Promise.all(POLICES.map((p) => document.fonts.load(p, texte)));
  signal.throwIfAborted();

  const canvas = document.createElement('canvas');
  const rendu = new THREE.WebGLRenderer({ canvas, antialias: false });
  rendu.autoClear = false;
  hote.append(canvas);

  const scene = new THREE.Scene(), decor = new THREE.Group(), cam = new THREE.PerspectiveCamera(ANGLE, 1, 0.1, 60);
  scene.add(decor);
  const passe = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  const uT = { value: 0 }, uRes = { value: new THREE.Vector2() }, uProj = { value: new THREE.Vector2() };
  const communs: Uniformes = { uVit: { value: 0 }, uT, uRes, uProj, uHaut: { value: new THREE.Color(monde.haut) }, uBas: { value: new THREE.Color(monde.bas) }, uScene: { value: passe.texture } };

  const titre = creerTitres(scene, new THREE.PlaneGeometry(1, 1, 30, 4), communs)([texte], monde, -DISTANCE);
  const boule = new THREE.SphereGeometry(1, 64, 48);
  const bulles = BULLES.map(([couleur, rayon, x, y, z]) => {
    const c = new THREE.Color(couleur);
    const maille = new THREE.Mesh(boule, new THREE.ShaderMaterial({
      vertexShader: sommet(''), fragmentShader: BULLE, transparent: true, depthWrite: false, depthTest: false,
      uniforms: { ...communs, uC: { value: c }, uD: { value: c.clone().lerp(new THREE.Color(monde.bas), 0.62) } },
    }));
    maille.renderOrder = z;
    maille.scale.setScalar(rayon);
    maille.position.set(x, y, z);
    decor.add(maille);
    return { maille, y };
  });
  decor.position.z = -DISTANCE;

  const pleinEcran = (fragmentShader: string) => {
    const s = new THREE.Scene(), o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: communs, vertexShader: PLEIN_ECRAN, fragmentShader }));
    o.frustumCulled = false;
    s.add(o);
    return s;
  };
  const ciel = pleinEcran(CIEL), copie = pleinEcran(COPIE);

  let w = 1, h = 1, unite = 1, x0 = 0, y0 = 0, demi = 0, sale = true;
  function placer() {
    w = canvas.clientWidth || innerWidth;
    h = canvas.clientHeight || innerHeight;
    rendu.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    rendu.setSize(w, h, false);
    rendu.getDrawingBufferSize(uRes.value);
    passe.setSize(uRes.value.x, uRes.value.y);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    const t = Math.tan((ANGLE * Math.PI) / 360);
    uProj.value.set(0.5 / (t * cam.aspect), 0.5 / t);
    unite = (2 * t * DISTANCE) / h;

    const r = place.getBoundingClientRect(), L = r.width * unite;
    x0 = (r.left + r.width / 2 - w / 2) * unite;
    y0 = (h / 2 - (r.top + scrollY + r.height / 2)) * unite;
    demi = r.height;
    titre.echelle = ((L * 1.2) / titre.L) * CAPITALE;
    titre.groupe.scale.setScalar(titre.echelle);
    decor.scale.setScalar(Math.min(r.width, r.height) * unite);
    sale = true;
  }

  const tactile = matchMedia('(pointer: coarse)').matches;
  const pointeur = suivrePointeur(calme, () => ({ w, h }), signal);
  const lettres = animerLettres([titre], cam, pointeur, tactile, calme);
  let avant = scrollY, v = 0;
  const visible = (y: number) => y0 / unite + y < h / 2 + demi; // le bas des lettres est encore dans l'écran

  function dessiner(ms: number) {
    const y = scrollY, bouge = y !== avant;
    v = lerp(v, borne((y - avant) / 60, -1.4, 1.4), 0.09);
    // Une fois les lettres sorties de l'écran, il ne reste que le ciel : on arrête de dessiner
    const vu = visible(y), avantVu = visible(avant);
    avant = y;
    if (!sale && ((!vu && !avantVu) || (calme && !bouge))) return;
    sale = false;

    uT.value = calme ? 0 : ms / 1000;
    const cy = y0 + y * unite;
    titre.groupe.position.set(x0, cy, -DISTANCE);
    decor.position.set(x0, cy, -DISTANCE);
    for (const [i, b] of bulles.entries()) b.maille.position.y = b.y + Math.sin(uT.value * 0.6 + i * 2) * 0.022;
    lettres(0, v);
    pointeur.neuf = pointeur.choc = false;

    cam.layers.set(0);
    rendu.setRenderTarget(passe);
    rendu.clear();
    rendu.render(ciel, cam);
    rendu.render(scene, cam);
    rendu.setRenderTarget(null);
    rendu.clear();
    rendu.render(copie, cam);
    cam.layers.set(2);
    rendu.render(scene, cam);
  }

  placer();
  const taille = new ResizeObserver(placer);
  taille.observe(canvas);
  taille.observe(place);
  rendu.setAnimationLoop(dessiner);

  return () => {
    rendu.setAnimationLoop(null);
    taille.disconnect();
    passe.dispose();
    rendu.dispose();
    rendu.forceContextLoss();
    canvas.remove();
  };
}
