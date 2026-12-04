import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router';
import { fetchManifest, type Manifest } from './lib/content';
import { getTheme, setTheme, type Theme } from './lib/state';
import TabList from './components/TabList';
import UpdateToast from './components/UpdateToast';
import Home from './pages/Home';
import Tab from './pages/Tab';
import Review from './pages/Review';
import Search from './pages/Search';

const Quiz = lazy(() => import('./pages/Quiz'));

function Shell({ manifest }: { manifest: Manifest }) {
  const [drawer, setDrawer] = useState(false);
  const [theme, setThemeState] = useState<Theme>(getTheme());
  const location = useLocation();

  const [prevPath, setPrevPath] = useState(location.pathname);
  if (prevPath !== location.pathname) {
    setPrevPath(location.pathname);
    setDrawer(false);
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    setTheme(theme);
  }, [theme]);

  const toggleTheme = () => setThemeState((t) => (t === 'light' ? 'dark' : 'light'));

  return (
    <div className="layout">
      <header className="topbar">
        <button
          type="button"
          className="btn3d icon-btn"
          onClick={() => setDrawer((d) => !d)}
          aria-label="Toggle tab list"
          aria-expanded={drawer}
        >
          ☰
        </button>
        <Link to="/" className="brand">
          {manifest.title}
        </Link>
        <Link to="/search" className="btn3d icon-btn" aria-label="Search">
          ⌕
        </Link>
        <button type="button" className="btn3d icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
          {theme === 'light' ? '☾' : '☀'}
        </button>
      </header>

      {drawer && <div className="overlay" onClick={() => setDrawer(false)} />}

      <aside className={'sidebar' + (drawer ? ' open' : '')}>
        <Link to="/" className="brand sidebar-brand">
          {manifest.title}
        </Link>
        <nav className="app-nav" aria-label="App">
          <NavLink to="/" end className={({ isActive }) => 'tab-item' + (isActive ? ' active' : '')}>
            ⌂ Home
          </NavLink>
          <NavLink to="/review" className={({ isActive }) => 'tab-item' + (isActive ? ' active' : '')}>
            ★ Review
          </NavLink>
          <NavLink to="/quiz" className={({ isActive }) => 'tab-item' + (isActive ? ' active' : '')}>
            ? Quiz me
          </NavLink>
          <NavLink to="/search" className={({ isActive }) => 'tab-item' + (isActive ? ' active' : '')}>
            ⌕ Search
          </NavLink>
        </nav>
        <TabList tabs={manifest.tabs} onNavigate={() => setDrawer(false)} />
        <button type="button" className="btn3d theme-btn" onClick={toggleTheme}>
          {theme === 'light' ? '☾ Dark mode' : '☀ Light mode'}
        </button>
      </aside>

      <main className="content">
        <Routes>
          <Route path="/" element={<Home manifest={manifest} />} />
          <Route path="/t/:slug" element={<Tab manifest={manifest} />} />
          <Route path="/review" element={<Review manifest={manifest} />} />
          <Route
            path="/quiz"
            element={
              <Suspense fallback={<p className="page-msg">Loading…</p>}>
                <Quiz manifest={manifest} />
              </Suspense>
            }
          />
          <Route path="/search" element={<Search manifest={manifest} />} />
        </Routes>
      </main>
      <UpdateToast />
    </div>
  );
}

export default function App() {
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchManifest()
      .then(setManifest)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  if (error) {
    return (
      <div className="boot">
        <h1>Could not load content</h1>
        <p>{error}</p>
      </div>
    );
  }
  if (!manifest) {
    return (
      <div className="boot">
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Shell manifest={manifest} />
    </BrowserRouter>
  );
}
