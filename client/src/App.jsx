import { useEffect, useRef, useState } from 'react';
import ProductCard from './components/ProductCard';
import './App.css';

const priceFormatter = new Intl.NumberFormat('en-LK');

function getPage() {
  const path = window.location.hash;

  if (path === '#/home') return 'home';
  if (path === '#/shop') return 'shop';
  if (path === '#/bag') return 'bag';
  if (/^#\/products\/[^/]+$/.test(path)) return path.slice(2);

  return 'launch';
}

function readBag() {
  try {
    const saved = JSON.parse(localStorage.getItem('verra-bag') ?? '{}');

    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
      return {};
    }

    return Object.fromEntries(
      Object.entries(saved).filter(
        ([, quantity]) => Number.isSafeInteger(quantity) && quantity > 0
      )
    );
  } catch {
    return {};
  }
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
  const [bag, setBag] = useState(readBag);

  const pageTitle = useRef(null);
  const isDark = theme === 'dark';
  const isProductPage = page.startsWith('products/');
  const isShopPage = page === 'shop';
  const isBagPage = page === 'bag';
  const needsCatalogue = isShopPage || isProductPage || isBagPage;

  const selectedProduct = isProductPage
    ? catalogue.products.find((product) => page === `products/${product.id}`)
    : undefined;

  const bagCount = Object.values(bag).reduce(
    (total, quantity) => total + quantity,
    0
  );
  const bagProducts = catalogue.products.filter((product) => bag[product.id]);
  const subtotal = bagProducts.reduce(
    (total, product) => total + product.price * bag[product.id],
    0
  );

  let catalogueTitle = 'Shop skincare';

  if (isProductPage) {
    catalogueTitle = selectedProduct?.name ?? 'Product details';
  } else if (isBagPage) {
    catalogueTitle = 'Your bag';
  }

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
    try {
      localStorage.setItem('verra-bag', JSON.stringify(bag));
    } catch {
      // The bag still works for the current visit if storage is unavailable.
    }
  }, [bag]);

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

  function updateBag(productId, change) {
    setBag((currentBag) => {
      const nextBag = { ...currentBag };
      const quantity = (nextBag[productId] ?? 0) + change;

      if (quantity > 0) {
        nextBag[productId] = quantity;
      } else {
        delete nextBag[productId];
      }

      return nextBag;
    });
  }

  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="#/home">VERRA</a>

        {page !== 'launch' && (
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#/home" aria-current={page === 'home' ? 'page' : undefined}>
              Home
            </a>
            <a href="#/shop" aria-current={isShopPage ? 'page' : undefined}>
              Shop
            </a>
            <a href="#/bag" aria-current={isBagPage ? 'page' : undefined}>
              Bag ({bagCount})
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

          <h1 ref={pageTitle} tabIndex={-1}>{catalogueTitle}</h1>

          {catalogue.status === 'loading' && (
            <p role="status">Loading products…</p>
          )}

          {catalogue.status === 'error' && (
            <p role="alert">
              Could not load products. Check that the Express API is running,
              then refresh this page.
            </p>
          )}

          {catalogue.status === 'ready' && isShopPage && (
            <div className="product-grid">
              {catalogue.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {catalogue.status === 'ready' && isProductPage && (
            selectedProduct ? (
              <article className="product-card product-detail">
                <img
                  src={selectedProduct.image || '/images/forest.png'}
                  alt={selectedProduct.imageAlt || 'VERRA skincare collection'}
                />

                <div>
                  <p className="eyebrow">
                    {selectedProduct.category} · {selectedProduct.size}
                  </p>
                  <p className="product-price">
                    LKR {priceFormatter.format(selectedProduct.price)}
                  </p>
                  {selectedProduct.description && (
                    <p>{selectedProduct.description}</p>
                  )}

                  {selectedProduct.usage && (
                    <>
                      <h2>How to use</h2>
                      <p>{selectedProduct.usage}</p>
                    </>
                  )}

                  <button
                    className="primary"
                    type="button"
                    onClick={() => updateBag(selectedProduct.id, 1)}
                  >
                    Add to Bag
                  </button>
                  <p role="status">
                    {bag[selectedProduct.id]
                      ? `${bag[selectedProduct.id]} in your bag`
                      : ''}
                  </p>
                </div>
              </article>
            ) : (
              <p>Product not found.</p>
            )
          )}

          {catalogue.status === 'ready' && isBagPage && (
            <>
              {bagProducts.length === 0 ? (
                <p>Your bag is empty.</p>
              ) : (
                <>
                  <ul className="bag-list">
                    {bagProducts.map((product) => (
                      <li key={product.id} className="product-card bag-item">
                        <a
                          className="product-link"
                          href={`#/products/${product.id}`}
                        >
                          {product.name}
                        </a>

                        <div className="bag-quantity">
                          <button
                            className="theme-toggle"
                            type="button"
                            aria-label={`Remove one ${product.name}`}
                            onClick={() => updateBag(product.id, -1)}
                          >
                            −
                          </button>
                          <span>{bag[product.id]}</span>
                          <button
                            className="theme-toggle"
                            type="button"
                            aria-label={`Add one ${product.name}`}
                            onClick={() => updateBag(product.id, 1)}
                          >
                            +
                          </button>
                        </div>

                        <strong>
                          LKR {priceFormatter.format(product.price * bag[product.id])}
                        </strong>
                      </li>
                    ))}
                  </ul>

                  <p role="status">
                    <strong>Subtotal · LKR {priceFormatter.format(subtotal)}</strong>
                  </p>
                </>
              )}

              <a className="product-link" href="#/shop">Continue shopping</a>
            </>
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