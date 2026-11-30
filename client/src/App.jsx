import { useEffect, useRef, useState } from 'react';
import './App.css';

export default function App() {
  const [theme, setTheme] = useState(() =>
    localStorage.getItem('verra-theme') === 'dark' ? 'dark' : 'light'
  );
  const [entered, setEntered] = useState(false);
  const homeTitle = useRef(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('verra-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (entered) homeTitle.current?.focus();
  }, [entered]);

  return (
    <>
      <header className="site-header">
        <span className="wordmark">VERRA</span>
        <button
          className="theme-toggle"
          type="button"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
        >
          Switch to {isDark ? 'Light' : 'Dark'}
        </button>
      </header>

      <main className={`hero ${entered ? 'home' : 'launch'}`}>
        <div className="hero-copy">
          <p className="eyebrow">
            {entered ? 'The Daily Ritual' : 'Botanical Skincare'}
          </p>

          {entered ? (
            <>
              <h1 ref={homeTitle} tabIndex={-1}>A slower routine.</h1>
              <p>Three botanical-inspired essentials for a quiet moment of care.</p>
            </>
          ) : (
            <>
              <h1>Meet VERRA.</h1>
              <p>Skincare inspired by plants and made for everyday rituals.</p>
              <button
                className="primary"
                type="button"
                onClick={() => setEntered(true)}
              >
                Explore VERRA
              </button>
            </>
          )}
        </div>

        <img
          className="hero-image"
          src={isDark ? '/images/forest.png' : '/images/lavender.png'}
          alt="Amber VERRA skincare bottles arranged with botanicals"
        />
      </main>
    </>
  );
}