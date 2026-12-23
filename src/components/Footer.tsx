import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Link to="/" className="brand-mark" style={{ color: 'var(--ink-inverse)' }}>
              <span>Elegant You</span>
              <span className="dot" aria-hidden="true">.</span>
            </Link>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-inverse-muted)', maxWidth: '38ch' }}>
              Thoughtfully selected clothing and small-batch fragrances personalized around your own
              style, comfort, and scent preferences—never rules.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Shop</h3>
            <ul className="footer-links">
              <li><Link to="/collections">All Collections</Link></li>
              <li><Link to="/collections?category=clothing">Clothing</Link></li>
              <li><Link to="/collections?category=fragrance">Fragrances</Link></li>
              <li><Link to="/consultation">Personal Style Chat</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Client Care</h3>
            <ul className="footer-links">
              <li><Link to="/orders">Track Order Status</Link></li>
              <li><Link to="/requests">Request Review Status</Link></li>
              <li><Link to="/cart">Your Bag &amp; Estimates</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Atelier</h3>
            <ul className="footer-links">
              <li><Link to="/owner">Owner Review Portal</Link></li>
              <li><span style={{ fontSize: 'var(--text-xs)' }}>Made-to-order timelines are estimates and may vary.</span></li>
              <li><span style={{ fontSize: 'var(--text-xs)' }}>Every order is owner-reviewed before checkout.</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Elegant You Atelier. All rights reserved.</span>
          <span>Inclusive sizing XXS–4XL &middot; Small-batch cruelty-free fragrances</span>
        </div>
      </div>
    </footer>
  );
}
