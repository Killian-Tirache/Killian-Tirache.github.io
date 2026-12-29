import { LINKEDIN } from '../data/mondes';
import Lien from './Lien';

export default function PiedDePage() {
  return (
    <footer className="pied">
      <p>Killian Tirache, développeur web full-stack à Bordeaux</p>
      <p>
        <Lien url={LINKEDIN}>LinkedIn</Lien>
        <Lien url="/#contact">Écrire un message</Lien>
      </p>
    </footer>
  );
}
