import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface LienProps {
  url: string;
  children: ReactNode;
  className?: string;
  /** Précise la destination aux lecteurs d'écran quand le libellé est court. */
  intitule?: string;
  style?: CSSProperties;
}

/** Lien interne (sans rechargement) ou externe (nouvel onglet), selon l'adresse. */
export default function Lien({ url, children, className, intitule, style }: LienProps) {
  if (url.startsWith('/')) return <Link to={url} className={className} style={style} aria-label={intitule}>{children}</Link>;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={className} style={style} aria-label={`${intitule ?? children} (nouvel onglet)`}>
      {children}
    </a>
  );
}
