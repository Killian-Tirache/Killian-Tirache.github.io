import Lenis from 'lenis';
import * as THREE from 'three';
import type { Monde } from '../data/mondes';
import { animerLettres, creerTitres, type Titre, type Uniformes } from './lettres';
import { borne, doux, lerp, suite } from './outils';
import { animerPastilles, creerPastille, type Pastille } from './pastilles';
import { suivrePointeur } from './pointeur';
import { BULLE, CIEL, COPIE, COURBE, IMAGE, MOT, PLAQUE, PLEIN_ECRAN, PORTEE, sommet } from './shaders';
import { CAPITALE, POLICES, charger, estPortrait, texturerMot } from './textures';

export interface Vol {
  /** Va jusqu'à un monde ; sans animation si `direct`. */
  aller(id: string, direct?: boolean): void;
  /** Avancement dans le vol : 0 au départ, un peu plus de 1 tout en bas de la page. */
  avancement(): number;
  reprendre(avancement: number): void;
  arreter(): void;
}
interface Options {
  mondes: Monde[];
  /** Bloc vide qui donne sa hauteur à la page. */
  piste: HTMLElement;
  /** Bloc de contact, à la suite de la piste : il monte par-dessus la fin du vol. */
  arrivee: HTMLElement;
  calme: boolean;
  signal: AbortSignal;
  surMonde(index: number): void;
}
interface Etape { m: Monde; z0: number; longueur: number; titre: string[]; images: string[] }
interface Cadre { groupe: THREE.Group; premier: boolean; portrait: boolean; cote: number; x: number; y: number; ry: number; rz: number }
interface Bulle { maille: THREE.Mesh; x: number; y: number; phase: number }

const FIN = 10; // la caméra s'arrête un peu avant le bout du dernier monde

