import { useEffect, useRef, useState } from 'react';
import ProductCard from './components/ProductCard';
import './App.css';

function getPage() {
  const path = window.location.hash;

  if (path === '#/home') return 'home';
  if (path === '#/shop') return 'shop';
  if (/^#\/products\/[^/]+$/.test(path)) return path.slice(2);

  return 'launch';
}

export default function App() {
  const [page, setPage] = useState(getPage);
  const [theme, setTheme] = useState(() =>
    localStorage.getItem('verra-theme') === 'dark' ? 'dark' : 'light'
  );
  const [catalogue, setCatalogue] = useState({
    products: [],
    status: 'loading',
  });

  const pageTitle = useRef(null);
  const isDark = theme === 'dark';
  const isProductPage = page.startsWith('products/');
  const needsCatalogue = page === 'shop' || isProductPage;
  const selectedProduct = isProductPage
    ? catalogue.products.find((product) => page === `products/${product.id}`)
    : undefined;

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

  useEffect(() => {
    if (!needsCatalogue) return;

    const controller = new AbortController();

    async function loadProducts() {
      try {
        const response = await fetch('/api/products', {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`API returned ${response.status}`);
        }

        const products = await response.json();

        if (!Array.isArray(products)) {
          throw new Error('API response is not a product list');
        }

        if (!controller.signal.aborted) {
          setCatalogue({ products, status: 'ready' });
        }
      } catch {
        if (!controller.signal.aborted) {
          setCatalogue({ products: [], status: 'error' });
        }
      }
    }

    loadProducts();
    return () => controller.abort();
  }, [needsCatalogue]);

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

      {needsCatalogue ? (
        <main className="shop-page">
          {isProductPage && (
            <a className="product-link" href="#/shop">Back to Shop</a>
          )}

          <h1 ref={pageTitle} tabIndex={-1}>
            {isProductPage ? selectedProduct?.name ?? 'Product details' : 'Shop skincare'}
          </h1>

          {catalogue.status === 'loading' && (
            <p role="status">Loading products…</p>
          )}

          {catalogue.status === 'error' && (
            <p role="alert">Could not load products. Check that the Express API is running.</p>
          )}

          {catalogue.status === 'ready' && isProductPage && (
            selectedProduct ? (
              <article className="product-card">
                <p className="eyebrow">
                  {selectedProduct.category} · {selectedProduct.size}
                </p>
                <p className="product-price">
                  LKR {selectedProduct.price.toLocaleString('en-LK')}
                </p>
              </article>
            ) : (
              <p>Product not found.</p>
            )
          )}

          {catalogue.status === 'ready' && !isProductPage && (
            <div className="product-grid">
              {catalogue.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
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