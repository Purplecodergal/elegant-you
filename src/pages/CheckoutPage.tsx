import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import type { ClientRequest } from '../types';
import { formatDateTime, formatMoney } from '../lib/currency';
import { readStorage, type SavedRequestRef, STORAGE_KEYS, writeStorage } from '../lib/storage';
import { useCart } from '../context/CartContext';
import { EstimateNotice } from '../components/EstimateNotice';

export function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const saved = readStorage<SavedRequestRef | null>(STORAGE_KEYS.activeRequest, null);
  const requestId = searchParams.get('requestId') || saved?.requestId || '';

  const [record, setRecord] = useState<ClientRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [fullName, setFullName] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);

  useEffect(() => {
    if (!requestId || !saved || saved.requestId !== requestId) {
      setLoading(false);
      return;
    }
    api
      .getClientRequest(requestId, { token: saved.requestAccessToken })
      .then((res) => {
        setRecord(res.request);
        setFullName(res.request.contact.fullName || '');
      })
      .catch((err) => setError(err.message || 'Could not verify request approval.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId]);

  if (loading) {
    return (
      <section className="section">
        <div className="container-narrow">
          <p className="muted">Verifying owner approval...</p>
        </div>
      </section>
    );
  }

  if (!record || record.status !== 'approved_for_checkout' || !saved) {
    return (
      <section className="section">
        <div className="container-narrow">
          <div className="surface surface-lg" style={{ textAlign: 'center', paddingBlock: '4rem' }}>
            <div style={{ display: 'inline-flex', padding: '0.85rem', borderRadius: '50%', background: 'var(--status-warn-bg)', color: 'var(--status-warn-ink)', marginBottom: '1rem' }}>
              <Lock size={24} aria-hidden="true" />
            </div>
            <h1>Checkout requires owner approval</h1>
            <p className="secondary" style={{ maxWidth: '50ch', margin: '0.75rem auto 1.75rem' }}>
              {record
                ? `Your request (${record.id}) currently has status "${record.status.replace(/_/g, ' ')}". Checkout remains locked until the owner has been notified and approved proceeding.`
                : 'No owner-approved request is active in this browser session. Submit your bag for owner review first.'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Link to={record ? `/requests?id=${encodeURIComponent(record.id)}` : '/requests'} className="btn btn-primary">
                Check Request Status
              </Link>
              <Link to="/cart" className="btn btn-secondary">
                Return to Bag
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const shippingFee = record.subtotal >= 250 ? 0 : 12;
  const total = record.subtotal + shippingFee;
  const prodDays =
    record.ownerDecision?.adjustedProductionDays || record.estimates.productionDays;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!acknowledged) {
      setError(
        'Please confirm that you understand made-to-order production and delivery dates are estimates and may change.'
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.placeOrder({
        requestId: record.id,
        requestAccessToken: saved.requestAccessToken,
        acknowledgedEstimates: true,
        shippingAddress: {
          fullName: fullName.trim(),
          line1: line1.trim(),
          line2: line2.trim(),
          city: city.trim(),
          region: region.trim(),
          postalCode: postalCode.trim(),
          country: country.trim(),
        },
      });
      writeStorage(STORAGE_KEYS.lastOrder, {
        orderNumber: res.order.orderNumber,
        orderAccessToken: res.orderAccessToken,
        email: record.contact.email,
        savedAt: new Date().toISOString(),
      });
      clearCart();
      navigate(`/orders?orderNumber=${encodeURIComponent(res.order.orderNumber)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-header-stack" style={{ marginBottom: '2rem' }}>
          <span className="eyebrow">Step 2 of 2 &middot; Owner Approved</span>
          <h1>Checkout</h1>
        </div>

        <div className="notice notice-success" style={{ marginBottom: '1.75rem' }}>
          <CheckCircle2 size={18} className="notice-icon" aria-hidden="true" />
          <div style={{ fontSize: 'var(--text-xs)' }}>
            <strong>Approved by studio owner</strong> on{' '}
            {formatDateTime(record.ownerDecision?.approvedAt)} for request {record.id}.
            {record.ownerDecision?.note ? ` Note: "${record.ownerDecision.note}"` : ''}
          </div>
        </div>

        <div className="two-col-layout">
          <form onSubmit={handlePlaceOrder} className="surface" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h2 style={{ fontSize: '1.55rem' }}>Shipping Details</h2>
            <div className="field">
              <label htmlFor="ship-name">Recipient Full Name *</label>
              <input id="ship-name" className="input" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="ship-line1">Street Address *</label>
              <input id="ship-line1" className="input" required value={line1} onChange={(e) => setLine1(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="ship-line2">Apartment, Suite, etc. (optional)</label>
              <input id="ship-line2" className="input" value={line2} onChange={(e) => setLine2(e.target.value)} />
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="ship-city">City *</label>
                <input id="ship-city" className="input" required value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="ship-region">State / Region</label>
                <input id="ship-region" className="input" value={region} onChange={(e) => setRegion(e.target.value)} />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="ship-postal">Postal Code *</label>
                <input id="ship-postal" className="input" required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="ship-country">Country *</label>
                <input id="ship-country" className="input" required value={country} onChange={(e) => setCountry(e.target.value)} />
              </div>
            </div>

            <EstimateNotice productionDays={prodDays} shippingDays={record.estimates.shippingDays} />

            <label style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', fontSize: 'var(--text-sm)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                style={{ marginTop: 4 }}
              />
              <span>
                I understand that made-to-order production and shipping timeframes are{' '}
                <strong>estimates and may change</strong>.
              </span>
            </label>

            <div className="notice notice-info" style={{ fontSize: 'var(--text-xs)' }}>
              <AlertCircle size={16} className="notice-icon" aria-hidden="true" />
              <span>
                No card is charged here. Once placed, your order is recorded with invoice-pending
                payment status and live production tracking.
              </span>
            </div>

            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}>
              <ShieldCheck size={16} aria-hidden="true" />
              {submitting ? 'Confirming Order...' : `Confirm Order — ${formatMoney(total)}`}
            </button>
          </form>

          <aside className="surface" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.35rem' }}>Order Summary</h3>
            {record.items.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  fontSize: 'var(--text-sm)',
                  paddingBottom: '0.6rem',
                  borderBottom: '1px solid var(--border-subtle)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 500 }}>{item.name}</div>
                  <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                    {Object.values(item.selectedOptions || {}).join(' · ')} &times; {item.quantity}
                  </div>
                </div>
                <span>{formatMoney(item.unitPrice * item.quantity)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
              <span className="secondary">Subtotal</span>
              <span>{formatMoney(record.subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
              <span className="secondary">Shipping</span>
              <span>{shippingFee === 0 ? 'Complimentary' : formatMoney(shippingFee)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '1.05rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-subtle)' }}>
              <span>Total</span>
              <span>{formatMoney(total)}</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
