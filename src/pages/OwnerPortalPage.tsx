import { useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, RefreshCw, ShieldCheck, XCircle } from 'lucide-react';
import { api } from '../lib/api';
import type { ClientRequest, IntegrationStatus, OrderRecord } from '../types';
import { formatDateTime, formatMoney } from '../lib/currency';
import { OrderStatusBadge, RequestStatusBadge } from '../components/StatusBadge';

export function OwnerPortalPage() {
  const [token, setToken] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [integrations, setIntegrations] = useState<IntegrationStatus | null>(null);
  const [requests, setRequests] = useState<ClientRequest[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [decisionNotes, setDecisionNotes] = useState<Record<string, string>>({});
  const [orderUpdates, setOrderUpdates] = useState<
    Record<string, { status: OrderRecord['status']; note: string; trackingNumber: string; trackingCarrier: string }>
  >({});

  const loadOverview = async (adminToken: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.ownerOverview(adminToken);
      setIntegrations(res.integrations);
      setRequests(res.requests);
      setOrders(res.orders);
      setUnlocked(true);
    } catch (err) {
      setUnlocked(false);
      setError(err instanceof Error ? err.message : 'Unable to unlock Owner Portal.');
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (reqId: string, decision: 'approve' | 'decline') => {
    setNotice('');
    setError('');
    try {
      const res = await api.ownerDecideRequest(token, reqId, {
        decision,
        note: decisionNotes[reqId] || '',
      });
      setNotice(res.message);
      await loadOverview(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not record decision.');
    }
  };

  const handleOrderUpdate = async (order: OrderRecord) => {
    const draft = orderUpdates[order.orderNumber] || {
      status: order.status,
      note: '',
      trackingNumber: order.trackingNumber || '',
      trackingCarrier: order.trackingCarrier || '',
    };
    setNotice('');
    setError('');
    try {
      const res = await api.ownerUpdateOrderStatus(token, order.orderNumber, draft);
      setNotice(res.message);
      await loadOverview(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update order.');
    }
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-header" style={{ marginBottom: '2rem' }}>
          <div className="section-header-stack">
            <span className="eyebrow">Atelier Administration</span>
            <h1>Owner Review Portal</h1>
            <p className="secondary">
              Protected review console for approving notified client requests and publishing live
              production and shipping updates.
            </p>
          </div>
          {unlocked && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => loadOverview(token)}>
              <RefreshCw size={14} aria-hidden="true" /> Refresh
            </button>
          )}
        </div>

        {!unlocked ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadOverview(token.trim());
            }}
            className="surface surface-lg"
            style={{ maxWidth: 540, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Lock size={18} color="var(--accent-bronze)" aria-hidden="true" />
              <h2 style={{ fontSize: '1.5rem' }}>Enter Owner Access Token</h2>
            </div>
            <p className="secondary" style={{ fontSize: 'var(--text-xs)' }}>
              Set <code>OWNER_ADMIN_TOKEN</code> in your server environment (<code>.env</code>) to
              unlock this portal. No default bypass token exists.
            </p>
            <div className="field">
              <label htmlFor="owner-token">Owner Admin Token</label>
              <input
                id="owner-token"
                type="password"
                className="input"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                required
                placeholder="Enter OWNER_ADMIN_TOKEN"
              />
            </div>
            {error && (
              <div className="notice notice-error" role="alert">
                <AlertCircle size={17} className="notice-icon" aria-hidden="true" />
                <span style={{ fontSize: 'var(--text-xs)' }}>{error}</span>
              </div>
            )}
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <ShieldCheck size={15} aria-hidden="true" />
              {loading ? 'Verifying...' : 'Unlock Portal'}
            </button>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {notice && (
              <div className="notice notice-success" role="status">
                <CheckCircle2 size={17} className="notice-icon" aria-hidden="true" />
                <span>{notice}</span>
              </div>
            )}
            {error && (
              <div className="notice notice-error" role="alert">
                <AlertCircle size={17} className="notice-icon" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {/* Honest Integration Status */}
            {integrations && (
              <div className="surface" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <h2 style={{ fontSize: '1.5rem' }}>Integration Status</h2>
                <div className="pillar-grid">
                  <div className="pillar-card" style={{ padding: '1rem 1.25rem' }}>
                    <span className="detail-label">Owner Notification</span>
                    {integrations.notification.configured ? (
                      <span className="badge badge-success" style={{ alignSelf: 'flex-start' }}>
                        Connected ({integrations.notification.provider})
                      </span>
                    ) : (
                      <span className="badge badge-error" style={{ alignSelf: 'flex-start' }}>
                        Not Configured
                      </span>
                    )}
                    {integrations.notification.missing && integrations.notification.missing.length > 0 && (
                      <p className="muted" style={{ fontSize: '11px' }}>
                        Missing: {integrations.notification.missing.join(', ')}
                      </p>
                    )}
                  </div>
                  <div className="pillar-card" style={{ padding: '1rem 1.25rem' }}>
                    <span className="detail-label">AI Stylist Enhancer</span>
                    <span className="badge badge-neutral" style={{ alignSelf: 'flex-start' }}>
                      {integrations.aiEnhancer.configured
                        ? `LLM Connected (${integrations.aiEnhancer.provider})`
                        : 'Guided Engine Active'}
                    </span>
                  </div>
                  <div className="pillar-card" style={{ padding: '1rem 1.25rem' }}>
                    <span className="detail-label">Owner Portal Auth</span>
                    <span
                      className={`badge ${integrations.ownerPortal.weakToken ? 'badge-warn' : 'badge-success'}`}
                      style={{ alignSelf: 'flex-start' }}
                    >
                      {integrations.ownerPortal.weakToken ? 'Short Token (strengthen)' : 'Protected'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Client Requests */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h2>Client Requests ({requests.length})</h2>
              {requests.length === 0 ? (
                <p className="muted">No client requests recorded yet.</p>
              ) : (
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Request</th>
                        <th>Client</th>
                        <th>Items &amp; Total</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((r) => (
                        <tr key={r.id}>
                          <td>
                            <strong>{r.id}</strong>
                            <div className="muted" style={{ fontSize: '11px' }}>
                              {formatDateTime(r.createdAt)}
                            </div>
                            <div className="muted" style={{ fontSize: '11px' }}>
                              Notification: <strong>{r.notificationStatus}</strong>
                            </div>
                          </td>
                          <td>
                            <div>{r.contact.fullName}</div>
                            <div className="muted" style={{ fontSize: '12px' }}>{r.contact.email}</div>
                            {r.contact.notes && (
                              <div className="secondary" style={{ fontSize: '11px', marginTop: 4, maxWidth: 220 }}>
                                &ldquo;{r.contact.notes}&rdquo;
                              </div>
                            )}
                          </td>
                          <td>
                            {r.items.map((item, idx) => (
                              <div key={idx} style={{ fontSize: '12px' }}>
                                {item.name} &times;{item.quantity}
                              </div>
                            ))}
                            <strong style={{ fontSize: '12px' }}>{formatMoney(r.subtotal)}</strong>
                          </td>
                          <td>
                            <RequestStatusBadge status={r.status} />
                          </td>
                          <td style={{ minWidth: 240 }}>
                            {r.status === 'awaiting_owner_review' ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <input
                                  className="input"
                                  style={{ minHeight: 34, fontSize: '12px' }}
                                  placeholder="Optional owner note..."
                                  value={decisionNotes[r.id] || ''}
                                  onChange={(e) =>
                                    setDecisionNotes((prev) => ({ ...prev, [r.id]: e.target.value }))
                                  }
                                />
                                <div style={{ display: 'flex', gap: '0.4rem' }}>
                                  <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    onClick={() => handleDecision(r.id, 'approve')}
                                  >
                                    <CheckCircle2 size={13} aria-hidden="true" /> Approve
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-danger btn-sm"
                                    onClick={() => handleDecision(r.id, 'decline')}
                                  >
                                    <XCircle size={13} aria-hidden="true" /> Decline
                                  </button>
                                </div>
                              </div>
                            ) : r.status === 'draft_notification_failed' ? (
                              <span className="muted" style={{ fontSize: '11px' }}>
                                Blocked until real owner notification succeeds.
                              </span>
                            ) : (
                              <span className="muted" style={{ fontSize: '11px' }}>
                                {r.ownerDecision?.note || r.orderNumber || 'Completed'}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Confirmed Orders */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h2>Confirmed Orders ({orders.length})</h2>
              {orders.length === 0 ? (
                <p className="muted">No orders confirmed yet.</p>
              ) : (
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Client</th>
                        <th>Status</th>
                        <th>Update Production / Shipping</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => {
                        const draft = orderUpdates[o.orderNumber] || {
                          status: o.status,
                          note: '',
                          trackingNumber: o.trackingNumber || '',
                          trackingCarrier: o.trackingCarrier || '',
                        };
                        return (
                          <tr key={o.orderNumber}>
                            <td>
                              <strong>{o.orderNumber}</strong>
                              <div className="muted" style={{ fontSize: '11px' }}>
                                {formatMoney(o.pricing.total)}
                              </div>
                            </td>
                            <td>
                              <div>{o.contact.fullName}</div>
                              <div className="muted" style={{ fontSize: '12px' }}>{o.contact.email}</div>
                            </td>
                            <td>
                              <OrderStatusBadge status={o.status} />
                            </td>
                            <td style={{ minWidth: 280 }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                <select
                                  className="select"
                                  style={{ minHeight: 34, fontSize: '12px' }}
                                  value={draft.status}
                                  onChange={(e) =>
                                    setOrderUpdates((prev) => ({
                                      ...prev,
                                      [o.orderNumber]: {
                                        ...draft,
                                        status: e.target.value as OrderRecord['status'],
                                      },
                                    }))
                                  }
                                >
                                  <option value="order_confirmed">Confirmed</option>
                                  <option value="in_production">In Production</option>
                                  <option value="quality_check">Quality Check</option>
                                  <option value="shipped">Shipped</option>
                                  <option value="delivered">Delivered</option>
                                </select>
                                <div className="form-grid-2" style={{ gap: '0.4rem' }}>
                                  <input
                                    className="input"
                                    style={{ minHeight: 32, fontSize: '12px' }}
                                    placeholder="Carrier"
                                    value={draft.trackingCarrier}
                                    onChange={(e) =>
                                      setOrderUpdates((prev) => ({
                                        ...prev,
                                        [o.orderNumber]: { ...draft, trackingCarrier: e.target.value },
                                      }))
                                    }
                                  />
                                  <input
                                    className="input"
                                    style={{ minHeight: 32, fontSize: '12px' }}
                                    placeholder="Tracking #"
                                    value={draft.trackingNumber}
                                    onChange={(e) =>
                                      setOrderUpdates((prev) => ({
                                        ...prev,
                                        [o.orderNumber]: { ...draft, trackingNumber: e.target.value },
                                      }))
                                    }
                                  />
                                </div>
                                <input
                                  className="input"
                                  style={{ minHeight: 32, fontSize: '12px' }}
                                  placeholder="Status note for customer..."
                                  value={draft.note}
                                  onChange={(e) =>
                                    setOrderUpdates((prev) => ({
                                      ...prev,
                                      [o.orderNumber]: { ...draft, note: e.target.value },
                                    }))
                                  }
                                />
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={() => handleOrderUpdate(o)}
                                >
                                  Save Update
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
