import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { formatMoney } from '../lib/currency';

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={`/products/${product.slug}`} className="product-card" aria-label={`View ${product.name}`}>
      <div className="product-card-media">
        <img src={product.image} alt={product.name} />
        <span className="product-card-badge">
          {product.category === 'fragrance' ? 'Small-Batch Scent' : 'Made to Order'}
        </span>
      </div>
      <div className="product-card-body">
        <div className="product-card-meta">
          <span>{product.subcategory}</span>
          <span>{product.colorLabel}</span>
        </div>
        <h3 className="product-card-title">{product.name}</h3>
        <p className="product-card-desc">{product.shortDescription}</p>
        <div className="product-card-footer">
          <span>
            {product.category === 'fragrance' ? 'From ' : ''}
            {formatMoney(
              product.category === 'fragrance' && product.priceByOption
                ? Math.min(...Object.values(product.priceByOption))
                : product.price,
              product.currency
            )}
          </span>
          <span style={{ color: 'var(--accent-bronze)', fontSize: 'var(--text-xs)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Explore &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}
