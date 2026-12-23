import { Clock } from 'lucide-react';
import type { EstimateWindow } from '../types';
import { formatDaysWindow, formatEstimatedDateRange } from '../lib/currency';

export function EstimateNotice({
  productionDays,
  shippingDays,
  compact = false,
}: {
  productionDays: EstimateWindow;
  shippingDays: EstimateWindow;
  compact?: boolean;
}) {
  const totalMin = productionDays.min + shippingDays.min;
  const totalMax = productionDays.max + shippingDays.max;

  return (
    <div className="notice notice-info" role="note">
      <Clock size={18} className="notice-icon" aria-hidden="true" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        <strong style={{ fontWeight: 600 }}>
          Estimated made-to-order timeline
        </strong>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.25rem', fontSize: 'var(--text-xs)' }}>
          <span>
            <strong>Production:</strong> {formatDaysWindow(productionDays.min, productionDays.max)}
          </span>
          <span>
            <strong>Shipping:</strong> {formatDaysWindow(shippingDays.min, shippingDays.max)}
          </span>
          <span>
            <strong>Est. arrival:</strong> {formatEstimatedDateRange(totalMin, totalMax)}
          </span>
        </div>
        {!compact && (
          <p style={{ fontSize: 'var(--text-xs)', opacity: 0.9 }}>
            All production and delivery dates are good-faith estimates for made-to-order garments and
            small-batch fragrances, and may change due to atelier capacity, fabric availability, quality
            finishing, or carrier delays.
          </p>
        )}
      </div>
    </div>
  );
}