/** Installe la scène dans `hote` et relie le défilement de la page au vol de la caméra. */
export async function decoller(hote: HTMLElement, { mondes, piste, arrivee, calme, signal, surMonde }: Options): Promise<Vol> {
  await Promise.all(POLICES.map((p) => document.fonts.load(p, 'KTéà')));
  signal.throwIfAborted();

  const debout = innerWidth < innerHeight;
  const tactile = debout || matchMedia('(pointer: coarse)').matches;
  let z = 0;
  const etapes: Etape[] = mondes.map((m) => {
    const images = (debout && m.imagesDebout) || m.images || [];
    const etape = { m, z0: z, longueur: m.longueur ?? 34 + images.length * 11, titre: (debout && m.titreDebout) || m.titre, images };
    z += etape.longueur;
    return etape;
  });
  const total = z, dernier = etapes[etapes.length - 1];

  const canvas = document.createElement('canvas');
  const rendu = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  rendu.autoClear = false;
  hote.append(canvas);

  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, 0.1, 160), pivot = new THREE.Group();
  pivot.add(cam);
  scene.add(pivot);
  const passe = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  const uVit = { value: 0 }, uT = { value: 0 }, uRes = { value: new THREE.Vector2() }, uProj = { value: new THREE.Vector2() };
  const uHaut = { value: new THREE.Color(mondes[0].haut) }, uBas = { value: new THREE.Color(mondes[0].bas) };
  const communs: Uniformes = { uVit, uT, uRes, uProj, uHaut, uBas, uScene: { value: passe.texture } };

  /* ---------- Décor ----------
     Calque 0 : ce que le verre déforme. Calque 1 : captures, dessinées nettes par-dessus. Calque 2 : le verre. */
  let sale = true;
  const alea = suite(11), titres: Titre[] = [], cadres: Cadre[] = [], pastilles: Pastille[] = [], bulles: Bulle[] = [];
  const plan = new THREE.PlaneGeometry(1, 1, 30, 4), boule = new THREE.SphereGeometry(1, 64, 48);
  const matiere = (vertexShader: string, fragmentShader: string, uniforms: Uniformes, side: THREE.Side = THREE.DoubleSide) =>
    new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...communs, ...uniforms }, transparent: true, depthWrite: false, depthTest: false, side });
  const poser = (geometrie: THREE.BufferGeometry, m: THREE.Material, calque: number, ordre: number) => {
    const o = new THREE.Mesh(geometrie, m);
    o.layers.set(calque);
    o.renderOrder = ordre;
    return o;
  };
  const ajouterBulle = (couleur: string, bas: string, rayon: number, zb: number, x: number, y: number, phase: number) => {
    const c = new THREE.Color(couleur);
    const maille = poser(boule, matiere(sommet(''), BULLE, { uC: { value: c }, uD: { value: c.clone().lerp(new THREE.Color(bas), 0.62) } }, THREE.FrontSide), 0, zb);
    maille.position.z = zb;
    maille.scale.setScalar(rayon);
    scene.add(maille);
    bulles.push({ maille, x, y, phase });
  };
  const creerTitre = creerTitres(scene, plan, communs);

  etapes.forEach(({ m, z0, longueur, titre, images }, im) => {
    const n = m.bulles.length;
    if (titre.length) {
      titres.push(creerTitre(titre, m, -(z0 + 13)));
      ajouterBulle(m.bulles[0], m.bas, 2.4, -(z0 + 20), -6.6, 3.4, -6.6);
      ajouterBulle(m.bulles[1], m.bas, 2.7, -(z0 + 22), 6.4, -1.2, 6.4);
      ajouterBulle(m.bulles[n > 3 ? 2 : 0], m.bas, 0.9, -(z0 + 17), 1.2, -3.1, 1.2);
    }
    // Autour du chemin, jamais dessus
    const nb = Math.round(longueur / 15);
    for (let i = 0; i < nb; i++) {
      const a = i * 2.399 + im * 1.1, r = 1.1 + alea() * 2.7;
      ajouterBulle(m.bulles[i % n], m.bas, r, -(z0 + 27 + i * ((longueur - 24) / nb)), Math.cos(a) * (r + 3.4), Math.sin(a) * (r + 1.7), a);
    }
    images.forEach((nom, i) => {
      const portrait = estPortrait(nom), premier = i === 0, proportion = portrait ? 640 / 1387 : 16 / 9;
      const h = premier ? 7 : portrait ? 7.4 : 5.2, l = h * proportion, zc = -(z0 + 34 + i * 11), bord = 1.4, cote = i % 2 ? 1 : -1;
      const uPret = { value: 0 };
      const texture = charger(nom, () => { uPret.value = 1; sale = true; });
      const dos = poser(plan, matiere(sommet(COURBE), PORTEE, { uB: { value: new THREE.Vector2(l / 2, h / 2) }, uC: { value: new THREE.Color(m.halo ?? m.ombre) }, uPret }), 0, zc);
      const image = poser(plan, matiere(sommet(COURBE), IMAGE, { uTex: { value: texture }, uAR: { value: proportion }, uPret }), 1, zc + 0.1);
      dos.scale.set(l + 2 * bord, h + 2 * bord, 1);
      dos.position.y = -0.4;
      image.scale.set(l, h, 1);
      image.position.z = 0.06;
      const groupe = new THREE.Group();
      groupe.add(dos, image);
      groupe.position.z = zc;
      scene.add(groupe);
      cadres.push(premier
        ? { groupe, premier, portrait, cote, x: 0, y: 0.3, ry: 0, rz: 0 }
        : { groupe, premier, portrait, cote, x: cote * (portrait ? 4.2 : 5.7), y: ((i % 3) - 1) * 1.4, ry: -cote * 0.42, rz: cote * (0.015 + 0.02 * (i % 3)) });
    });
    m.mots?.forEach((mot, i) => {
      const { texture, proportion } = texturerMot(mot);
      const h = 1.7 + alea() * 0.7, l = h * proportion, H = h * 1.15, L = l + H * 0.12, zm = -(z0 + 33 + i * 4.6), uPli = { value: 0 };
      const dos = poser(plan, matiere(sommet(COURBE), PLAQUE, { uB: { value: new THREE.Vector2(L / 2, H / 2) }, uRay: { value: H / 2 }, uVit: uPli }), 2, zm);
      const texte = poser(plan, matiere(sommet(COURBE), MOT, { uTex: { value: texture }, uC: { value: new THREE.Color('#ffffff') }, uVit: uPli }), 2, zm + 0.1);
      dos.scale.set(L, H, 1);
      texte.scale.set(l, h, 1);
      texte.position.z = 0.05;
      const groupe = new THREE.Group();
      groupe.add(dos, texte);
      scene.add(groupe);
      const a = i * 2.4 + 0.5, r = 3.7 + (i % 3) * 1.1;
      pastilles.push(creerPastille(groupe, Math.cos(a) * r * 1.5, Math.sin(a) * r * 0.8, zm, L, H, uPli));
    });
  });

  const pleinEcran = (fragmentShader: string) => {
    const s = new THREE.Scene();
    const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: communs, vertexShader: PLEIN_ECRAN, fragmentShader }));
    o.frustumCulled = false;
    s.add(o);
    return s;
  };
  const ciel = pleinEcran(CIEL), copie = pleinEcran(COPIE);

  /* ---------- Mise en page ---------- */
  let ratio = Math.min(devicePixelRatio, 1.5), w = 1, h = 1, course = 1, entree = 1;
  function placer() {
    // Le canvas mesure 100lvh : la barre d'adresse des téléphones peut aller et venir sans rien redimensionner
    w = canvas.clientWidth || innerWidth;
    h = canvas.clientHeight || innerHeight;
    const ar = w / h, mobile = ar < 1, couche = !mobile && h < 480;
    rendu.setPixelRatio(ratio);
    rendu.setSize(w, h, false);
    cam.aspect = ar;
    cam.fov = mobile ? 74 : 50;
    cam.updateProjectionMatrix();
    rendu.getDrawingBufferSize(uRes.value);
    passe.setSize(uRes.value.x, uRes.value.y);
    const t = Math.tan((cam.fov * Math.PI) / 360), vue = 2 * t * 13 * ar;
    uProj.value.set(0.5 / (t * ar), 0.5 / t);
    course = total * Math.max(18, h * 0.032) - h * 0.5;
    entree = ((dernier.z0 + 3) / (total - FIN)) * course; // défilement où le bloc de contact entre en bas de l'écran
    piste.style.height = `${entree + h}px`;

    for (const titre of titres) {
      const r = titre.L / titre.H;
      const L = mobile ? (vue * 0.82 * titre.L) / (titre.L - 140) : Math.min(vue * (r > 3 ? 0.72 : 0.8), 7.4 * r) * (couche ? 0.64 : 1);
      titre.echelle = (L / titre.L) * CAPITALE;
      titre.groupe.scale.setScalar(titre.echelle);
      titre.groupe.position.x = mobile ? 0 : couche ? 3.6 : r > 3 ? -1 : -0.5; // téléphone couché : à droite du cartel
      titre.groupe.position.y = mobile ? 2.1 : 1.6;
    }
    for (const c of cadres) {
      if (mobile) {
        c.groupe.position.x = c.premier ? 0 : c.cote * (c.portrait ? 0.85 : 0.4);
        c.groupe.position.y = 1.15 + c.y * 0.25;
        c.groupe.rotation.set(0, c.ry * 0.4, c.rz);
        c.groupe.scale.setScalar(c.premier ? 0.64 : 0.6);
      } else {
        c.groupe.position.x = c.x;
        c.groupe.position.y = c.y;
        c.groupe.rotation.set(0, c.ry, c.rz);
        c.groupe.scale.setScalar(1);
      }
    }
    for (const c of pastilles) {
      c.x0 = c.x * (mobile ? 0.38 : 1);
      c.y0 = c.y * (mobile ? 1.4 : 1);
      c.echelle = mobile ? 0.6 : 1;
    }
    for (const b of bulles) b.maille.position.x = b.x * (mobile ? 0.55 : 1);
    lenis?.resize();
    sale = true;
  }

  /* ---------- Vol ---------- */
  const lenis = calme ? null : new Lenis({ lerp: 0.09 });
  const defilement = () => (lenis ? lenis.animatedScroll : scrollY);
  const pointeur = suivrePointeur(calme, () => ({ w, h }), signal);
  const lettres = animerLettres(titres, cam, pointeur, tactile, calme), competences = animerPastilles(pastilles, cam, pointeur, tactile, calme);
  const souris = { x: 0, y: 0, cx: 0, cy: 0 };
  if (!calme) addEventListener('pointermove', (e) => { souris.cx = e.clientX / w - 0.5; souris.cy = e.clientY / h - 0.5; }, { passive: true, signal });
  const k1 = new THREE.Color(), k2 = new THREE.Color();
  let actif = -1, v = 0, avant = 0, lent = 0, y0 = -1;

  function dessiner(ms: number) {
    lenis?.raf(ms);
    const y = defilement();
    // Mouvement réduit : on ne redessine que si la page a bougé
    if (calme && !sale && y === y0) return;
    y0 = y;
    sale = false;

    // Si la machine peine, la définition baisse par paliers ; un téléphone reste net
    const dt = ms - avant, plancher = w < h ? 1.25 : 0.75;
    avant = ms;
    lent = dt > 24 && dt < 90 ? lent + 1 : Math.max(0, lent - 2);
    if (!calme && lent > 50 && ratio > plancher) { ratio = Math.max(plancher, ratio * 0.8); lent = 0; placer(); }

    // La caméra finit sa course pendant que le bloc de contact monte
    const p = y < entree ? Math.max(0, y / course) * (total - FIN) : lerp(dernier.z0 + 3, total - FIN, borne((y - entree) / hauteurArrivee));
    const etroit = borne(cam.aspect / 1.5, 0.34, 1);
    v = lerp(v, borne((lenis?.velocity ?? 0) / 60, -1.4, 1.4), 0.09);
    uVit.value = v;
    uT.value = calme ? 0 : ms / 1000;
    souris.x = lerp(souris.x, souris.cx, 0.05);
    souris.y = lerp(souris.y, souris.cy, 0.05);
    pivot.position.set(Math.sin(p * 0.045) * 0.9 * etroit, Math.sin(p * 0.03) * 0.4, -p);
    cam.position.set(souris.x * 1.3, -souris.y * 0.9, 0);
    cam.rotation.set(-souris.y * 0.03, -souris.x * 0.05, calme ? 0 : Math.sin(p * 0.04) * 0.035 - v * 0.03);

    const n = Math.max(0, etapes.findLastIndex((e) => p >= e.z0 - 4.5));
    if (n !== actif) surMonde((actif = n));

    // Le ciel glisse vers les couleurs du monde suivant avant d'y entrer
    const i = Math.max(0, etapes.findLastIndex((e) => p >= e.z0 - 14));
    const ici = etapes[i], la = etapes[Math.max(0, i - 1)].m, k = i ? doux(borne((p - ici.z0 + 14) / 13)) : 1;
    uHaut.value.set(la.haut).lerp(k1.set(ici.m.haut), k);
    uBas.value.set(la.bas).lerp(k2.set(ici.m.bas), k);
    for (const b of bulles) b.maille.position.y = b.y + Math.sin(uT.value * 0.5 + b.phase) * 0.35;
    lettres(p, v);
    competences(p, v);
    pointeur.neuf = pointeur.choc = false;

    cam.layers.set(0);
    cam.layers.enable(1);
    rendu.setRenderTarget(passe);
    rendu.clear();
    rendu.render(ciel, cam);
    rendu.render(scene, cam);
    rendu.setRenderTarget(null);
    rendu.clear();
    cam.layers.enableAll();
    rendu.render(copie, cam);
    cam.layers.set(2);
    cam.layers.enable(1);
    rendu.render(scene, cam);
  }

  placer();
  let hauteurArrivee = arrivee.offsetHeight;
  const taille = new ResizeObserver(() => {
    hauteurArrivee = arrivee.offsetHeight;
    if (canvas.clientWidth !== w || canvas.clientHeight !== h) placer();
  });
  taille.observe(canvas);
  taille.observe(arrivee);
  rendu.setAnimationLoop(dessiner);

  const defiler = (y: number, direct: boolean) => {
    if (lenis) lenis.scrollTo(y, { immediate: direct, force: true, duration: 1.6 });
    else scrollTo(0, y);
  };
  return {
    aller(id, direct = false) {
      const e = etapes.find((x) => x.m.id === id);
      if (e) defiler(e === dernier ? entree + h : (e.z0 / (total - FIN)) * course, direct);
    },
    avancement: () => defilement() / course,
    reprendre: (a) => defiler(a * course, true),
    arreter() {
      rendu.setAnimationLoop(null);
      taille.disconnect();
      lenis?.destroy();
      passe.dispose();
      rendu.dispose();
      rendu.forceContextLoss();
      canvas.remove();
      piste.style.height = '';
    },
  };
}
