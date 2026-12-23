import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Clock, RefreshCw, Search, XCircle } from 'lucide-react';
import { api } from '../lib/api';
import type { ClientRequest } from '../types';
import { formatDateTime, formatMoney } from '../lib/currency';
import { readStorage, type SavedRequestRef, STORAGE_KEYS } from '../lib/storage';
import { RequestStatusBadge } from '../components/StatusBadge';
import { EstimateNotice } from '../components/EstimateNotice';

export function RequestStatusPage() {
  const [searchParams] = useSearchParams();
  const saved = readStorage<SavedRequestRef | null>(STORAGE_KEYS.activeRequest, null);

  const [requestId, setRequestId] = useState(searchParams.get('id') || saved?.requestId || '');
  const [email, setEmail] = useState(saved?.email || '');
  const [record, setRecord] = useState<ClientRequest | null>(null);
  const [loading, setLoading] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadRequest = async (id: string, opts: { token?: string; email?: string }) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getClientRequest(id.trim(), opts);
      setRecord(res.request);
    } catch (err) {
      setRecord(null);
      setError(err instanceof Error ? err.message : 'Unable to find that request.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const paramId = searchParams.get('id');
    const targetId = paramId || saved?.requestId;
    if (targetId && saved && saved.requestId === targetId) {
      loadRequest(targetId, { token: saved.requestAccessToken });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestId.trim()) {
      setError('Please enter your request ID.');
      return;
    }
    const useToken =
      saved && saved.requestId === requestId.trim() ? saved.requestAccessToken : undefined;
    if (!useToken && !email.trim()) {
      setError('Please enter the email address used on your request.');
      return;
    }
    loadRequest(requestId, { token: useToken, email: email.trim() || undefined });
  };

  const handleRetry = async () => {
    if (!record || !saved || saved.requestId !== record.id) return;
    setRetrying(true);
    setFeedback('');
    setError('');
    try {
      const res = await api.retryNotification(record.id, saved.requestAccessToken);
      setRecord(res.request);
      setFeedback(res.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'The owner notification service is still unavailable. Please retry shortly.'
      );
      loadRequest(record.id, { token: saved.requestAccessToken });
    } finally {
      setRetrying(false);
    }
  };

  return (
    <section className="section">
      <div className="container-narrow">
        <div className="section-header-stack" style={{ marginBottom: '2rem' }}>
          <span className="eyebrow">Owner Review Workflow</span>
          <h1>Request Status</h1>
          <p className="secondary">
            Track whether your request has been delivered to the studio owner and approved for
            checkout.
          </p>
        </div>

        <form onSubmit={handleLookup} className="surface" style={{ marginBottom: '2rem' }}>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="lookup-req-id">Request ID</label>
              <input
                id="lookup-req-id"
                className="input"
                placeholder="REQ-20261223-XXXXXX"
                value={requestId}
                onChange={(e) => setRequestId(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="lookup-req-email">Email Address</label>
              <input
                id="lookup-req-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Search size={15} aria-hidden="true" />
              {loading ? 'Refreshing...' : 'Check Status'}
            </button>
            {record && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  loadRequest(record.id, {
                    token:
                      saved && saved.requestId === record.id
                        ? saved.requestAccessToken
                        : undefined,
                    email: email.trim() || undefined,
                  })
                }
              >
                <RefreshCw size={14} aria-hidden="true" /> Refresh
              </button>
            )}
          </div>
          {error && (
            <p className="field-error" role="alert" style={{ marginTop: '0.75rem' }}>
              {error}
            </p>
          )}
          {feedback && (
            <div className="notice notice-success" style={{ marginTop: '0.75rem' }} role="status">
              <CheckCircle2 size={17} className="notice-icon" aria-hidden="true" />
              <span>{feedback}</span>
            </div>
          )}
        </form>

        {record && (
          <div className="surface surface-lg" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <span className="detail-label">Client Request</span>
                <h2 style={{ fontSize: '1.85rem', marginTop: 4 }}>{record.id}</h2>
                <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                  Created {formatDateTime(record.createdAt)} &middot; Notification:{' '}
                  <strong>{record.notificationStatus}</strong>
                </p>
              </div>
              <RequestStatusBadge status={record.status} />
            </div>

            {record.status === 'draft_notification_failed' && (
              <div className="notice notice-error" role="alert">
                <AlertCircle size={18} className="notice-icon" aria-hidden="true" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <strong>The owner has NOT been notified yet.</strong>
                  <p style={{ fontSize: 'var(--text-xs)' }}>
                    Your request could not be delivered through the configured notification service (
                    {record.notificationStatus}). Checkout remains strictly locked until notification
                    and owner approval both succeed.
                  </p>
                  {saved && saved.requestId === record.id && (
                    <div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={handleRetry}
                        disabled={retrying}
                      >
                        <RefreshCw size={13} aria-hidden="true" />
                        {retrying ? 'Retrying...' : 'Retry Notification Safely'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {record.status === 'awaiting_owner_review' && (
              <div className="notice notice-warn" role="status">
                <Clock size={18} className="notice-icon" aria-hidden="true" />
                <div style={{ fontSize: 'var(--text-xs)' }}>
                  <strong>Owner notified — awaiting review.</strong> Your notification was delivered
                  on {formatDateTime(record.notifiedAt)}. Checkout will unlock as soon as the owner
                  approves your request.
                </div>
              </div>
            )}

            {record.status === 'approved_for_checkout' && (
              <div className="notice notice-success" role="status">
                <CheckCircle2 size={18} className="notice-icon" aria-hidden="true" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <strong>Approved for checkout!</strong>
                  <p style={{ fontSize: 'var(--text-xs)' }}>
                    Approved {formatDateTime(record.ownerDecision?.approvedAt)}.
                    {record.ownerDecision?.note ? ` Owner note: "${record.ownerDecision.note}"` : ''}
                  </p>
                  <div>
                    <Link
                      to={`/checkout?requestId=${encodeURIComponent(record.id)}`}
                      className="btn btn-primary btn-sm"
                    >
                      Continue to Checkout <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {record.status === 'declined' && (
              <div className="notice notice-error">
                <XCircle size={18} className="notice-icon" aria-hidden="true" />
                <div style={{ fontSize: 'var(--text-xs)' }}>
                  <strong>Request declined by owner.</strong>{' '}
                  {record.ownerDecision?.note || 'Please reach out or adjust your selections.'}
                </div>
              </div>
            )}

            {record.status === 'ordered' && record.orderNumber && (
              <div className="notice notice-info">
                <CheckCircle2 size={18} className="notice-icon" aria-hidden="true" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <strong>Order confirmed: {record.orderNumber}</strong>
                  <Link
                    to={`/orders?orderNumber=${encodeURIComponent(record.orderNumber)}`}
                    className="btn btn-primary btn-sm"
                    style={{ alignSelf: 'flex-start' }}
                  >
                    Track Order Progress <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}

            <EstimateNotice
              productionDays={
                record.ownerDecision?.adjustedProductionDays || record.estimates.productionDays
              }
              shippingDays={record.estimates.shippingDays}
            />

            <div className="detail-list" style={{ gridTemplateColumns: '1fr' }}>
              <span className="detail-label">Selected Pieces</span>
              {record.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    fontSize: 'var(--text-sm)',
                    paddingBlock: '0.4rem',
                    borderBottom:
                      idx < record.items.length - 1 ? '1px solid var(--border-subtle)' : 'none',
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
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, paddingTop: '0.5rem' }}>
                <span>Estimated subtotal</span>
                <span>{formatMoney(record.subtotal)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
