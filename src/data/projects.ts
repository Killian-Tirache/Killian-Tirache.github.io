import underTheDeepCover from '../assets/projects/under-the-deep/cover.webp';
import underTheDeepLegende from '../assets/projects/under-the-deep/legende.webp';
import underTheDeepZones from '../assets/projects/under-the-deep/zones.webp';
import underTheDeepElements from '../assets/projects/under-the-deep/elements.webp';
import underTheDeepExpedition from '../assets/projects/under-the-deep/expedition.webp';
import underTheDeepJeuExplorateur from '../assets/projects/under-the-deep/jeu-explorateur.webp';
import underTheDeepJeuCombat from '../assets/projects/under-the-deep/jeu-combat.webp';
import underTheDeepJeuZone from '../assets/projects/under-the-deep/jeu-zone.webp';
import underTheDeepJeuInventaire from '../assets/projects/under-the-deep/jeu-inventaire.webp';
import underTheDeepJeuPersonnage from '../assets/projects/under-the-deep/jeu-personnage.webp';
import underTheDeepJeuSorts from '../assets/projects/under-the-deep/jeu-sorts.webp';
import underTheDeepJeuArtisanat from '../assets/projects/under-the-deep/jeu-artisanat.webp';
import underTheDeepJeuLegendaires from '../assets/projects/under-the-deep/jeu-legendaires.webp';
import fushiNoteCover from '../assets/projects/fushinote/cover.webp';
import fushiNoteCollections from '../assets/projects/fushinote/collections.webp';
import fushiNoteLecture from '../assets/projects/fushinote/lecture.webp';
import fushiNoteAujourdhui from '../assets/projects/fushinote/app-aujourdhui.webp';
import fushiNoteBibliotheque from '../assets/projects/fushinote/app-bibliotheque.webp';
import fushiNoteCollection from '../assets/projects/fushinote/app-collection.webp';
import fushiNotePlanningApp from '../assets/projects/fushinote/app-planning.webp';
import fushiNoteStatistiques from '../assets/projects/fushinote/app-statistiques.webp';
import fairlioCover from '../assets/projects/fairlio/cover.webp';
import fairlioMobProbleme from '../assets/projects/fairlio/mob-probleme.webp';
import fairlioMobCle from '../assets/projects/fairlio/mob-cle.webp';
import fairlioMobAccueil from '../assets/projects/fairlio/mob-accueil.webp';
import fairlioMobMois from '../assets/projects/fairlio/mob-mois.webp';
import fairlioMobMembres from '../assets/projects/fairlio/mob-membres.webp';
import fairlioMobSolde from '../assets/projects/fairlio/mob-solde.webp';
import ticketingCover from '../assets/projects/ticketing/cover.png';
import ticketingTickets from '../assets/projects/ticketing/tickets.png';
import ticketingTicketDetail from '../assets/projects/ticketing/ticket-detail.png';
import ticketingChat from '../assets/projects/ticketing/chat.png';

export interface IProjectLink {
  label: string;
  url: string;
  primary?: boolean;
}

export interface IProjectShot {
  src: string;
  caption: string;
  /** Dimensions intrinsèques du fichier, pour réserver sa place avant son chargement. */
  width: number;
  height: number;
  /** Capture au format téléphone : affichée plus étroite dans la galerie. */
  portrait?: boolean;
}

export interface IProject {
  id: number;
  title: string;
  /** Phrase courte affichée sous le titre, dans la liste et sur la fiche. */
  tagline: string;
  image: string;
  /** Dimensions intrinsèques de l’image de couverture. */
  imageWidth: number;
  imageHeight: number;
  category: string;
  description: string;
  technologies: string[];
  /** Informations complémentaires affichées sur les fiches détaillées. */
  year?: string;
  role?: string;
  status?: string;
  context?: string[];
  stats?: { value: string; label: string }[];
  highlights?: { title: string; text: string }[];
  gallery?: IProjectShot[];
  links?: IProjectLink[];
  /** Précision affichée sous les liens (dépôt privé, accès sur demande…). */
  linksNote?: string;
  featured?: boolean;
}

