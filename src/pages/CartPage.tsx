import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Minus, Plus, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useConsultation } from '../context/ConsultationContext';
import { api, ApiError } from '../lib/api';
import { formatMoney } from '../lib/currency';
import { STORAGE_KEYS, writeStorage } from '../lib/storage';
import { EstimateNotice } from '../components/EstimateNotice';
import type { IntegrationStatus } from '../types';

export function CartPage() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, subtotal, estimates } = useCart();
  const { state: consultState } = useConsultation();

  const [integration, setIntegration] = useState<IntegrationStatus | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredContact, setPreferredContact] = useState('email');
  const [notes, setNotes] = useState('');
  const [includeConsultation, setIncludeConsultation] = useState(
    Boolean(consultState.preferences.styleGoal)
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [failedRequest, setFailedRequest] = useState<{
    id: string;
    token: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    api
      .health()
      .then((res) => setIntegration(res.integrations))
      .catch(() => {});
  }, []);

  const buildPayload = () => ({
    contact: {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      preferredContact,
      notes: notes.trim() || undefined,
    },
    items: items.map((i) => ({
      productId: i.productId,
      slug: i.slug,
      quantity: i.quantity,
      selectedOptions: i.selectedOptions,
    })),
    consultationSummary: includeConsultation
      ? {
          styleGoal: consultState.preferences.styleGoal,
          occasions: consultState.preferences.occasions,
          preferredColors: consultState.preferences.preferredColors,
          fitPrefs: consultState.preferences.fitPrefs,
          scentFamilies: consultState.preferences.scentFamilies,
          budget: consultState.preferences.budget,
          bodyFitConsent: consultState.preferences.bodyFitConsent,
          bodyFitNotes:
            consultState.preferences.bodyFitConsent === 'granted'
              ? consultState.preferences.bodyFitNotes
              : '',
        }
      : null,
  });

  const handleRequestApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFailedRequest(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createClientRequest(buildPayload());
      writeStorage(STORAGE_KEYS.activeRequest, {
        requestId: res.request.id,
        requestAccessToken: res.requestAccessToken,
        email: email.trim(),
        savedAt: new Date().toISOString(),
      });
      navigate(`/requests?id=${encodeURIComponent(res.request.id)}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 503 && err.payload.request) {
        const reqObj = err.payload.request as { id: string };
        const reqToken = String(err.payload.requestAccessToken || '');
        writeStorage(STORAGE_KEYS.activeRequest, {
          requestId: reqObj.id,
          requestAccessToken: reqToken,
          email: email.trim(),
          savedAt: new Date().toISOString(),
        });
        setFailedRequest({
          id: reqObj.id,
          token: reqToken,
          message: err.message,
        });
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to submit your request right now. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = async () => {
    if (!failedRequest) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await api.retryNotification(failedRequest.id, failedRequest.token);
      writeStorage(STORAGE_KEYS.activeRequest, {
        requestId: res.request.id,
        requestAccessToken: failedRequest.token,
        email: email.trim(),
        savedAt: new Date().toISOString(),
      });
      navigate(`/requests?id=${encodeURIComponent(res.request.id)}`);
    } catch (err) {
      setFailedRequest({
        ...failedRequest,
        message:
          err instanceof Error
            ? err.message
            : 'The owner notification service is still unavailable. Please try again later.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <section className="section">
        <div className="container-narrow">
          <div className="surface surface-lg" style={{ textAlign: 'center', paddingBlock: '4rem' }}>
            <h1>Your bag is empty</h1>
            <p className="secondary" style={{ marginBlock: '1rem 1.75rem' }}>
              Start with a personal style consultation or browse our made-to-order clothing and
              small-batch fragrances.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Link to="/consultation" className="btn btn-primary">
                Start Style Consultation
              </Link>
              <Link to="/collections" className="btn btn-secondary">
                Browse Collections
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <div className="section-header-stack" style={{ marginBottom: '2rem' }}>
          <span className="eyebrow">Step 1 of 2 &middot; Request Owner Review</span>
          <h1>Your Bag</h1>
          <p className="secondary">
            To protect the quality and personalization of every order, Elegant You notifies the
            studio owner to review and approve your request before checkout opens.
          </p>
        </div>

        <div className="two-col-layout">
          {/* Bag Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="surface">
              {items.map((item) => (
                <div key={item.key} className="cart-item" style={{ paddingBlock: '1.25rem' }}>
                  <img src={item.image} alt={item.name} className="cart-item-img" />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem' }}>
                      <Link to={`/products/${item.slug}`} style={{ fontWeight: 500, fontSize: '1.05rem' }}>
                        {item.name}
                      </Link>
                      <span style={{ fontWeight: 500 }}>
                        {formatMoney(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                    <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                      {Object.entries(item.selectedOptions)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(' · ')}
                    </p>
                    <p className="muted" style={{ fontSize: '11px' }}>
                      Est. production {item.estimatedProductionDays.min}–{item.estimatedProductionDays.max} business days
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.4rem' }}>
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
                          style={{ width: 32, height: 32, minWidth: 32 }}
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          aria-label={`Decrease quantity for ${item.name}`}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ paddingInline: '0.65rem', fontSize: 'var(--text-sm)' }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: 32, height: 32, minWidth: 32 }}
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          aria-label={`Increase quantity for ${item.name}`}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => removeItem(item.key)}
                      >
                        <Trash2 size={14} aria-hidden="true" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1.25rem', fontWeight: 600, fontSize: '1.05rem' }}>
                <span>Estimated subtotal</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              <p className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 4 }}>
                Standard shipping is complimentary on orders of $250 or more ($12 otherwise).
              </p>
            </div>

            <EstimateNotice
              productionDays={estimates.productionDays}
              shippingDays={estimates.shippingDays}
            />
          </div>

          {/* Owner Notification Request Form */}
          <div className="surface" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.6rem' }}>Request Owner Review</h2>
              <p className="secondary" style={{ fontSize: 'var(--text-xs)', marginTop: 4 }}>
                We only collect contact details needed for your review and order updates. No payment
                is collected here.
              </p>
            </div>

            {integration && !integration.notification.configured && (
              <div className="notice notice-warn" role="status">
                <AlertCircle size={17} className="notice-icon" aria-hidden="true" />
                <div style={{ fontSize: 'var(--text-xs)' }}>
                  <strong>Owner notification is not currently connected.</strong> Submitting this form
                  will save a draft request and honestly report that the owner was not notified—we
                  will never bypass owner approval or simulate a notification.
                </div>
              </div>
            )}

            {failedRequest && (
              <div className="notice notice-error" role="alert">
                <AlertCircle size={18} className="notice-icon" aria-hidden="true" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <strong>Request could not be submitted ({failedRequest.id})</strong>
                  <p style={{ fontSize: 'var(--text-xs)' }}>{failedRequest.message}</p>
                  <p style={{ fontSize: '11px', opacity: 0.9 }}>
                    Your draft has not been approved and checkout remains locked. Once the
                    notification service is available, you can safely retry below.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleRetry}
                      disabled={submitting}
                    >
                      <RefreshCw size={13} aria-hidden="true" />
                      {submitting ? 'Retrying...' : 'Retry Owner Notification'}
                    </button>
                    <Link
                      to={`/requests?id=${encodeURIComponent(failedRequest.id)}`}
                      className="btn btn-ghost btn-sm"
                    >
                      View Draft Status
                    </Link>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleRequestApproval} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="field">
                <label htmlFor="req-name">Full Name *</label>
                <input
                  id="req-name"
                  className="input"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>

              <div className="field">
                <label htmlFor="req-email">Email Address *</label>
                <input
                  id="req-email"
                  type="email"
                  className="input"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="req-phone">Phone (optional)</label>
                  <input
                    id="req-phone"
                    type="tel"
                    className="input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
                <div className="field">
                  <label htmlFor="req-pref">Preferred Contact</label>
                  <select
                    id="req-pref"
                    className="select"
                    value={preferredContact}
                    onChange={(e) => setPreferredContact(e.target.value)}
                  >
                    <option value="email">Email</option>
                    <option value="phone">Phone</option>
                    <option value="either">Either</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="req-notes">Notes for the Owner (optional)</label>
                <textarea
                  id="req-notes"
                  className="textarea"
                  style={{ minHeight: 80 }}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Event date, preferred delivery window, or styling questions..."
                />
              </div>

              {consultState.preferences.styleGoal && (
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.5rem',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--ink-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={includeConsultation}
                    onChange={(e) => setIncludeConsultation(e.target.checked)}
                    style={{ marginTop: 3 }}
                  />
                  <span>
                    Include my consultation preferences to help the owner review my selections.
                    {consultState.preferences.bodyFitConsent !== 'granted'
                      ? ' (No body-shape details were shared.)'
                      : ''}
                  </span>
                </label>
              )}

              {error && (
                <p className="field-error" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}>
                <ShieldCheck size={16} aria-hidden="true" />
                {submitting ? 'Sending to Owner...' : 'Notify Owner & Request Approval'}
              </button>
              <p className="muted" style={{ fontSize: '11px', textAlign: 'center' }}>
                Already submitted a request? <Link to="/requests" style={{ textDecoration: 'underline' }}>Check review status</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
