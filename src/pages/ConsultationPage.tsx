import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  Edit3,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import {
  type ConsultationStep,
  useConsultation,
} from '../context/ConsultationContext';
import { useCart } from '../context/CartContext';
import { api } from '../lib/api';
import { formatMoney } from '../lib/currency';
import type { Product } from '../types';

const STYLE_PRESETS = [
  'Minimalist',
  'Classic',
  'Romantic',
  'Relaxed',
  'Tailored',
  'Soft',
  'Modern',
  'Warm',
  'Timeless',
  'Bold',
];

const OCCASIONS = [
  'everyday',
  'work',
  'dinner',
  'celebration',
  'wedding',
  'travel',
  'brunch',
  'date',
  'evening',
];

const COLOR_OPTIONS = [
  { id: 'ivory', label: 'Ivory / Pearl', hex: '#F3EDE1' },
  { id: 'oat', label: 'Warm Oat', hex: '#D8C7AE' },
  { id: 'sage', label: 'Dusty Sage', hex: '#98A89B' },
  { id: 'espresso', label: 'Deep Espresso', hex: '#3D2E27' },
  { id: 'rose', label: 'Soft Rose', hex: '#C6A3A6' },
  { id: 'amber', label: 'Warm Amber', hex: '#B8844A' },
  { id: 'white', label: 'Crisp White', hex: '#FFFFFF' },
];

const FIT_PREFS = ['relaxed', 'fluid', 'skimming', 'structured', 'layerable', 'breathable', 'high-rise', 'adjustable'];

const SCENT_FAMILIES = [
  { id: 'fresh', label: 'Fresh', hint: 'Citrus, clean linen, bergamot' },
  { id: 'floral', label: 'Floral', hint: 'Neroli, iris petal, peony' },
  { id: 'woody', label: 'Woody', hint: 'Cedarwood, sandalwood, vetiver' },
  { id: 'warm', label: 'Warm', hint: 'Amber resin, cardamom, cashmere' },
  { id: 'sweet', label: 'Sweet', hint: 'Soft vanilla, fig nectar, tonka' },
];

const STEP_ORDER: ConsultationStep[] = [
  'style',
  'occasion_colors',
  'fit_comfort',
  'budget',
  'body_consent',
  'complexion',
  'fragrance',
  'results',
];

const STEP_LABELS: Record<ConsultationStep, string> = {
  style: 'Your Style First',
  occasion_colors: 'Occasion & Colors',
  fit_comfort: 'Fit & Comfort',
  budget: 'Budget Range',
  body_consent: 'Optional Fit Info',
  complexion: 'Optional Complexion',
  fragrance: 'Fragrance Notes',
  results: 'AI Recommendations',
};

function toggleArray(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((i) => i !== value) : [...list, value];
}

