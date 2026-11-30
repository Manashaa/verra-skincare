const priceFormatter = new Intl.NumberFormat('en-LK');

export default function ProductCard({ product }) {
  return (
    <article className="product-card">
      <p className="eyebrow">{product.category} · {product.size}</p>
      <h2>{product.name}</h2>
      <p className="product-price">LKR {priceFormatter.format(product.price)}</p>
    </article>
  );
}