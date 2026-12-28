import { Link } from 'react-router-dom';

export default function Entete() {
  return (
    <header className="entete">
      <Link to="/" className="verre">Killian Tirache</Link>
      <nav className="verre" aria-label="Navigation principale">
        <Link to="/#under-the-deep">Projets</Link>
        <Link to="/#competences">Compétences</Link>
        <Link to="/#contact">Contact</Link>
      </nav>
    </header>
  );
}
