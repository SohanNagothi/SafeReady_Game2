import { HashRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Home from './pages/Home';
import HowToPlay from './pages/HowToPlay';
import DisasterSelect from './pages/DisasterSelect';
import EpisodeSelect from './pages/EpisodeSelect';
import Story from './pages/Story';
import Settings from './pages/Settings';
import RotatePrompt from './components/RotatePrompt';
import { useOrientation } from './hooks/useOrientation';

export default function App() {
  const { needsRotate } = useOrientation();

  return (
    <div className="h-screen w-screen overflow-hidden font-[var(--font-body)]">
      <AnimatePresence>{needsRotate && <RotatePrompt />}</AnimatePresence>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/how-to-play" element={<HowToPlay />} />
          <Route path="/disasters" element={<DisasterSelect />} />
          <Route path="/disasters/:disasterId" element={<EpisodeSelect />} />
          <Route path="/story/:disasterId/:episodeNumber" element={<Story />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </HashRouter>
    </div>
  );
}
