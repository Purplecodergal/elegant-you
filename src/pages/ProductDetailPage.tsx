import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShoppingBag, ShieldCheck, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import type { Product } from '../types';
import { formatMoney } from '../lib/currency';
import { useCart } from '../context/CartContext';
import { EstimateNotice } from '../components/EstimateNotice';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedBanner, setAddedBanner] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError('');
    setAddedBanner(false);
    api
      .getProduct(slug)
      .then((res) => {
        setProduct(res.product);
        setRelated(res.related);
        const defaults: Record<string, string> = {};
        for (const opt of res.product.options) {
          defaults[opt.label] = opt.values[0];
        }
        setSelectedOptions(defaults);
        setQuantity(1);
      })
      .catch((err) => setError(err.message || 'Product not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  const unitPrice = useMemo(() => {
    if (!product) return 0;
    if (product.priceByOption) {
      for (const v of Object.values(selectedOptions)) {
        if (product.priceByOption[v] !== undefined) return product.priceByOption[v];
      }
    }
    return product.price;
  }, [product, selectedOptions]);

  const handleAdd = () => {
    if (!product) return;
    addItem(product, selectedOptions, unitPrice, quantity);
    setAddedBanner(true);
    window.setTimeout(() => setAddedBanner(false), 3000);
  };

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <p className="muted">Loading piece details...</p>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="section">
        <div className="container-narrow">
          <div className="surface" style={{ textAlign: 'center', padding: '3rem' }}>
            <h2>We could not find that piece</h2>
            <p className="secondary" style={{ marginBlock: '1rem' }}>
              {error || 'Please browse our collections to explore available garments and fragrances.'}
            </p>
            <Link to="/collections" className="btn btn-primary">
              Back to Collections
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-tight" style={{ paddingBottom: '5rem' }}>
      <div className="container">
        <div style={{ marginBottom: '1.5rem' }}>
          <Link
            to={`/collections?category=${product.category}`}
            className="btn btn-ghost btn-sm"
            style={{ paddingLeft: 0 }}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Back to {product.category === 'fragrance' ? 'Fragrances' : 'Clothing'}
          </Link>
        </div>

        <div className="pdp-grid">
          <div className="pdp-image-wrap">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="pdp-info">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                <span className="eyebrow">{product.subcategory}</span>
                <span className="badge badge-neutral">{product.availabilityLabel}</span>
              </div>
              <h1 style={{ fontSize: 'var(--text-3xl)' }}>{product.name}</h1>
              <div className="pdp-price">{formatMoney(unitPrice, product.currency)}</div>
              <p className="secondary" style={{ lineHeight: 1.7, fontSize: 'var(--text-base)' }}>
                {product.description}
              </p>
            </div>

            {/* Option selectors */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {product.options.map((opt) => (
                <div key={opt.label} className="field">
                  <label id={`opt-${opt.label}`}>
                    {opt.label}: <span style={{ fontWeight: 400, color: 'var(--ink-secondary)' }}>{selectedOptions[opt.label]}</span>
                  </label>
                  <div className="chip-group" role="radiogroup" aria-labelledby={`opt-${opt.label}`}>
                    {opt.values.map((val) => {
                      const active = selectedOptions[opt.label] === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`chip${active ? ' selected' : ''}`}
                          onClick={() => setSelectedOptions((prev) => ({ ...prev, [opt.label]: val }))}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="field" style={{ maxWidth: 140 }}>
                <label htmlFor="pdp-qty">Quantity</label>
                <select
                  id="pdp-qty"
                  className="select"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button type="button" className="btn btn-primary btn-lg btn-full" onClick={handleAdd}>
                <ShoppingBag size={17} aria-hidden="true" />
                <span>Add to Bag &mdash; {formatMoney(unitPrice * quantity, product.currency)}</span>
              </button>
              {addedBanner && (
                <div className="notice notice-success" role="status">
                  <CheckCircle2 size={17} className="notice-icon" aria-hidden="true" />
                  <span>Added to your bag. Review your selection before submitting for owner approval.</span>
                </div>
              )}
              <Link to="/consultation" className="btn btn-secondary btn-full">
                <Sparkles size={15} aria-hidden="true" />
                <span>Ask the Style Chat if this fits your palette</span>
              </Link>
            </div>

            <EstimateNotice
              productionDays={product.estimatedProductionDays}
              shippingDays={product.estimatedShippingDays}
            />

            <div className="notice notice-warn">
              <ShieldCheck size={17} className="notice-icon" aria-hidden="true" />
              <div style={{ fontSize: 'var(--text-xs)' }}>
                <strong>Owner-reviewed ordering:</strong> Adding to bag does not place or confirm an
                order. Before checkout unlocks, we notify our owner for a personal review and approval.
              </div>
            </div>

            {/* Category-specific Craft / Scent Details */}
            {product.category === 'fragrance' && product.scentNotes ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <h3>Scent Architecture</h3>
                <div className="scent-pyramid">
                  <div className="scent-tier">
                    <span className="detail-label">Top Notes</span>
                    <p style={{ fontSize: 'var(--text-sm)', marginTop: 6 }}>
                      {product.scentNotes.top.join(', ')}
                    </p>
                  </div>
                  <div className="scent-tier">
                    <span className="detail-label">Heart Notes</span>
                    <p style={{ fontSize: 'var(--text-sm)', marginTop: 6 }}>
                      {product.scentNotes.heart.join(', ')}
                    </p>
                  </div>
                  <div className="scent-tier">
                    <span className="detail-label">Base Notes</span>
                    <p style={{ fontSize: 'var(--text-sm)', marginTop: 6 }}>
                      {product.scentNotes.base.join(', ')}
                    </p>
                  </div>
                </div>
                <div className="detail-list">
                  <div className="detail-item">
                    <span className="detail-label">Scent Families</span>
                    <span style={{ fontSize: 'var(--text-sm)', textTransform: 'capitalize' }}>
                      {(product.scentFamilies || []).join(', ')}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Wear &amp; Longevity</span>
                    <span style={{ fontSize: 'var(--text-sm)' }}>{product.longevity}</span>
                  </div>
                  <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                    <span className="detail-label">Care &amp; Formulation</span>
                    <span style={{ fontSize: 'var(--text-sm)' }}>{product.care}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="detail-list">
                <div className="detail-item">
                  <span className="detail-label">Tone</span>
                  <span style={{ fontSize: 'var(--text-sm)' }}>{product.colorLabel}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Availability</span>
                  <span style={{ fontSize: 'var(--text-sm)' }}>{product.availabilityLabel}</span>
                </div>
                {product.fabric && (
                  <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                    <span className="detail-label">Fabric</span>
                    <span style={{ fontSize: 'var(--text-sm)' }}>{product.fabric}</span>
                  </div>
                )}
                {product.fitNote && (
                  <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                    <span className="detail-label">Fit &amp; Comfort Note</span>
                    <span style={{ fontSize: 'var(--text-sm)' }}>{product.fitNote}</span>
                  </div>
                )}
                <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                  <span className="detail-label">Garment Care</span>
                  <span style={{ fontSize: 'var(--text-sm)' }}>{product.care}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div style={{ marginTop: '5rem', paddingTop: '3.5rem', borderTop: '1px solid var(--border-subtle)' }}>
            <div className="section-header" style={{ marginBottom: '2rem' }}>
              <h2>Pair it thoughtfully</h2>
              <Link to="/collections" className="btn btn-secondary btn-sm">
                View All
              </Link>
            </div>
            <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