export function ConsultationPage() {
  const navigate = useNavigate();
  const { state, setStep, setPaused, updatePreferences, setResult, setDecision, resetConsultation } =
    useConsultation();
  const { addItem } = useCart();

  const [catalog, setCatalog] = useState<Product[]>([]);
  const [validationError, setValidationError] = useState('');
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [recError, setRecError] = useState('');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [editingNote, setEditingNote] = useState(false);

  useEffect(() => {
    api.getProducts().then((res) => setCatalog(res.products)).catch(() => {});
  }, []);

  const { step, paused, preferences, result, decisions } = state;
  const stepIdx = STEP_ORDER.indexOf(step);
  const progressPct = Math.round(((stepIdx + 1) / STEP_ORDER.length) * 100);

  const handleStyleNext = () => {
    const combined = [preferences.styleGoal.trim(), ...preferences.stylePresets].filter(Boolean).join(' ');
    if (!combined) {
      setValidationError('Please describe the style you have in mind or select at least one style word first.');
      return;
    }
    setValidationError('');
    if (!preferences.styleGoal.trim() && preferences.stylePresets.length > 0) {
      updatePreferences({ styleGoal: preferences.stylePresets.join(', ') });
    }
    setStep('occasion_colors');
  };

  const handleGenerate = async () => {
    const finalStyle =
      preferences.styleGoal.trim() || preferences.stylePresets.join(', ').trim();
    if (!finalStyle) {
      setStep('style');
      setValidationError('Please share your style preference first before requesting suggestions.');
      return;
    }
    setLoadingRecs(true);
    setRecError('');
    try {
      const res = await api.getRecommendations({ ...preferences, styleGoal: finalStyle });
      setResult(res);
      setStep('results');
    } catch (err) {
      setRecError(err instanceof Error ? err.message : 'Unable to generate recommendations right now.');
    } finally {
      setLoadingRecs(false);
    }
  };

  const handleAddApprovedToBag = (productId: string) => {
    const product = catalog.find((p) => p.id === productId);
    if (!product) return;
    const defaults: Record<string, string> = {};
    for (const opt of product.options) {
      defaults[opt.label] = opt.values[0];
    }
    const unitPrice =
      product.priceByOption && defaults[product.options[0]?.label]
        ? product.priceByOption[defaults[product.options[0].label]] ?? product.price
        : product.price;
    addItem(product, defaults, unitPrice, 1);
    setAddedIds((prev) => ({ ...prev, [productId]: true }));
  };

  const approvedCount = Object.values(decisions).filter((d) => d === 'approved').length;

  return (
    <section className="section-tight" style={{ paddingBottom: '5rem' }}>
      <div className="container">
        {/* Top intro & explicit trust banner */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div className="section-header-stack">
            <span className="eyebrow">Personal Style &amp; Fragrance Consultation</span>
            <h1 style={{ fontSize: 'var(--text-3xl)' }}>Tell us your style first.</h1>
            <p className="secondary" style={{ fontSize: 'var(--text-sm)' }}>
              Take your time. Everything here stays private to your consultation until you decide to
              submit a request for owner review.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
              {paused ? 'Resume' : 'Pause'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                resetConsultation();
                setValidationError('');
                setRecError('');
                setAddedIds({});
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              Restart
            </button>
          </div>
        </div>

        <div className="notice notice-ai" style={{ marginBottom: '1.5rem' }} role="note">
          <Sparkles size={17} className="notice-icon" aria-hidden="true" />
          <div style={{ fontSize: 'var(--text-xs)' }}>
            <strong>Transparency notice:</strong> This chat provides <strong>AI recommendations</strong>{' '}
            for inspiration only. It does <strong>not</strong> place, confirm, or guarantee orders.
            Every order request requires owner notification and approval before checkout opens.
          </div>
        </div>

        {paused ? (
          <div className="surface surface-lg" style={{ textAlign: 'center', paddingBlock: '4rem' }}>
            <span className="badge badge-neutral" style={{ marginBottom: '1rem' }}>
              Consultation Paused
            </span>
            <h2>Your progress is safely saved.</h2>
            <p className="secondary" style={{ maxWidth: '48ch', margin: '0.75rem auto 1.75rem' }}>
              You can browse our collections or step away anytime. When you return, pick up right at{' '}
              <strong>{STEP_LABELS[step]}</strong>.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button type="button" className="btn btn-primary" onClick={() => setPaused(false)}>
                <Play size={15} aria-hidden="true" />
                Resume Consultation
              </button>
              <Link to="/collections" className="btn btn-secondary">
                Browse Collections
              </Link>
            </div>
          </div>
        ) : (
          <div className="consult-layout">
            {/* Main Chat Shell */}
            <div className="chat-shell" aria-live="polite">
              <div className="chat-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span className="badge badge-ai">
                    <Sparkles size={12} aria-hidden="true" /> AI Style Assistant
                  </span>
                  <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                    Step {stepIdx + 1} of {STEP_ORDER.length}: {STEP_LABELS[step]}
                  </span>
                </div>
                <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                  Auto-saved locally on your device
                </span>
              </div>
              <div className="chat-progress-bar" aria-hidden="true">
                <div className="chat-progress-fill" style={{ width: `${progressPct}%` }} />
              </div>

              {/* Conversation History */}
              <div className="chat-messages">
                {/* Opening message — strictly NO style suggestion */}
                <div className="msg msg-assistant">
                  <div className="msg-meta">
                    <span>Elegant You Assistant</span>
                    <span className="badge badge-ai" style={{ fontSize: '10px', padding: '1px 6px' }}>
                      Guided Chat
                    </span>
                  </div>
                  <div className="msg-bubble">
                    Welcome to Elegant You. Before I suggest a single garment or fragrance, I would
                    love to hear from you first. In your own words—or by selecting a few cues—what
                    style or feeling are you hoping to express?
                  </div>
                </div>

                {/* Echo customer's style input once entered */}
                {(preferences.styleGoal || preferences.stylePresets.length > 0) && step !== 'style' && (
                  <div className="msg msg-user">
                    <div className="msg-meta">Your style preference</div>
                    <div className="msg-bubble">
                      {preferences.styleGoal || preferences.stylePresets.join(', ')}
                    </div>
                  </div>
                )}

                {stepIdx >= 2 && (preferences.occasions.length > 0 || preferences.preferredColors.length > 0) && (
                  <>
                    <div className="msg msg-assistant">
                      <div className="msg-meta">Occasions &amp; Colors</div>
                      <div className="msg-bubble">
                        Thank you. What occasions are you dressing for, and which colors naturally
                        make you feel most like yourself?
                      </div>
                    </div>
                    <div className="msg msg-user">
                      <div className="msg-meta">Your selection</div>
                      <div className="msg-bubble">
                        {preferences.occasions.length > 0 && (
                          <div>Occasions: {preferences.occasions.join(', ')}</div>
                        )}
                        {preferences.preferredColors.length > 0 && (
                          <div>Colors: {preferences.preferredColors.join(', ')}</div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {stepIdx >= 3 && (preferences.fitPrefs.length > 0 || preferences.comfortNote) && (
                  <div className="msg msg-user">
                    <div className="msg-meta">Fit &amp; Comfort</div>
                    <div className="msg-bubble">
                      {[
                        preferences.fitPrefs.length ? `Fit: ${preferences.fitPrefs.join(', ')}` : '',
                        preferences.comfortNote ? `Comfort: ${preferences.comfortNote}` : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  </div>
                )}

                {stepIdx >= 5 && (
                  <div className="msg msg-user">
                    <div className="msg-meta">Optional Body &amp; Fit Consent</div>
                    <div className="msg-bubble">
                      {preferences.bodyFitConsent === 'granted'
                        ? `Yes, happy to share${preferences.bodyFitNotes ? `: ${preferences.bodyFitNotes}` : '.'}`
                        : 'Skipped body-shape & fit details.'}
                    </div>
                  </div>
                )}

                {stepIdx >= 6 && preferences.complexion && (
                  <div className="msg msg-user">
                    <div className="msg-meta">Complexion Note</div>
                    <div className="msg-bubble">
                      {preferences.complexion === 'skip'
                        ? 'Skipped complexion details.'
                        : `Selected undertone: ${preferences.complexion}`}
                    </div>
                  </div>
                )}

                {step === 'results' && result && (
                  <div className="msg msg-assistant" style={{ maxWidth: '100%', width: '100%' }}>
                    <div className="msg-meta">
                      <span className="badge badge-ai">AI Recommendation — Not a Confirmed Order</span>
                    </div>
                    <div className="msg-bubble" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      <p>{result.summaryMessage}</p>

                      {/* Color Guidance */}
                      {result.colorGuidance && (
                        <div
                          style={{
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: 'var(--radius-md)',
                            padding: '1rem 1.25rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.6rem',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                            <strong style={{ fontSize: 'var(--text-sm)' }}>
                              {result.colorGuidance.heading}
                            </strong>
                            <span className="muted" style={{ fontSize: '11px' }}>
                              Flexible ideas, never rules
                            </span>
                          </div>
                          <p className="secondary" style={{ fontSize: 'var(--text-xs)' }}>
                            {result.colorGuidance.description}
                          </p>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginTop: 4 }}>
                            {result.colorGuidance.swatches.map((s) => (
                              <div
                                key={s.name}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.4rem',
                                  fontSize: 'var(--text-xs)',
                                  padding: '0.3rem 0.65rem',
                                  borderRadius: 'var(--radius-pill)',
                                  border: '1px solid var(--border-subtle)',
                                  background: 'var(--bg-page)',
                                }}
                              >
                                <span
                                  style={{
                                    width: 14,
                                    height: 14,
                                    borderRadius: '50%',
                                    background: s.hex,
                                    border: '1px solid rgba(31,27,24,0.18)',
                                  }}
                                />
                                <span>{s.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Product Recommendation Cards */}
                      <div className="rec-grid">
                        {result.recommendations.map((rec) => {
                          const decision = decisions[rec.productId];
                          const wasAdded = Boolean(addedIds[rec.productId]);
                          return (
                            <article
                              key={rec.productId}
                              className={`rec-card${decision === 'approved' ? ' approved' : ''}${
                                decision === 'rejected' ? ' rejected' : ''
                              }`}
                            >
                              <div className="rec-card-img">
                                <img src={rec.image} alt={rec.name} />
                              </div>
                              <div className="rec-card-body">
                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                                  <span className="badge badge-ai" style={{ fontSize: '10px' }}>
                                    AI Suggestion
                                  </span>
                                  <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                                    {formatMoney(rec.price, rec.currency)}
                                  </span>
                                </div>
                                <h4 style={{ fontSize: '1.15rem' }}>{rec.name}</h4>
                                <p className="secondary" style={{ fontSize: 'var(--text-xs)' }}>
                                  {rec.shortDescription}
                                </p>
                                <p className="muted" style={{ fontSize: '11px', fontStyle: 'italic' }}>
                                  {rec.reason}
                                </p>
                                <div style={{ marginTop: 'auto', paddingTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                                    <button
                                      type="button"
                                      className={`btn btn-sm${decision === 'approved' ? ' btn-accent' : ' btn-secondary'}`}
                                      style={{ flex: 1 }}
                                      onClick={() =>
                                        setDecision(
                                          rec.productId,
                                          decision === 'approved' ? null : 'approved'
                                        )
                                      }
                                    >
                                      <ThumbsUp size={13} aria-hidden="true" />
                                      {decision === 'approved' ? 'Kept' : 'Keep'}
                                    </button>
                                    <button
                                      type="button"
                                      className={`btn btn-sm${decision === 'rejected' ? ' btn-danger' : ' btn-secondary'}`}
                                      style={{ flex: 1 }}
                                      onClick={() =>
                                        setDecision(
                                          rec.productId,
                                          decision === 'rejected' ? null : 'rejected'
                                        )
                                      }
                                    >
                                      <ThumbsDown size={13} aria-hidden="true" />
                                      {decision === 'rejected' ? 'Dismissed' : 'Skip'}
                                    </button>
                                  </div>
                                  {decision === 'approved' && (
                                    <button
                                      type="button"
                                      className="btn btn-primary btn-sm btn-full"
                                      onClick={() => handleAddApprovedToBag(rec.productId)}
                                    >
                                      {wasAdded ? (
                                        <>
                                          <Check size={13} aria-hidden="true" /> Added to Bag
                                        </>
                                      ) : (
                                        <>
                                          <ShoppingBag size={13} aria-hidden="true" /> Add to Bag
                                        </>
                                      )}
                                    </button>
                                  )}
                                  <Link
                                    to={`/products/${rec.slug}`}
                                    className="btn btn-ghost btn-sm btn-full"
                                    style={{ fontSize: '11px' }}
                                  >
                                    View Product Page <ExternalLink size={11} aria-hidden="true" />
                                  </Link>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>

                      <div className="notice notice-warn" style={{ background: 'var(--bg-surface)' }}>
                        <ShieldCheck size={16} className="notice-icon" aria-hidden="true" />
                        <div style={{ fontSize: 'var(--text-xs)' }}>
                          {result.disclaimer}
                          <div style={{ marginTop: '0.6rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => navigate('/cart')}
                            >
                              Continue to Bag &amp; Request Owner Review
                              {approvedCount > 0 ? ` (${approvedCount} kept)` : ''}
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setStep('style')}
                            >
                              <Edit3 size={13} aria-hidden="true" /> Edit Answers &amp; Refresh
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Active Question Composer */}
              {step !== 'results' && (
                <div className="chat-composer">
                  {step === 'style' && (
                    <>
                      <div className="field">
                        <label htmlFor="style-goal">
                          Describe the style or feeling you want <span style={{ color: 'var(--accent-rose)' }}>*</span>
                        </label>
                        <textarea
                          id="style-goal"
                          className="textarea"
                          placeholder="For example: Effortless and polished for workdays, softly romantic for an evening dinner, or calm minimalist layers that feel comfortable all day..."
                          value={preferences.styleGoal}
                          onChange={(e) => {
                            updatePreferences({ styleGoal: e.target.value });
                            if (validationError) setValidationError('');
                          }}
                        />
                        <span className="field-hint">
                          Your style preference must come first—we will not suggest styles until you share yours.
                        </span>
                      </div>
                      <div className="chip-group" aria-label="Optional style word shortcuts">
                        {STYLE_PRESETS.map((preset) => {
                          const selected = preferences.stylePresets.includes(preset);
                          return (
                            <button
                              key={preset}
                              type="button"
                              className={`chip${selected ? ' selected' : ''}`}
                              onClick={() => {
                                const next = toggleArray(preferences.stylePresets, preset);
                                updatePreferences({ stylePresets: next });
                                if (validationError) setValidationError('');
                              }}
                            >
                              {preset}
                            </button>
                          );
                        })}
                      </div>
                      {validationError && (
                        <p className="field-error" role="alert">
                          {validationError}
                        </p>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button type="button" className="btn btn-primary" onClick={handleStyleNext}>
                          Next: Occasion &amp; Colors &rarr;
                        </button>
                      </div>
                    </>
                  )}

                  {step === 'occasion_colors' && (
                    <>
                      <div className="field">
                        <label>What occasions are you dressing for?</label>
                        <div className="chip-group">
                          {OCCASIONS.map((occ) => (
                            <button
                              key={occ}
                              type="button"
                              className={`chip${preferences.occasions.includes(occ) ? ' selected' : ''}`}
                              style={{ textTransform: 'capitalize' }}
                              onClick={() =>
                                updatePreferences({
                                  occasions: toggleArray(preferences.occasions, occ),
                                })
                              }
                            >
                              {occ}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="field">
                        <label>Which colors do you naturally enjoy wearing?</label>
                        <div className="chip-group">
                          {COLOR_OPTIONS.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              className={`chip${preferences.preferredColors.includes(c.id) ? ' selected' : ''}`}
                              onClick={() =>
                                updatePreferences({
                                  preferredColors: toggleArray(preferences.preferredColors, c.id),
                                })
                              }
                            >
                              <span className="chip-swatch" style={{ background: c.hex }} />
                              <span>{c.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <button type="button" className="btn btn-secondary" onClick={() => setStep('style')}>
                          &larr; Back
                        </button>
                        <button type="button" className="btn btn-primary" onClick={() => setStep('fit_comfort')}>
                          Next: Fit &amp; Comfort &rarr;
                        </button>
                      </div>
                    </>
                  )}

                  {step === 'fit_comfort' && (
                    <>
                      <div className="field">
                        <label>How do you like your clothing to feel and sit?</label>
                        <div className="chip-group">
                          {FIT_PREFS.map((f) => (
                            <button
                              key={f}
                              type="button"
                              className={`chip${preferences.fitPrefs.includes(f) ? ' selected' : ''}`}
                              style={{ textTransform: 'capitalize' }}
                              onClick={() =>
                                updatePreferences({ fitPrefs: toggleArray(preferences.fitPrefs, f) })
                              }
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="field">
                        <label htmlFor="comfort-note">Any comfort preferences? (optional)</label>
                        <input
                          id="comfort-note"
                          className="input"
                          placeholder="e.g., breathable fabrics, easy waist, extra sleeve room, soft textures..."
                          value={preferences.comfortNote}
                          onChange={(e) => updatePreferences({ comfortNote: e.target.value })}
                        />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => setStep('occasion_colors')}
                        >
                          &larr; Back
                        </button>
                        <button type="button" className="btn btn-primary" onClick={() => setStep('budget')}>
                          Next: Budget &rarr;
                        </button>
                      </div>
                    </>
                  )}

                  {step === 'budget' && (
                    <>
                      <div className="field">
                        <label>What approximate budget per piece feels comfortable?</label>
                        <div className="chip-group">
                          {[
                            { id: 'under_125', label: 'Under $125' },
                            { id: '125_200', label: '$125 – $200' },
                            { id: '200_300', label: '$200 – $300' },
                            { id: 'flexible', label: 'Flexible / Show options' },
                          ].map((b) => (
                            <button
                              key={b.id}
                              type="button"
                              className={`chip${preferences.budget === b.id ? ' selected' : ''}`}
                              onClick={() =>
                                updatePreferences({
                                  budget: b.id as typeof preferences.budget,
                                })
                              }
                            >
                              {b.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => setStep('fit_comfort')}
                        >
                          &larr; Back
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => setStep('body_consent')}
                        >
                          Next: Optional Fit Info &rarr;
                        </button>
                      </div>
                    </>
                  )}

                  {step === 'body_consent' && (
                    <>
                      <div className="field">
                        <label>
                          Would you like to share optional body-shape or fit details to help us
                          suggest comfortable cuts?
                        </label>
                        <p className="field-hint">
                          Completely optional and strictly consent-based. You can skip this step with
                          no impact on your recommendations. We never ask for exact measurements here.
                        </p>
                        <div className="chip-group" style={{ marginTop: 6 }}>
                          <button
                            type="button"
                            className={`chip${preferences.bodyFitConsent === 'granted' ? ' selected' : ''}`}
                            onClick={() => updatePreferences({ bodyFitConsent: 'granted' })}
                          >
                            Yes, I&apos;d like to share
                          </button>
                          <button
                            type="button"
                            className={`chip${preferences.bodyFitConsent === 'skipped' ? ' selected' : ''}`}
                            onClick={() =>
                              updatePreferences({ bodyFitConsent: 'skipped', bodyFitNotes: '' })
                            }
                          >
                            Prefer to skip
                          </button>
                        </div>
                      </div>
                      {preferences.bodyFitConsent === 'granted' && (
                        <div className="field">
                          <label htmlFor="body-fit-notes">
                            Helpful silhouette or proportion notes (optional)
                          </label>
                          <input
                            id="body-fit-notes"
                            className="input"
                            placeholder="e.g., petite length, prefer waist ease, curvy hip, tall sleeves, draped neckline..."
                            value={preferences.bodyFitNotes}
                            onChange={(e) => updatePreferences({ bodyFitNotes: e.target.value })}
                          />
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <button type="button" className="btn btn-secondary" onClick={() => setStep('budget')}>
                          &larr; Back
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => {
                            if (preferences.bodyFitConsent === 'unset') {
                              updatePreferences({ bodyFitConsent: 'skipped', bodyFitNotes: '' });
                            }
                            setStep('complexion');
                          }}
                        >
                          {preferences.bodyFitConsent === 'granted' ? 'Continue' : 'Skip & Continue'} &rarr;
                        </button>
                      </div>
                    </>
                  )}

                  {step === 'complexion' && (
                    <>
                      <div className="field">
                        <label>
                          Optional: Would you like color suggestions that consider your skin
                          undertone?
                        </label>
                        <p className="field-hint">
                          We offer simple, welcoming color ideas—never rigid rules. Feel free to skip.
                        </p>
                        <div className="chip-group" style={{ marginTop: 6 }}>
                          {[
                            { id: 'warm', label: 'Warm' },
                            { id: 'cool', label: 'Cool' },
                            { id: 'neutral', label: 'Neutral' },
                            { id: 'olive', label: 'Olive' },
                            { id: 'deep', label: 'Deep / Rich' },
                            { id: 'skip', label: 'Skip this question' },
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              className={`chip${preferences.complexion === opt.id ? ' selected' : ''}`}
                              onClick={() =>
                                updatePreferences({
                                  complexion: opt.id as typeof preferences.complexion,
                                })
                              }
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => setStep('body_consent')}
                        >
                          &larr; Back
                        </button>
                        <button type="button" className="btn btn-primary" onClick={() => setStep('fragrance')}>
                          Next: Fragrance Preferences &rarr;
                        </button>
                      </div>
                    </>
                  )}

                  {step === 'fragrance' && (
                    <>
                      <div className="field">
                        <label>Which fragrance families draw you in?</label>
                        <div className="chip-group">
                          {SCENT_FAMILIES.map((sf) => (
                            <button
                              key={sf.id}
                              type="button"
                              className={`chip${preferences.scentFamilies.includes(sf.id) ? ' selected' : ''}`}
                              onClick={() =>
                                updatePreferences({
                                  scentFamilies: toggleArray(preferences.scentFamilies, sf.id),
                                })
                              }
                              title={sf.hint}
                            >
                              <span>{sf.label}</span>
                              <span style={{ fontSize: '11px', opacity: 0.72 }}>({sf.hint.split(',')[0]})</span>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="field">
                        <label>Preferred scent presence (optional)</label>
                        <div className="chip-group">
                          {[
                            { id: 'light', label: 'Light & skin-close' },
                            { id: 'moderate', label: 'Softly noticeable' },
                            { id: 'rich', label: 'Warm & lasting' },
                          ].map((lvl) => (
                            <button
                              key={lvl.id}
                              type="button"
                              className={`chip${preferences.scentIntensity === lvl.id ? ' selected' : ''}`}
                              onClick={() =>
                                updatePreferences({
                                  scentIntensity: lvl.id as typeof preferences.scentIntensity,
                                })
                              }
                            >
                              {lvl.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      {recError && (
                        <p className="field-error" role="alert">
                          {recError}
                        </p>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => setStep('complexion')}
                        >
                          &larr; Back
                        </button>
                        <button
                          type="button"
                          className="btn btn-accent"
                          onClick={handleGenerate}
                          disabled={loadingRecs}
                        >
                          <Sparkles size={15} aria-hidden="true" />
                          {loadingRecs ? 'Preparing Ideas...' : 'See My Recommendations'}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Sidebar: Live Editable Consultation Summary */}
            <aside className="consult-sidebar" aria-label="Your consultation summary">
              <div className="surface" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.25rem' }}>Your Preferences</h3>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setEditingNote((v) => !v)}
                  >
                    <Edit3 size={13} aria-hidden="true" /> Edit
                  </button>
                </div>

                {editingNote && (
                  <p className="muted" style={{ fontSize: '11px', marginBottom: 4 }}>
                    Select any row below to jump straight to that question and edit your answer.
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setStep('style')}
                  className="summary-row"
                  style={{ background: 'none', border: 'none', borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', cursor: 'pointer', width: '100%' }}
                >
                  <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>Style</span>
                  <span style={{ fontSize: 'var(--text-xs)', fontWeight: 500, maxWidth: 180, textAlign: 'right' }}>
                    {preferences.styleGoal || preferences.stylePresets.join(', ') || 'Not shared yet'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep('occasion_colors')}
                  className="summary-row"
                  style={{ background: 'none', border: 'none', borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', cursor: 'pointer', width: '100%' }}
                >
                  <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>Occasions</span>
                  <span style={{ fontSize: 'var(--text-xs)', textAlign: 'right', maxWidth: 180 }}>
                    {preferences.occasions.join(', ') || 'Open'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep('occasion_colors')}
                  className="summary-row"
                  style={{ background: 'none', border: 'none', borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', cursor: 'pointer', width: '100%' }}
                >
                  <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>Colors</span>
                  <span style={{ fontSize: 'var(--text-xs)', textAlign: 'right', maxWidth: 180 }}>
                    {preferences.preferredColors.join(', ') || 'Open'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep('fit_comfort')}
                  className="summary-row"
                  style={{ background: 'none', border: 'none', borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', cursor: 'pointer', width: '100%' }}
                >
                  <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>Fit</span>
                  <span style={{ fontSize: 'var(--text-xs)', textAlign: 'right', maxWidth: 180 }}>
                    {preferences.fitPrefs.join(', ') || 'Open'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep('budget')}
                  className="summary-row"
                  style={{ background: 'none', border: 'none', borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', cursor: 'pointer', width: '100%' }}
                >
                  <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>Budget</span>
                  <span style={{ fontSize: 'var(--text-xs)' }}>
                    {preferences.budget === 'flexible'
                      ? 'Flexible'
                      : preferences.budget === 'under_125'
                        ? 'Under $125'
                        : preferences.budget.replace('_', '–$').replace(/^/, '$')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep('body_consent')}
                  className="summary-row"
                  style={{ background: 'none', border: 'none', borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', cursor: 'pointer', width: '100%' }}
                >
                  <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>Fit Info</span>
                  <span style={{ fontSize: 'var(--text-xs)' }}>
                    {preferences.bodyFitConsent === 'granted' ? 'Consented' : 'Skipped / optional'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep('fragrance')}
                  className="summary-row"
                  style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', width: '100%' }}
                >
                  <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>Fragrance</span>
                  <span style={{ fontSize: 'var(--text-xs)', textAlign: 'right', maxWidth: 180 }}>
                    {preferences.scentFamilies.join(', ') || 'Open'}
                  </span>
                </button>
              </div>

              <div className="notice notice-info" style={{ fontSize: 'var(--text-xs)' }}>
                <ShieldCheck size={16} className="notice-icon" aria-hidden="true" />
                <span>
                  We only collect what you choose to share. Skipped body or complexion details are
                  never saved or forwarded.
                </span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
