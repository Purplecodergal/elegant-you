import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import type { Product, Testimonial } from '../types';
import { ProductCard } from '../components/ProductCard';

export function HomePage() {
  const [clothing, setClothing] = useState<Product[]>([]);
  const [fragrances, setFragrances] = useState<Product[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getProducts({ category: 'clothing' }),
      api.getProducts({ category: 'fragrance' }),
      api.getTestimonials(),
    ])
      .then(([c, f, t]) => {
        setClothing(c.products.filter((p) => p.featured).slice(0, 4));
        setFragrances(f.products.slice(0, 3));
        setTestimonials(t.testimonials);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* Editorial Hero */}
      <section className="hero" aria-label="Introduction">
        <div className="hero-media">
          <img
            src="/images/hero-editorial.jpg"
            alt="Warm amber glass perfume bottle resting on travertine stone beside draped ivory silk"
            className="hero-bg-img"
          />
          <div className="hero-scrim" aria-hidden="true" />
          <div className="container">
            <div className="hero-content">
              <span className="eyebrow">Thoughtful Clothing &amp; Small-Batch Fragrance</span>
              <h1>Dress &amp; scent yourself as your best self.</h1>
              <p className="hero-subtitle">
                Elegant You begins with your own vision—never rigid rules. Explore made-to-order
                silhouettes and calm signature fragrances guided by a personal consultation and
                reviewed by our studio owner before every order.
              </p>
              <div className="hero-actions">
                <Link to="/consultation" className="btn btn-primary btn-lg">
                  <Sparkles size={16} aria-hidden="true" />
                  <span>Start Style Consultation</span>
                </Link>
                <Link to="/collections" className="btn btn-secondary btn-lg">
                  <span>Explore Collections</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <div className="hero-trust">
                <span>Inclusive sizing XXS–4XL</span>
                <span>Your style preference first</span>
                <span>Owner-reviewed before checkout</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Journey Pillars */}
      <section className="section section-subtle">
        <div className="container">
          <div className="section-header-center">
            <span className="eyebrow">How Elegant You Works</span>
            <h2>Personal, unhurried, and completely honest</h2>
            <p className="secondary">
              From your first style idea to your package arriving at the door, every step clearly
              separates suggestions from confirmed orders.
            </p>
          </div>
          <div className="pillar-grid">
            <article className="pillar-card">
              <span className="pillar-num">01</span>
              <h4>You lead the style</h4>
              <p className="secondary" style={{ fontSize: 'var(--text-sm)' }}>
                Start by describing the look or feeling you want. Our assistant never pushes a style
                before hearing yours first.
              </p>
            </article>
            <article className="pillar-card">
              <span className="pillar-num">02</span>
              <h4>Consent-first tailoring</h4>
              <p className="secondary" style={{ fontSize: 'var(--text-sm)' }}>
                Optional body-shape, fit, and complexion notes are always respectful and skippable,
                with flexible color ideas rather than rules.
              </p>
            </article>
            <article className="pillar-card">
              <span className="pillar-num">03</span>
              <h4>Owner review before checkout</h4>
              <p className="secondary" style={{ fontSize: 'var(--text-sm)' }}>
                When you are ready, our owner is notified and personally approves your request
                before checkout opens—never bypassed.
              </p>
            </article>
            <article className="pillar-card">
              <span className="pillar-num">04</span>
              <h4>Clear production tracking</h4>
              <p className="secondary" style={{ fontSize: 'var(--text-sm)' }}>
                Review honest made-to-order timelines upfront and follow atelier progress and
                shipping updates on your order status page.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Featured Clothing */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-header-stack">
              <span className="eyebrow">Made-to-Order Wardrobe</span>
              <h2>Featured Clothing</h2>
              <p className="secondary">
                Breathable natural silks, Belgian flax linen, and fluid tailoring crafted in
                inclusive sizes XXS–4XL.
              </p>
            </div>
            <Link to="/collections?category=clothing" className="btn btn-secondary">
              View All Clothing <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <p className="muted">Loading collection...</p>
          ) : (
            <div className="product-grid">
              {clothing.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Consultation Split Banner */}
      <section className="section section-subtle">
        <div className="container">
          <div className="split-grid">
            <div
              style={{
                borderRadius: 'var(--radius-xl)',
                overflow: 'hidden',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface)',
              }}
            >
              <img
                src="/images/silk-midi-dress.jpg"
                alt="Aurelia champagne-ivory silk midi dress from Elegant You"
                style={{ width: '100%', aspectRatio: '4 / 4.3', objectFit: 'cover' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <span className="eyebrow">Guided AI Consultation</span>
              <h2>A calm conversation built around how you want to feel.</h2>
              <p className="secondary" style={{ fontSize: 'var(--text-base)', lineHeight: 1.7 }}>
                Whether you are dressing for a quiet morning, a celebration, or building a versatile
                capsule, our consultation helps you explore silhouettes, flattering color pairings,
                and scent families at your own pace.
              </p>
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                  fontSize: 'var(--text-sm)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <li style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                  <CheckCircle2 size={16} color="var(--accent-sage)" aria-hidden="true" />
                  Pause, restart, or edit your answers anytime
                </li>
                <li style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                  <HeartHandshake size={16} color="var(--accent-sage)" aria-hidden="true" />
                  Review, keep, or reject every suggestion before adding to bag
                </li>
                <li style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                  <ShieldCheck size={16} color="var(--accent-sage)" aria-hidden="true" />
                  AI recommendations are clearly labeled and never place an order
                </li>
              </ul>
              <div style={{ paddingTop: '0.5rem' }}>
                <Link to="/consultation" className="btn btn-primary btn-lg">
                  <Sparkles size={16} aria-hidden="true" />
                  <span>Begin Your Consultation</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Fragrances */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-header-stack">
              <span className="eyebrow">Small-Batch Perfumery</span>
              <h2>Signature Fragrances</h2>
              <p className="secondary">
                Blended in small batches from vegan, phthalate-free ingredients. Start with a 2 ml
                discovery vial or select your signature bottle.
              </p>
            </div>
            <Link to="/collections?category=fragrance" className="btn btn-secondary">
              View All Fragrances <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <p className="muted">Loading fragrances...</p>
          ) : (
            <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
              {fragrances.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="section section-subtle">
        <div className="container">
          <div className="section-header-center">
            <span className="eyebrow">Client Stories</span>
            <h2>Kind words from our community</h2>
            <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
              Sample client stories illustrating the Elegant You consultation and owner-reviewed experience.
            </p>
          </div>
          <div className="testimonial-grid">
            {testimonials.map((item) => (
              <figure key={item.id} className="testimonial-card" style={{ margin: 0 }}>
                <blockquote className="testimonial-quote" style={{ margin: 0 }}>
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="testimonial-author">
                  <strong>{item.author}</strong>
                  <span className="muted">{item.location}</span>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-bronze)', marginTop: 4 }}>
                    {item.note}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
