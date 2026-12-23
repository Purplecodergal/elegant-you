import type {
  ClientRequest,
  ConsultationPreferences,
  IntegrationStatus,
  OrderRecord,
  Product,
  RecommendationResponse,
  Testimonial,
} from '../types';

export class ApiError extends Error {
  status: number;
  code: string;
  payload: Record<string, unknown>;

  constructor(status: number, code: string, message: string, payload: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.payload = payload;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new ApiError(
      res.status,
      String(data.error || 'REQUEST_FAILED'),
      String(data.message || `Request failed with status ${res.status}.`),
      data
    );
  }
  return data as T;
}

export const api = {
  health: () =>
    request<{ ok: boolean; integrations: IntegrationStatus }>('/api/health'),

  getProducts: (params?: { category?: string; featured?: boolean; q?: string }) => {
    const sp = new URLSearchParams();
    if (params?.category) sp.set('category', params.category);
    if (params?.featured) sp.set('featured', 'true');
    if (params?.q) sp.set('q', params.q);
    const qs = sp.toString();
    return request<{ products: Product[] }>(`/api/products${qs ? `?${qs}` : ''}`);
  },

  getProduct: (slug: string) =>
    request<{ product: Product; related: Product[] }>(`/api/products/${encodeURIComponent(slug)}`),

  getTestimonials: () => request<{ testimonials: Testimonial[] }>('/api/testimonials'),

  getRecommendations: (preferences: ConsultationPreferences) =>
    request<RecommendationResponse>('/api/consultation/recommend', {
      method: 'POST',
      body: JSON.stringify({ preferences }),
    }),

  createClientRequest: (payload: {
    contact: {
      fullName: string;
      email: string;
      phone?: string;
      preferredContact: string;
      notes?: string;
    };
    items: {
      productId: string;
      slug: string;
      quantity: number;
      selectedOptions: Record<string, string>;
    }[];
    consultationSummary?: Partial<ConsultationPreferences> | null;
  }) =>
    request<{
      message: string;
      request: ClientRequest;
      requestAccessToken: string;
    }>('/api/client-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  retryNotification: (requestId: string, requestAccessToken: string) =>
    request<{ message: string; request: ClientRequest }>(
      `/api/client-requests/${encodeURIComponent(requestId)}/retry-notification`,
      {
        method: 'POST',
        body: JSON.stringify({ requestAccessToken }),
      }
    ),

  getClientRequest: (requestId: string, opts: { token?: string; email?: string }) => {
    const sp = new URLSearchParams();
    if (opts.token) sp.set('token', opts.token);
    if (opts.email) sp.set('email', opts.email);
    return request<{ request: ClientRequest }>(
      `/api/client-requests/${encodeURIComponent(requestId)}?${sp.toString()}`
    );
  },

  placeOrder: (payload: {
    requestId: string;
    requestAccessToken: string;
    acknowledgedEstimates: boolean;
    shippingAddress: {
      fullName: string;
      line1: string;
      line2?: string;
      city: string;
      region?: string;
      postalCode: string;
      country: string;
    };
  }) =>
    request<{
      message: string;
      order: OrderRecord;
      orderAccessToken: string;
    }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  lookupOrder: (orderNumber: string, opts: { email?: string; token?: string }) => {
    const sp = new URLSearchParams({ orderNumber });
    if (opts.email) sp.set('email', opts.email);
    if (opts.token) sp.set('token', opts.token);
    return request<{ order: OrderRecord }>(`/api/orders/lookup?${sp.toString()}`);
  },

  // Owner Portal endpoints (require OWNER_ADMIN_TOKEN)
  ownerOverview: (ownerToken: string) =>
    request<{
      integrations: IntegrationStatus;
      requests: ClientRequest[];
      orders: OrderRecord[];
    }>('/api/owner/overview', {
      headers: { 'X-Owner-Token': ownerToken },
    }),

  ownerDecideRequest: (
    ownerToken: string,
    requestId: string,
    payload: {
      decision: 'approve' | 'decline';
      note?: string;
      adjustedProductionMin?: number;
      adjustedProductionMax?: number;
    }
  ) =>
    request<{ message: string; request: ClientRequest }>(
      `/api/owner/requests/${encodeURIComponent(requestId)}/decision`,
      {
        method: 'POST',
        headers: { 'X-Owner-Token': ownerToken },
        body: JSON.stringify(payload),
      }
    ),

  ownerUpdateOrderStatus: (
    ownerToken: string,
    orderNumber: string,
    payload: {
      status: OrderRecord['status'];
      note?: string;
      trackingNumber?: string;
      trackingCarrier?: string;
      trackingUrl?: string;
    }
  ) =>
    request<{ message: string; order: OrderRecord }>(
      `/api/owner/orders/${encodeURIComponent(orderNumber)}/status`,
      {
        method: 'POST',
        headers: { 'X-Owner-Token': ownerToken },
        body: JSON.stringify(payload),
      }
    ),
};
