import { useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Navbar from './components/Navbar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Learning from './pages/Learning.jsx';
import About from './pages/About.jsx';
import Login from './pages/Login.jsx';
import { VisualizerFor } from './pages/Visualizers.jsx';
import { useLocalStorage } from './hooks/useLocalStorage.js';

const MODULES = ['Stack', 'Queue', 'Linked List', 'Binary Search Tree', 'Sorting Algorithms'];
const NAV_ITEMS = ['Dashboard', ...MODULES, 'Learning Progress', 'About'];

export default function App() {
  const [active, setActive] = useState('Dashboard');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [query, setQuery] = useState('');
  const [dark, setDark] = useLocalStorage('codevision-theme', true);
  const [profile, setProfile] = useLocalStorage('codevision-profile', null);
  const [learning, setLearning] = useLocalStorage('codevision-learning', { topics: [], scores: {}, recent: [] });
  const savedLearning = learning && typeof learning === 'object' ? learning : {};
  const topics = Array.isArray(savedLearning.topics) ? savedLearning.topics : [];
  const scores = savedLearning.scores && typeof savedLearning.scores === 'object' ? savedLearning.scores : {};
  const recent = Array.isArray(savedLearning.recent) ? savedLearning.recent : [];
  const progress = useMemo(() => Math.round((topics.length / MODULES.length) * 100), [topics.length]);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);

  const navigate = (section) => {
    if (!NAV_ITEMS.includes(section)) return;
    setActive(section);
    if (MODULES.includes(section)) {
      setLearning((previous) => {
        const state = previous && typeof previous === 'object' ? previous : {};
        const previousTopics = Array.isArray(state.topics) ? state.topics : [];
        const previousRecent = Array.isArray(state.recent) ? state.recent : [];
        return {
          ...state,
          topics: Array.from(new Set([...previousTopics, section])),
          recent: [section, ...previousRecent.filter((item) => item !== section)].slice(0, 4),
        };
      });
    }
  };

  const saveQuiz = (topic, score, total) => {
    setLearning((previous) => {
      const state = previous && typeof previous === 'object' ? previous : {};
      const previousScores = state.scores && typeof state.scores === 'object' ? state.scores : {};
      const currentBest = previousScores[topic]?.score ?? -1;
      return {
        ...state,
        scores: {
          ...previousScores,
          [topic]: { score: Math.max(score, currentBest), total, latest: score },
        },
      };
    });
  };

  const handleSearch = (selection) => {
    if (selection === 'search') return;
    navigate(selection);
  };

  if (!profile || typeof profile.name !== 'string' || typeof profile.email !== 'string') {
    return <Login onLogin={setProfile} />;
  }

  return <div className="app-shell">
    <Sidebar active={active} onNavigate={navigate} open={mobileMenu} onClose={() => setMobileMenu(false)} />
    <div className="app-main"><Navbar query={query} setQuery={setQuery} active={active} onSearch={handleSearch} progress={progress} dark={dark} toggleTheme={() => setDark((value) => !value)} onMenu={() => setMobileMenu(true)} profile={profile} onSignOut={() => setProfile(null)} />
      <main>
        {active === 'Dashboard' && <Dashboard navigate={navigate} progress={progress} explored={topics} recent={recent} />}
        {MODULES.includes(active) && <VisualizerFor key={active} section={active} />}
        {active === 'Learning Progress' && <Learning progress={progress} explored={topics} scores={scores} onSaveQuiz={saveQuiz} onNavigate={navigate} />}
        {active === 'About' && <About />}
      </main>
      <footer className="app-footer"><span>CODEVISION <i>·</i> INTERACTIVE DSA VISUAL LAB</span><span>Built for learning, one step at a time <b>✦</b></span></footer>
    </div>
  </div>;
}
