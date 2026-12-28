import '@fontsource-variable/figtree';
import './styles/base.css';
import './styles/defilement.css';
import './styles/transition.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';

// L'accueil retrouve lui-même sa position dans le vol au retour d'une fiche
history.scrollRestoration = 'manual';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
