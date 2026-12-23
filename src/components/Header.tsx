import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, Sparkles, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

const NAV_LINKS = [
  { to: '/collections', label: 'Collections' },
  { to: '/collections?category=clothing', label: 'Clothing' },
  { to: '/collections?category=fragrance', label: 'Fragrance' },
  { to: '/consultation', label: 'Style Chat' },
  { to: '/orders', label: 'Order Status' },
];

export function Header() {
  const { itemCount, setDrawerOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-mark" aria-label="Elegant You home">
            <span>Elegant You</span>
            <span className="dot" aria-hidden="true">.</span>
          </Link>

          <nav className="header-nav" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `nav-link${isActive && !item.to.includes('?') ? ' active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <Link to="/consultation" className="btn btn-primary btn-sm" style={{ display: 'inline-flex' }}>
              <Sparkles size={14} aria-hidden="true" />
              <span>Consult</span>
            </Link>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Open shopping bag, ${itemCount} item${itemCount === 1 ? '' : 's'}`}
            >
              <ShoppingBag size={20} aria-hidden="true" />
              {itemCount > 0 && <span className="cart-count">{itemCount}</span>}
            </button>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {NAV_LINKS.map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)}>
              {item.label}
            </Link>
          ))}
          <Link to="/cart" onClick={() => setMobileOpen(false)}>
            Shopping Bag ({itemCount})
          </Link>
          <Link to="/owner" onClick={() => setMobileOpen(false)} style={{ color: 'var(--ink-muted)' }}>
            Owner Portal
          </Link>
        </nav>
      )}
    </>
  );
}
