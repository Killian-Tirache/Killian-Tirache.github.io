import './About.css';
import workspaceImage from '../../assets/home-image.webp';
import PiedDePage from '../../components/PiedDePage';
import { mondeDe } from '../../data/mondes';
import { PAGE_META } from '../../data/pageMeta';
import useApparition from '../../hooks/useApparition';
import usePageMeta from '../../hooks/usePageMeta';
import usePalette from '../../hooks/usePalette';

const MONDE = mondeDe('competences');

const skillGroups = [
  {
    title: "Front-end",
    summary: "Des interfaces réactives, animées, pensées pour le mobile autant que pour le grand écran.",
    skills: [
      "React 19",
      "TypeScript",
      "JavaScript (ES2023+)",
      "HTML sémantique",
      "CSS moderne (grid, flex, clamp)",
      "React Router",
      "TanStack Query",
      "Zustand",
      "Framer Motion",
      "Vite",
    ],
  },
  {
    title: "Back-end",
    summary: "Des API typées de bout en bout, validées à l’entrée, et un serveur qui garde la main sur les règles du jeu.",
    skills: [
      "Node.js",
      "Fastify",
      "Express",
      "API REST",
      "WebSocket temps réel",
      "Zod",
      "Sessions & Argon2id",
      "GraphQL (côté client)",
    ],
  },
  {
    title: "Données",
    summary: "Modéliser d’abord, migrer proprement ensuite. Une donnée absente reste absente, jamais inventée.",
    skills: [
      "PostgreSQL",
      "Drizzle ORM",
      "Migrations SQL",
      "MongoDB",
      "Modélisation relationnelle",
      "Sauvegardes & restauration",
    ],
  },
  {
    title: "Infra & déploiement",
    summary: "De la machine locale au VPS en HTTPS, avec le moins d’étapes manuelles possible.",
    skills: [
      "Docker & Docker Compose",
      "Nginx",
      "Caddy (HTTPS auto)",
      "VPS Linux",
      "GitHub Actions",
      "Git & pull requests",
    ],
  },
  {
    title: "Méthodes & qualité",
    summary: "Ce qui n’est ni testé ni documenté finit toujours par coûter plus cher que le temps gagné.",
    skills: [
      "Vitest",
      "TypeScript strict",
      "ESLint",
      "Monorepo (npm workspaces)",
      "Revue de code",
      "Documentation & audits",
      "PWA & Web Push",
      "Accessibilité & responsive",
    ],
  },
];

export default function About() {
  usePageMeta(PAGE_META.about);
  usePalette(MONDE);
  useApparition();

  return (
    <>
      <main id="main-content" className="page" tabIndex={-1}>
        <header className="apropos__tete">
          <div className="texte">
            <h1>À propos</h1>
            <p className="chapeau">
              Je m’appelle Killian, je suis développeur web full-stack passionné par la création d’expériences interactives, esthétiques et fluides.
            </p>
            <p>
              J’aime concevoir des interfaces modernes où le design et la performance se rencontrent pour créer une véritable immersion.
            </p>
          </div>
          <img src={workspaceImage} alt="Carnet noir fermé par un élastique violet, posé devant un clavier et un écran flous" width={1024} height={1024} />
        </header>

        <section className="apropos__competences">
          <h2>Compétences</h2>
          <p>
            Je travaille surtout en TypeScript de bout en bout : le même langage du navigateur à la base de données, sur des projets que je conçois, développe et déploie moi-même.
          </p>
          <div className="apropos__groupes">
            {skillGroups.map((groupe) => (
              <article key={groupe.title} className="verre monte">
                <h3>{groupe.title}</h3>
                <p>{groupe.summary}</p>
                <ul className="pastilles">
                  {groupe.skills.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="texte">
          <h2>Ma philosophie</h2>
          <p className="chapeau">Un projet ne compte vraiment que le jour où quelqu’un peut l’ouvrir.</p>
          <p>
            C’est pour ça que je vais jusqu’au bout : le modèle de données, l’API, l’interface, le serveur et le nom de domaine. Finir et mettre en ligne fait partie du travail, pas de la suite.
          </p>
          <p>
            Le reste tient dans une règle que j’applique partout : ne jamais inventer. Une donnée absente s’affiche comme absente, une estimation se déclare estimée, une erreur se dit en français. Le soin que je mets dans le visuel et l’animation vient après cette honnêteté-là, jamais à sa place.
          </p>
        </section>
      </main>
      <PiedDePage />
    </>
  );
}
