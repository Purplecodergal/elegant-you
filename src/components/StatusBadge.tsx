import { AlertCircle, CheckCircle2, Clock, PackageCheck, Sparkles, Truck, XCircle } from 'lucide-react';
import type { ClientRequest, OrderRecord } from '../types';

export function RequestStatusBadge({ status }: { status: ClientRequest['status'] }) {
  switch (status) {
    case 'awaiting_owner_review':
      return (
        <span className="badge badge-warn">
          <Clock size={12} aria-hidden="true" /> Awaiting Owner Review
        </span>
      );
    case 'approved_for_checkout':
      return (
        <span className="badge badge-success">
          <CheckCircle2 size={12} aria-hidden="true" /> Approved for Checkout
        </span>
      );
    case 'ordered':
      return (
        <span className="badge badge-info">
          <PackageCheck size={12} aria-hidden="true" /> Order Placed
        </span>
      );
    case 'declined':
      return (
        <span className="badge badge-error">
          <XCircle size={12} aria-hidden="true" /> Declined by Owner
        </span>
      );
    case 'draft_notification_failed':
    default:
      return (
        <span className="badge badge-error">
          <AlertCircle size={12} aria-hidden="true" /> Not Submitted — Retry Needed
        </span>
      );
  }
}

export function OrderStatusBadge({ status }: { status: OrderRecord['status'] }) {
  switch (status) {
    case 'order_confirmed':
      return (
        <span className="badge badge-info">
          <CheckCircle2 size={12} aria-hidden="true" /> Confirmed
        </span>
      );
    case 'in_production':
      return (
        <span className="badge badge-warn">
          <Clock size={12} aria-hidden="true" /> In Production
        </span>
      );
    case 'quality_check':
      return (
        <span className="badge badge-info">
          <Sparkles size={12} aria-hidden="true" /> Quality Check
        </span>
      );
    case 'shipped':
      return (
        <span className="badge badge-success">
          <Truck size={12} aria-hidden="true" /> Shipped
        </span>
      );
    case 'delivered':
      return (
        <span className="badge badge-success">
          <PackageCheck size={12} aria-hidden="true" /> Delivered
        </span>
      );
  }
}
