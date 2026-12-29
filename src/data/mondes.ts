/** Un monde = une étape du vol sur l'accueil, et la palette de la page qui lui correspond. */
export interface Palette {
  /** Ciel : haut et bas du dégradé. */
  haut: string;
  bas: string;
  /** Teinte des panneaux de verre, texte, texte des boutons, ombre portée. */
  fond: string;
  encre: string;
  sur: string;
  ombre: string;
  /** Verre des grandes lettres : teinte, lueur des bords, opacité. */
  lettre: string;
  lueur: string;
  corps?: number;
  /** Sphères du décor. */
  bulles: string[];
  /** Densité du verre des panneaux, quand des sphères claires passent derrière un texte clair. */
  teinte?: string;
  /** Bas du dégradé sur les pages intérieures, plus dense pour les longs textes. */
  basPage?: string;
  /** Lueur derrière les captures, à la place de l'ombre (mondes sombres). */
  halo?: string;
}

export interface Monde extends Palette {
  id: string;
  nom: string;
  titre: string[];
  /** Découpage du titre sur un écran vertical, pour qu'il reste grand. */
  titreDebout?: string[];
  images?: string[];
  imagesDebout?: string[];
  mots?: string[];
  /** Longueur du monde en unités 3D ; déduite du nombre d'images par défaut. */
  longueur?: number;
  texte?: string;
  /** Bouton principal du cartel. */
  lien?: { url: string; libelle: string };
  /** Lien discret, à la suite du texte. */
  second?: { url: string; libelle: string };
}

const JAUNE: Palette = {
  haut: '#ffd84a', bas: '#ff7d2e', bulles: ['#ff5c6c', '#fff2bd', '#7d95ff'],
  fond: '#ffc24a', encre: '#1c1206', sur: '#ffffff', ombre: '#7a3300', lettre: '#8f0f3e', lueur: '#ff4a5e',
};

export const LINKEDIN = 'https://www.linkedin.com/in/killian-tirache';

export const MONDES: Monde[] = [
  {
    ...JAUNE,
    id: 'accueil', nom: 'Accueil', titre: ['KILLIAN', 'TIRACHE'], longueur: 44,
    texte: 'Killian Tirache, à Bordeaux. Quand j’ai une idée, je la mène jusqu’à la mise en ligne. En voici trois.',
    lien: { url: '/#under-the-deep', libelle: 'Voir les projets' },
  },
  {
    haut: '#052a38', bas: '#0e7d86', bulles: ['#0b6f86', '#0a1b4d', '#16a596'],
    fond: '#07414c', encre: '#fbf1d6', sur: '#07323b', ombre: '#00161d', lettre: '#f6efdc', lueur: '#7fe6dc', corps: 0.52, basPage: '#0a626b',
    id: 'under-the-deep', nom: 'Under the Deep', titre: ['UNDER', 'THE DEEP'], titreDebout: ['UNDER', 'THE', 'DEEP'],
    images: ['utd-1', 'utd-2', 'utd-3', 'utd-4', 'utd-5', 'utd-6'],
    imagesDebout: ['utd-m1', 'utd-m2', 'utd-4', 'utd-m3', 'utd-3', 'utd-m4'],
    texte: 'MMORPG idle jouable dans le navigateur : huit zones, des combats de groupe en temps réel et un serveur qui valide chaque action.',
    lien: { url: '/projects/1/', libelle: 'Lire la fiche' },
    second: { url: 'https://under-the-deep.tech', libelle: 'Voir le jeu' },
  },
  {
    haut: '#120d0b', bas: '#6e240d', bulles: ['#e0263a', '#ffc247', '#fff0dc', '#f4643c'],
    fond: '#2a1510', encre: '#fff4ea', sur: '#1c0d08', ombre: '#050302', halo: '#e2501f', teinte: '72%', lettre: '#fa5a24', lueur: '#ffb54a', corps: 0.62,
    id: 'fushinote', nom: 'FushiNote', titre: ['FUSHI', 'NOTE'],
    images: ['fushi-1', 'fushi-2', 'fushi-3', 'fushi-4', 'fushi-5'],
    imagesDebout: ['fushi-m1', 'fushi-1', 'fushi-m2', 'fushi-m3', 'fushi-m4'],
    texte: 'Suivi d’animés et de mangas, installable comme une application. Une affiche par œuvre, tout le reste rangé dessous.',
    lien: { url: '/projects/2/', libelle: 'Lire la fiche' },
    second: { url: 'https://fushinote.com', libelle: 'Voir le site' },
  },
  {
    haut: '#cdf5d8', bas: '#58c79b', bulles: ['#fff4a8', '#7db8ff', '#3fae88'],
    fond: '#a5e6c0', encre: '#06251a', sur: '#ffffff', ombre: '#0a4a35', lettre: '#06604a', lueur: '#3fe0a6',
    id: 'fairlio', nom: 'Fairlio', titre: ['FAIRLIO'],
    images: ['fairlio-0', 'fairlio-1', 'fairlio-2', 'fairlio-3', 'fairlio-4', 'fairlio-5'],
    imagesDebout: ['fairlio-1', 'fairlio-2', 'fairlio-3', 'fairlio-4', 'fairlio-5'],
    texte: 'Les finances partagées d’un foyer : combien chacun verse ce mois-ci, et pourquoi ce montant.',
    lien: { url: '/projects/3/', libelle: 'Lire la fiche' },
    second: { url: 'https://fairlio.fr', libelle: 'Voir le site' },
  },
  {
    haut: '#1d0c86', bas: '#5a37f2', bulles: ['#0a0540', '#7a3cf0', '#2f6cf0'],
    fond: '#2c179f', encre: '#ffffff', sur: '#1d0c86', ombre: '#08022e', lettre: '#ffffff', lueur: '#a99bff', corps: 0.52,
    id: 'competences', nom: 'Compétences', titre: ['DE BOUT', 'EN BOUT'], longueur: 100,
    mots: ['TypeScript', 'React 19', 'Next.js', 'Node.js', 'Fastify', 'PostgreSQL', 'Drizzle', 'WebSocket', 'Docker', 'Caddy', 'Zod', 'Vitest', 'GitHub Actions', 'MongoDB'],
    texte: 'TypeScript d’un bout à l’autre : l’interface, l’API, la base de données et la mise en production.',
    second: { url: '/about/', libelle: 'Voir le détail' },
  },
  { ...JAUNE, id: 'contact', nom: 'Contact', titre: [], longueur: 30 },
];

export const mondeDe = (id: string) => MONDES.find((m) => m.id === id) ?? MONDES[0];

/** Applique une palette à toute la page (variables CSS et barre du navigateur mobile). */
export function peindre(p: Palette) {
  const style = document.documentElement.style;
  for (const cle of ['haut', 'bas', 'fond', 'encre', 'sur', 'ombre', 'lettre'] as const) style.setProperty(`--${cle}`, p[cle]);
  if (p.teinte) style.setProperty('--teinte', p.teinte);
  else style.removeProperty('--teinte');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.fond);
}