export const projectsData: IProject[] = [
  {
    id: 1,
    title: 'Under the Deep',
    tagline: 'MMORPG idle jouable dans le navigateur',
    image: underTheDeepCover,
    imageWidth: 1600,
    imageHeight: 900,
    category: 'jeu',
    year: 'Depuis mai 2026',
    role: 'Conception et développement complets (jeu, back-end, front-end, infra)',
    status: 'En ligne sur under-the-deep.tech — en développement, testé par playtests',
    description:
      "Under the Deep est un MMORPG idle en monde fantasy : on descend dans un gouffre de huit zones élémentaires, on récolte, on craft, on combat en temps réel et on progresse même hors ligne. Tout le jeu tourne dans le navigateur, sans installation.",
    context: [
      "Le projet est parti d’une envie simple : retrouver la boucle des jeux idle que j’aime, mais avec un vrai monde partagé et une progression qui tient sur la durée. J’ai tout construit moi-même, du modèle de données au design de la page d’accueil.",
      "L’intérêt technique est là : un serveur qui fait autorité sur toutes les actions, des timers persistés en base et restaurés après un redémarrage, et un WebSocket qui pousse l’état du combat aux joueurs d’un même groupe en temps réel.",
    ],
    stats: [
      { value: '32', label: 'modules métier côté serveur' },
      { value: '8', label: 'zones élémentaires' },
      { value: '~570', label: 'fichiers TypeScript' },
      { value: '42', label: 'suites de tests back-end' },
    ],
    highlights: [
      {
        title: 'Un serveur qui fait autorité',
        text: "Récolte, craft, combats de groupe : chaque action est validée et exécutée côté serveur. Les états et les timers sont persistés en PostgreSQL puis restaurés au redémarrage, pour qu’une coupure ne coûte jamais la progression d’un joueur.",
      },
      {
        title: 'Temps réel en WebSocket',
        text: "Combats de groupe, présence en ligne, chat multi-canaux et recherche de raid passent par un WebSocket natif Fastify, avec un état de combat diffusé à tous les membres du groupe.",
      },
      {
        title: 'Un système de combat élémentaire',
        text: "Huit éléments, une roue de forces et faiblesses, deux gantelets à combiner et six sorts à assembler : la maîtrise se joue dans la construction du build, pas dans le clic.",
      },
      {
        title: 'Déployé comme un vrai service',
        text: "Monorepo TypeScript, Docker Compose, Nginx en développement, Caddy et HTTPS automatique en production, sauvegardes PostgreSQL quotidiennes et intégration continue GitHub Actions.",
      },
    ],
    gallery: [
      {
        src: underTheDeepJeuExplorateur,
        width: 1600,
        height: 900,
        caption:
          "Le choix de l’explorateur : portrait peint, élément de gantelet et guilde, devant le gouffre.",
      },
      {
        src: underTheDeepJeuCombat,
        width: 1600,
        height: 900,
        caption:
          "La sélection des cibles d’une zone : chaque créature est illustrée et porte son niveau.",
      },
      {
        src: underTheDeepJeuZone,
        width: 1600,
        height: 900,
        caption:
          "La carte de récolte du Berceau du Feu, ses gisements posés sur l’illustration de la zone.",
      },
      {
        src: underTheDeepJeuInventaire,
        width: 1600,
        height: 900,
        caption:
          "L’inventaire : 275 emplacements, onglets configurables et fiche d’objet à droite.",
      },
      {
        src: underTheDeepJeuPersonnage,
        width: 1600,
        height: 900,
        caption:
          "La fiche de personnage : équipement, attributs et radar des résistances élémentaires.",
      },
      {
        src: underTheDeepJeuSorts,
        width: 1600,
        height: 900,
        caption:
          "La configuration de sorts : six emplacements à composer entre deux écoles élémentaires.",
      },
      {
        src: underTheDeepJeuArtisanat,
        width: 1600,
        height: 900,
        caption:
          "L’artisanat : 407 recettes, filtrées par métier et par ce qui est réellement forgeable.",
      },
      {
        src: underTheDeepJeuLegendaires,
        width: 1600,
        height: 900,
        caption:
          "Les objets légendaires et leur parcours d’acquisition par étapes.",
      },
      {
        src: underTheDeepElements,
        width: 1600,
        height: 900,
        caption:
          "La page d’arrivée expose le cœur du jeu : huit éléments, deux mains, et les accords entre eux.",
      },
      {
        src: underTheDeepZones,
        width: 1600,
        height: 900,
        caption:
          "Huit zones cartographiées, une seule descente, chacune gardée par ses épreuves.",
      },
      {
        src: underTheDeepExpedition,
        width: 1600,
        height: 900,
        caption:
          "Le registre d’expédition : la progression continue pendant l’absence du joueur.",
      },
      {
        src: underTheDeepLegende,
        width: 1600,
        height: 900,
        caption:
          "Le chapitre de légende, raconté au fil du défilement piloté par la caméra.",
      },
    ],
    technologies: [
      'TypeScript',
      'React 19',
      'Vite',
      'TanStack Query',
      'Zustand',
      'Node.js',
      'Fastify 5',
      'WebSocket',
      'Drizzle ORM',
      'PostgreSQL 17',
      'Vitest',
      'Docker',
      'Caddy',
      'GitHub Actions',
    ],
    links: [{ label: 'Voir le jeu', url: 'https://under-the-deep.tech', primary: true }],
    linksNote: 'Dépôt privé le temps de l’alpha — je le présente volontiers sur demande.',
    featured: true,
  },
  {
    id: 2,
    title: 'FushiNote',
    tagline: 'Suivi d’animés et de mangas, installable comme une application',
    image: fushiNoteCover,
    imageWidth: 1600,
    imageHeight: 900,
    category: 'webapp',
    year: 'Depuis juillet 2026',
    role: 'Conception produit, développement full-stack et mise en production',
    status: 'En ligne sur fushinote.com',
    description:
      "FushiNote réunit une bibliothèque privée d’animés et de mangas, la progression épisode par épisode ou chapitre par chapitre, les prochaines diffusions et des notifications, dans une interface volontairement calme. Saisons, films, OVA et spéciaux se regroupent automatiquement sous une seule affiche.",
    context: [
      "Le problème de départ est banal : quand on suit dix séries en parallèle, on ne sait plus où on en est. Les catalogues existants répondent par des tableaux façon base de données, où chaque saison compte comme une œuvre distincte.",
      "FushiNote fait le travail à la place de l’utilisateur : il relie les œuvres entre elles, retient la progression de chaque format et annonce ce qui sort cette semaine. Le catalogue vient d’AniList (ou de MyAnimeList, au choix) ; seules les données personnelles sont stockées côté serveur.",
    ],
    stats: [
      { value: '3', label: 'workspaces npm (api, web, shared)' },
      { value: '~200', label: 'fichiers TypeScript' },
      { value: '22', label: 'suites de tests' },
      { value: 'PWA', label: 'installable, avec notifications push' },
    ],
    highlights: [
      {
        title: 'Les collections se rangent toutes seules',
        text: "Les relations d’AniList sont exploitées pour regrouper saisons, films, OVA et spin-offs sous une même affiche, avec une progression indépendante par œuvre et un statut unique pour la franchise.",
      },
      {
        title: 'Ne jamais inventer une donnée',
        text: "Une date partielle s’affiche partielle, une diffusion estimée porte son « ≈ », une collection incomplète le dit. Le principe traverse la base, l’API et l’interface.",
      },
      {
        title: 'PWA et notifications push',
        text: "L’application s’installe sur mobile et desktop, propose elle-même son installation, garde un shell disponible hors connexion et relaie ses alertes en push, appareil par appareil.",
      },
      {
        title: 'Sécurité et production',
        text: "Sessions opaques en cookie, mots de passe hachés en Argon2id, validation Zod sur toutes les entrées, en-têtes CSP posés par Nginx et HTTPS terminé par Caddy sur un VPS.",
      },
    ],
    gallery: [
      {
        src: fushiNoteAujourdhui,
        width: 1600,
        height: 900,
        caption:
          "L’écran du jour : l’épisode en cours, le fil de la semaine et la file de reprise.",
      },
      {
        src: fushiNoteBibliotheque,
        width: 1600,
        height: 900,
        caption:
          "La bibliothèque : une affiche par collection, filtrable par statut.",
      },
      {
        src: fushiNoteCollection,
        width: 1600,
        height: 900,
        caption:
          "La fiche d’une œuvre, avec sa progression et ses épisodes diffusés.",
      },
      {
        src: fushiNotePlanningApp,
        width: 1600,
        height: 900,
        caption:
          "Le planning des sorties suivies, à l’heure locale.",
      },
      {
        src: fushiNoteStatistiques,
        width: 1600,
        height: 900,
        caption:
          "Les statistiques : temps de visionnage, rythme mensuel et titres les plus suivis.",
      },
      {
        src: fushiNoteCollections,
        width: 1600,
        height: 900,
        caption:
          "La promesse tenue dès la page d’arrivée : une affiche, toute la collection rangée dessous.",
      },
      {
        src: fushiNoteLecture,
        width: 1600,
        height: 900,
        caption:
          "Depuis décembre, FushiNote suit aussi les mangas, avec leur propre fil de lecture.",
      },
    ],
    technologies: [
      'TypeScript',
      'React 19',
      'Vite',
      'React Router',
      'TanStack Query',
      'Fastify 5',
      'Zod',
      'Drizzle ORM',
      'PostgreSQL 16',
      'Argon2id',
      'PWA / Web Push',
      'GraphQL (AniList)',
      'Docker',
      'Caddy',
    ],
    links: [{ label: 'Voir le site', url: 'https://fushinote.com', primary: true }],
    linksNote: 'Dépôt privé — je le présente volontiers sur demande.',
    featured: true,
  },
  {
    id: 3,
    title: 'fairlio',
    tagline: 'Les finances partagées d’un foyer, sans dette entre personnes',
    image: fairlioCover,
    imageWidth: 1600,
    imageHeight: 900,
    category: 'webapp',
    year: 'Depuis août 2026',
    role: 'Conception produit, développement full-stack et mise en production',
    status: 'En ligne sur fairlio.fr',
    description:
      "fairlio répond à une seule question : combien chacun doit verser sur le compte commun ce mois-ci, et pourquoi ce montant-là. Le foyer y est traité comme une caisse à provisionner, jamais comme une dette entre deux personnes.",
    context: [
      "Les applications de partage de dépenses calculent après coup qui doit combien à qui. C’est pratique pour un week-end entre amis, inutile pour deux personnes qui tiennent une caisse commune et veulent surtout savoir quoi virer le 2 du mois.",
      "fairlio inverse le calcul : on déclare les charges et les revenus, on choisit une Clé de répartition, et l’application en déduit le Requis de chacun, mois par mois. La somme des Requis d’un Mois égale exactement l’Assiette — personne ne doit rien à personne, la caisse est simplement couverte.",
    ],
    stats: [
      { value: '4', label: 'modes de répartition, et une Clé par dépense' },
      { value: '~220', label: 'fichiers TypeScript' },
      { value: '79', label: 'fichiers de tests' },
      { value: '35', label: 'migrations SQL' },
    ],
    highlights: [
      {
        title: 'Le passé ne se recalcule jamais',
        text: "Un changement de Clé porte une date d’effet : les Mois déjà passés gardent la règle qui y était en vigueur. Rouvrir un Mois six mois plus tard explique son montant sans que personne ait à reconstituer quoi que ce soit.",
      },
      {
        title: 'L’étanchéité est posée dans la base',
        text: "Les politiques Row Level Security de PostgreSQL décident qui voit quoi, Foyer par Foyer et rôle par rôle. Trois suites de tests dédiées — étanchéité, identité et porte d’entrée — vérifient qu’aucun chemin de l’application ne les contourne.",
      },
      {
        title: 'Les rôles et les départs sont prévus',
        text: "Créateur, Membre et Observateur n’ont ni les mêmes droits ni les mêmes Requis. Un départ fige le Requis de qui avait déjà versé et laisse trente jours de lecture seule ; la suppression d’un Foyer passe par trente jours de grâce avant l’effacement, assuré par un travailleur pg-boss.",
      },
      {
        title: 'Installable, et qui relance au bon moment',
        text: "PWA installable sur mobile comme sur ordinateur, notifications push et deux relances avant l’échéance. Avec une contre-métrique assumée : une notification par opération ferait tout couper, donc le volume est tenu.",
      },
    ],
    gallery: [
      {
        src: fairlioMobAccueil,
        width: 780,
        height: 1691,
        caption:
          "La vue d’ensemble : le Requis du Mois, le déjà versé et l’écart, en un écran.",
        portrait: true,
      },
      {
        src: fairlioMobMois,
        width: 780,
        height: 1691,
        caption:
          "Le Mois du Foyer : le montant à verser, et la phrase qui l’explique juste en dessous.",
        portrait: true,
      },
      {
        src: fairlioMobMembres,
        width: 780,
        height: 1691,
        caption:
          "Le détail par Membre : Requis, Réel et Écart, dont la somme retombe sur l’Assiette.",
        portrait: true,
      },
      {
        src: fairlioMobSolde,
        width: 780,
        height: 1691,
        caption:
          "Le Solde du mois, avec le point de bascule daté qui explique un mois non couvert.",
        portrait: true,
      },
      {
        src: fairlioMobCle,
        width: 780,
        height: 1691,
        caption:
          "Les quatre façons de répartir, et une Clé propre à une dépense si besoin.",
        portrait: true,
      },
      {
        src: fairlioMobProbleme,
        width: 780,
        height: 1691,
        caption:
          "Le parti pris du produit : provisionner une caisse plutôt que créer une dette.",
        portrait: true,
      },
    ],
    technologies: [
      'TypeScript',
      'Next.js 16',
      'React 19',
      'better-auth',
      'Drizzle ORM',
      'PostgreSQL',
      'Row Level Security',
      'pg-boss',
      'PWA / Web Push',
      'Vitest',
      'Docker',
      'Caddy',
    ],
    links: [{ label: 'Voir le site', url: 'https://fairlio.fr', primary: true }],
    linksNote:
      'Dépôt privé — les captures de l’application connectée utilisent des données fictives.',
    featured: true,
  },
  {
    id: 5,
    title: 'Ticketing App',
    tagline: 'Support multi-entreprises, du signalement à la résolution',
    image: ticketingCover,
    imageWidth: 1264,
    imageHeight: 775,
    category: 'saas',
    year: 'Depuis janvier 2026',
    role: 'Conception et développement full-stack, tests et déploiement',
    status: 'En ligne — front-end sur Vercel, API sur Render',
    description:
      "Ticketing App centralise les demandes de support de plusieurs entreprises : création, recherche et suivi des tickets, assignation aux équipes, changement de statut et discussion en temps réel. Chaque rôle — administrateur, support ou utilisateur — voit les données et les actions qui lui sont destinées.",
    context: [
      "Le point de départ était de construire un outil de support qui reste simple pour l’utilisateur tout en gérant les contraintes d’une organisation réelle : plusieurs entreprises, des droits différents et un historique fiable des actions.",
      "J’ai séparé l’interface React de l’API Express, puis fait appliquer les permissions côté serveur. Les tickets reçoivent une référence propre à leur entreprise et à leur année, le dashboard s’adapte au rôle connecté et Socket.IO relie chaque discussion à son ticket.",
    ],
    stats: [
      { value: '3', label: 'rôles aux permissions distinctes' },
      { value: '4 × 4', label: 'statuts et niveaux de priorité' },
      { value: '143', label: 'fichiers source TypeScript' },
      { value: '147', label: 'cas de test back-end' },
    ],
    highlights: [
      {
        title: 'Des droits calés sur l’organisation',
        text: "L’administrateur pilote l’ensemble de la plateforme, le support intervient sur les entreprises qui lui sont rattachées et l’utilisateur ne voit que les tickets de ses entreprises. Les contrôles sont appliqués par l’API, pas seulement masqués dans l’interface.",
      },
      {
        title: 'Un cycle de ticket lisible',
        text: "Chaque demande reçoit une référence comme NOVA-0128-2026, unique par entreprise et par année. Recherche, filtres, tri, pagination, assignation, quatre priorités et quatre statuts donnent une vue exploitable même quand le volume augmente.",
      },
      {
        title: 'La conversation au même endroit',
        text: "Chaque ticket possède sa discussion Socket.IO. Les participants reçoivent les nouveaux messages en direct et les équipes support sont prévenues lorsqu’un ticket est créé, sans avoir à rafraîchir la page.",
      },
      {
        title: 'Sécurité et traçabilité',
        text: "Session JWT en cookie httpOnly, mots de passe hachés avec bcrypt, validation des entrées, limitation de débit et contrôle d’origine protègent l’API. Les créations, modifications, suppressions et connexions alimentent un journal d’audit réservé à l’administrateur.",
      },
    ],
    gallery: [
      {
        src: ticketingTickets,
        width: 1280,
        height: 720,
        caption: 'La liste des tickets : recherche, filtres, priorités, statuts et pagination dans une même vue.',
      },
      {
        src: ticketingTicketDetail,
        width: 1265,
        height: 712,
        caption: 'Le détail d’une demande : contexte, entreprise, assignation et état accessibles sans changer d’écran.',
      },
      {
        src: ticketingChat,
        width: 1265,
        height: 712,
        caption: 'La discussion liée au ticket, mise à jour en temps réel pour garder le diagnostic au bon endroit.',
      },
    ],
    technologies: [
      'TypeScript 5',
      'React 19',
      'Vite 7',
      'React Router',
      'Tailwind CSS 4',
      'shadcn/ui',
      'TanStack Table',
      'Zustand',
      'React Hook Form / Zod',
      'Node.js 22',
      'Express 5',
      'Socket.IO',
      'MongoDB / Mongoose',
      'JWT / bcrypt',
      'Jest / Supertest',
      'Docker Compose',
      'GitHub Actions',
      'Vercel / Render',
    ],
    links: [
      {
        label: 'Voir l’application',
        url: 'https://ticketing-app-pink.vercel.app/',
        primary: true,
      },
      {
        label: 'Voir le code',
        url: 'https://github.com/Killian-Tirache/ticketing-app',
      },
    ],
    linksNote: 'Application de démonstration — connexion requise. Les captures utilisent des données fictives.',
    featured: true,
  },
];

export const projectCategories = [
  'tous',
  'jeu',
  'webapp',
  'saas',
];
