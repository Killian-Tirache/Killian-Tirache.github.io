import { useCallback, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Chargement from './components/Chargement';
import Entete from './components/Entete';
import ScrollToTop from './components/ScrollToTop';
import useVue from './hooks/useVue';
import About from './pages/About/About';
import Contact from './pages/Contact/Contact';
import Home from './pages/Home/Home';
import NotFound from './pages/NotFound/NotFound';
import Project from './pages/Project/Project';

export default function App() {
  const { location, retour } = useVue();
  const [charge, setCharge] = useState(() => document.documentElement.classList.contains('en-chargement'));
  const [scenePrete, setScenePrete] = useState(false);
  const surPret = useCallback(() => setScenePrete(true), []);
  const fini = useCallback(() => setCharge(false), []);
  return (
    <>
      {charge && <Chargement pret={scenePrete || location.pathname !== '/'} fini={fini} />}
      <a className="evitement" href="#main-content">Aller au contenu principal</a>
      <Entete />
      <ScrollToTop pathname={location.pathname} />
      <Routes location={location}>
        <Route path="/" element={<Home retour={retour} surPret={surPret} />} />
        {/* La liste des projets est désormais l'accueil : l'ancienne adresse y mène */}
        <Route path="/projects" element={<Navigate to="/#under-the-deep" replace />} />
        <Route path="/projects/:id" element={<Project />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
