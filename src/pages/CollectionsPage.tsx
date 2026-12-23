import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import type { Product } from '../types';
import { ProductCard } from '../components/ProductCard';

export function CollectionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || 'all';
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getProducts({ category, q: query.trim() || undefined })
      .then((res) => setProducts(res.products))
      .finally(() => setLoading(false));
  }, [category, query]);

  const setCat = (next: string) => {
    const sp = new URLSearchParams(searchParams);
    if (next === 'all') sp.delete('category');
    else sp.set('category', next);
    setSearchParams(sp);
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-header" style={{ marginBottom: '2rem' }}>
          <div className="section-header-stack">
            <span className="eyebrow">Elegant You Atelier</span>
            <h1>
              {category === 'clothing'
                ? 'Clothing Collection'
                : category === 'fragrance'
                  ? 'Fragrance Collection'
                  : 'All Collections'}
            </h1>
            <p className="secondary">
              Made-to-order garments and small-batch fragrances crafted thoughtfully after owner review.
            </p>
          </div>
          <Link to="/consultation" className="btn btn-primary">
            <Sparkles size={15} aria-hidden="true" />
            Not sure where to start? Style Chat
          </Link>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '2.5rem',
            paddingBottom: '1.5rem',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div className="chip-group" role="tablist" aria-label="Filter by collection category">
            {[
              { id: 'all', label: 'All Pieces' },
              { id: 'clothing', label: 'Clothing' },
              { id: 'fragrance', label: 'Fragrances' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={category === tab.id}
                className={`chip${category === tab.id ? ' selected' : ''}`}
                onClick={() => setCat(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: 240, maxWidth: 340, width: '100%' }}>
            <label htmlFor="catalog-search" className="skip-link">
              Search clothing and fragrances
            </label>
            <Search
              size={16}
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--ink-muted)',
              }}
            />
            <input
              id="catalog-search"
              type="search"
              className="input"
              placeholder="Search silk, floral, linen, amber..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ paddingLeft: 38 }}
            />
          </div>
        </div>

        {loading ? (
          <p className="muted">Loading pieces...</p>
        ) : products.length === 0 ? (
          <div className="surface" style={{ textAlign: 'center', padding: '3rem' }}>
            <p className="secondary" style={{ marginBottom: '1rem' }}>
              No pieces matched &ldquo;{query}&rdquo;.
            </p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setQuery('')}>
              Clear search
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
