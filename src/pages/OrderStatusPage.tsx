import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Clock, ExternalLink, Package, Search, Truck } from 'lucide-react';
import { api } from '../lib/api';
import type { OrderRecord } from '../types';
import { formatDateTime, formatDaysWindow, formatMoney } from '../lib/currency';
import { readStorage, type SavedOrderRef, STORAGE_KEYS } from '../lib/storage';
import { OrderStatusBadge } from '../components/StatusBadge';

const STAGE_ORDER: { key: OrderRecord['status']; label: string; description: string }[] = [
  { key: 'order_confirmed', label: 'Order Confirmed', description: 'Approved by owner and queued for the atelier.' },
  { key: 'in_production', label: 'In Production', description: 'Garments are cut/sewn or fragrances blended in small batches.' },
  { key: 'quality_check', label: 'Quality Check', description: 'Final pressing, scent check, and protective packaging.' },
  { key: 'shipped', label: 'Shipped', description: 'Handed to the carrier with tracking updates.' },
  { key: 'delivered', label: 'Delivered', description: 'Arrived at your destination address.' },
];

export function OrderStatusPage() {
  const [searchParams] = useSearchParams();
  const savedRef = readStorage<SavedOrderRef | null>(STORAGE_KEYS.lastOrder, null);

  const [orderNumber, setOrderNumber] = useState(
    searchParams.get('orderNumber') || savedRef?.orderNumber || ''
  );
  const [email, setEmail] = useState(savedRef?.email || '');
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchOrder = async (num: string, opts: { email?: string; token?: string }) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.lookupOrder(num.trim(), opts);
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Unable to locate order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const paramNum = searchParams.get('orderNumber');
    if (paramNum && savedRef && savedRef.orderNumber === paramNum) {
      fetchOrder(paramNum, { token: savedRef.orderAccessToken });
    } else if (!paramNum && savedRef) {
      fetchOrder(savedRef.orderNumber, { token: savedRef.orderAccessToken });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim()) {
      setError('Please enter your order number (for example EY-20261223-XXXXXX).');
      return;
    }
    const useToken =
      savedRef && savedRef.orderNumber.toUpperCase() === orderNumber.trim().toUpperCase()
        ? savedRef.orderAccessToken
        : undefined;
    if (!email.trim() && !useToken) {
      setError('Please enter the email address associated with this order.');
      return;
    }
    fetchOrder(orderNumber, { email: email.trim() || undefined, token: useToken });
  };

  const currentStageIndex = order
    ? STAGE_ORDER.findIndex((s) => s.key === order.status)
    : -1;

  return (
    <section className="section">
      <div className="container-narrow">
        <div className="section-header-stack" style={{ marginBottom: '2rem' }}>
          <span className="eyebrow">Production &amp; Shipping Progress</span>
          <h1>Order Status</h1>
          <p className="secondary">
            Follow verified updates from owner approval through made-to-order production and
            delivery. Dates shown are estimates and may shift.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="surface" style={{ marginBottom: '2rem' }}>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="lookup-order-num">Order Number</label>
              <input
                id="lookup-order-num"
                className="input"
                placeholder="EY-20261223-A1B2C3"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="lookup-order-email">Email Address</label>
              <input
                id="lookup-order-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          {error && (
            <p className="field-error" role="alert" style={{ marginTop: '0.75rem' }}>
              {error}
            </p>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Search size={15} aria-hidden="true" />
              {loading ? 'Checking...' : 'Check Order Status'}
            </button>
            <Link to="/requests" className="btn btn-secondary">
              Checking a Pending Request?
            </Link>
          </div>
        </form>

        {order && (
          <div className="surface surface-lg" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: '1rem',
                paddingBottom: '1.25rem',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <div>
                <span className="detail-label">Confirmed Order</span>
                <h2 style={{ fontSize: '1.9rem', marginTop: 4 }}>{order.orderNumber}</h2>
                <p className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 4 }}>
                  Placed {formatDateTime(order.createdAt)} &middot; Request {order.requestId}
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                <OrderStatusBadge status={order.status} />
                <span className="badge badge-neutral">Verified Store Record</span>
              </div>
            </div>

            {/* Estimate Reminder */}
            <div className="notice notice-info">
              <Clock size={17} className="notice-icon" aria-hidden="true" />
              <div style={{ fontSize: 'var(--text-xs)' }}>
                <strong>Estimated timeline:</strong> Production{' '}
                {formatDaysWindow(order.estimates.productionDays.min, order.estimates.productionDays.max)}{' '}
                &middot; Shipping{' '}
                {formatDaysWindow(order.estimates.shippingDays.min, order.estimates.shippingDays.max)}.{' '}
                {order.estimates.disclaimer}
              </div>
            </div>

            {/* Tracking if available */}
            {order.trackingNumber && (
              <div className="notice notice-success">
                <Truck size={17} className="notice-icon" aria-hidden="true" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <strong>
                    Shipment tracking {order.trackingCarrier ? `(${order.trackingCarrier})` : ''}
                  </strong>
                  <span style={{ fontSize: 'var(--text-sm)' }}>Tracking #: {order.trackingNumber}</span>
                  {order.trackingUrl && (
                    <a
                      href={order.trackingUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 'var(--text-xs)',
                        textDecoration: 'underline',
                      }}
                    >
                      Open carrier tracking <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Progress Timeline */}
            <div>
              <h3 style={{ marginBottom: '1.25rem' }}>Progress Milestones</h3>
              <div className="timeline">
                {STAGE_ORDER.map((stage, idx) => {
                  const isDone = idx < currentStageIndex || order.status === 'delivered';
                  const isCurrent = idx === currentStageIndex && order.status !== 'delivered';
                  const matchingEntry = [...order.timeline].reverse().find((t) => t.stage === stage.key);
                  return (
                    <div
                      key={stage.key}
                      className={`timeline-step${isDone ? ' done' : ''}${isCurrent ? ' current' : ''}`}
                    >
                      <div className="timeline-rail">
                        <div className="timeline-dot">
                          {isDone ? <Check size={13} aria-hidden="true" /> : isCurrent ? <Package size={12} aria-hidden="true" /> : null}
                        </div>
                        {idx < STAGE_ORDER.length - 1 && <div className="timeline-line" />}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{stage.label}</div>
                        <p className="secondary" style={{ fontSize: 'var(--text-xs)' }}>
                          {matchingEntry?.note || stage.description}
                        </p>
                        {matchingEntry && (
                          <p className="muted" style={{ fontSize: '11px', marginTop: 2 }}>
                            {formatDateTime(matchingEntry.timestamp)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Order Items & Owner Approval Snapshot */}
            <div className="form-grid-2" style={{ gap: '1.5rem' }}>
              <div className="detail-list" style={{ gridTemplateColumns: '1fr' }}>
                <span className="detail-label">Pieces in This Order</span>
                {order.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      fontSize: 'var(--text-sm)',
                      paddingBlock: '0.4rem',
                      borderBottom:
                        idx < order.items.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 500 }}>{item.name}</div>
                      <div className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                        {Object.values(item.selectedOptions || {}).join(' · ')} &times; {item.quantity}
                      </div>
                    </div>
                    <span>{formatMoney(item.unitPrice * item.quantity, order.pricing.currency)}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, paddingTop: '0.5rem' }}>
                  <span>Total</span>
                  <span>{formatMoney(order.pricing.total, order.pricing.currency)}</span>
                </div>
              </div>

              <div className="detail-list" style={{ gridTemplateColumns: '1fr', alignContent: 'start' }}>
                <div className="detail-item">
                  <span className="detail-label">Owner Approval Recorded</span>
                  <span style={{ fontSize: 'var(--text-sm)' }}>
                    {formatDateTime(order.ownerApprovalSnapshot.approvedAt)}
                  </span>
                  {order.ownerApprovalSnapshot.ownerNote && (
                    <span className="secondary" style={{ fontSize: 'var(--text-xs)' }}>
                      &ldquo;{order.ownerApprovalSnapshot.ownerNote}&rdquo;
                    </span>
                  )}
                </div>
                <div className="detail-item">
                  <span className="detail-label">Shipping To</span>
                  <span style={{ fontSize: 'var(--text-sm)' }}>
                    {order.shippingAddress.fullName}
                    <br />
                    {order.shippingAddress.line1}
                    {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
                    <br />
                    {order.shippingAddress.city}
                    {order.shippingAddress.region ? `, ${order.shippingAddress.region}` : ''}{' '}
                    {order.shippingAddress.postalCode}
                    <br />
                    {order.shippingAddress.country}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Payment Note</span>
                  <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>{order.paymentNote}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
