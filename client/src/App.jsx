import { useEffect, useRef, useState } from 'react';
import ProductCard from './components/ProductCard';
import { products } from './data/products';
import './App.css';

function getPage() {
  const path = window.location.hash;
  if (path === '#/home') return 'home';
  if (path === '#/shop') return 'shop';
  return 'launch';
}

export default function App() {
  const [page, setPage] = useState(getPage);
  const [theme, setTheme] = useState(() =>
    localStorage.getItem('verra-theme') === 'dark' ? 'dark' : 'light'
  );
  const pageTitle = useRef(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    function handleNavigation() {
      setPage(getPage());
    }

    window.addEventListener('hashchange', handleNavigation);
    return () => window.removeEventListener('hashchange', handleNavigation);
  }, []);

  useEffect(() => {
    if (page !== 'launch') pageTitle.current?.focus();
  }, [page]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('verra-theme', theme);
  }, [theme]);

  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="#/home">VERRA</a>

        {page !== 'launch' && (
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#/home" aria-current={page === 'home' ? 'page' : undefined}>
              Home
            </a>
            <a href="#/shop" aria-current={page === 'shop' ? 'page' : undefined}>
              Shop
            </a>
          </nav>
        )}

        <button
          className="theme-toggle"
          type="button"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
        >
          Switch to {isDark ? 'Light' : 'Dark'}
        </button>
      </header>

      {page === 'shop' ? (
        <main className="shop-page">
          <h1 ref={pageTitle} tabIndex={-1}>Shop skincare</h1>
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </main>
      ) : (
        <main className="hero">
          <div className="hero-copy">
            <p className="eyebrow">
              {page === 'home' ? 'The Daily Ritual' : 'Botanical Skincare'}
            </p>
            <h1 ref={pageTitle} tabIndex={-1}>
              {page === 'home' ? 'A slower routine.' : 'Meet VERRA.'}
            </h1>
            <p>
              {page === 'home'
                ? 'Three botanical-inspired essentials for a quiet moment of care.'
                : 'Skincare inspired by plants and made for everyday rituals.'}
            </p>
            <a className="primary" href={page === 'home' ? '#/shop' : '#/home'}>
              {page === 'home' ? 'Shop the collection' : 'Explore VERRA'}
            </a>
          </div>

          <img
            className="hero-image"
            src={isDark ? '/images/forest.png' : '/images/lavender.png'}
            alt="Amber VERRA skincare bottles arranged with botanicals"
          />
        </main>
      )}
    </>
  );
}