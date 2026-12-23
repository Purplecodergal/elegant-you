import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatMoney } from '../lib/currency';
import { EstimateNotice } from './EstimateNotice';

export function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, updateQuantity, removeItem, subtotal, estimates } = useCart();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) setDrawerOpen(false);
      }}
    >
      <div className="drawer-panel">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShoppingBag size={18} aria-hidden="true" />
            <h2 style={{ fontSize: '1.4rem' }}>Your Bag</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close shopping bag"
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '0 1.5rem' }}>
          {items.length === 0 ? (
            <div
              style={{
                paddingBlock: '4rem',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <p className="muted">Your bag is currently empty.</p>
              <Link to="/consultation" className="btn btn-primary btn-sm" onClick={() => setDrawerOpen(false)}>
                Start Personal Consultation
              </Link>
              <Link to="/collections" className="btn btn-secondary btn-sm" onClick={() => setDrawerOpen(false)}>
                Browse Collections
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="cart-item">
                <img src={item.image} alt={item.name} className="cart-item-img" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <Link
                      to={`/products/${item.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      style={{ fontWeight: 500, fontSize: 'var(--text-sm)', lineHeight: 1.35 }}
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 28, height: 28, minWidth: 28 }}
                      onClick={() => removeItem(item.key)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                    {Object.entries(item.selectedOptions)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(' · ')}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: '0.35rem',
                    }}
                  >
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        border: '1px solid var(--border-strong)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 30, height: 30, minWidth: 30 }}
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ paddingInline: '0.5rem', fontSize: 'var(--text-xs)' }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 30, height: 30, minWidth: 30 }}
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <span style={{ fontWeight: 500, fontSize: 'var(--text-sm)' }}>
                      {formatMoney(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div
            style={{
              padding: '1.25rem 1.5rem 1.5rem',
              borderTop: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.9rem',
            }}
          >
            <EstimateNotice
              productionDays={estimates.productionDays}
              shippingDays={estimates.shippingDays}
              compact
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 500 }}>
              <span>Estimated subtotal</span>
              <span>{formatMoney(subtotal)}</span>
            </div>
            <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
              Orders are reviewed and approved by the studio owner before checkout is unlocked.
            </p>
            <Link to="/cart" className="btn btn-primary btn-full" onClick={() => setDrawerOpen(false)}>
              Review Bag &amp; Request Approval
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
