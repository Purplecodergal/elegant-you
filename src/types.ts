export interface EstimateWindow {
  min: number;
  max: number;
}

export interface ProductOption {
  label: string;
  values: string[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: 'clothing' | 'fragrance';
  subcategory: string;
  price: number;
  currency: string;
  image: string;
  shortDescription: string;
  description: string;
  featured: boolean;
  availability: string;
  availabilityLabel: string;
  estimatedProductionDays: EstimateWindow;
  estimatedShippingDays: EstimateWindow;
  colors: string[];
  colorLabel: string;
  styleTags: string[];
  occasions: string[];
  fitTags?: string[];
  options: ProductOption[];
  priceByOption?: Record<string, number>;
  fabric?: string;
  care: string;
  fitNote?: string;
  scentFamilies?: string[];
  scentIntensity?: string;
  scentNotes?: {
    top: string[];
    heart: string[];
    base: string[];
  };
  longevity?: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  location: string;
  note: string;
}

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  category: 'clothing' | 'fragrance';
  image: string;
  unitPrice: number;
  quantity: number;
  selectedOptions: Record<string, string>;
  estimatedProductionDays: EstimateWindow;
  estimatedShippingDays: EstimateWindow;
}

export interface ConsultationPreferences {
  styleGoal: string;
  stylePresets: string[];
  occasions: string[];
  preferredColors: string[];
  fitPrefs: string[];
  comfortNote: string;
  budget: 'under_125' | '125_200' | '200_300' | 'flexible';
  complexion: 'warm' | 'cool' | 'neutral' | 'olive' | 'deep' | 'skip' | '';
  bodyFitConsent: 'unset' | 'granted' | 'skipped';
  bodyFitNotes: string;
  scentFamilies: string[];
  scentIntensity: 'light' | 'moderate' | 'rich' | '';
}

export interface RecommendationItem {
  productId: string;
  slug: string;
  name: string;
  category: 'clothing' | 'fragrance';
  price: number;
  currency: string;
  image: string;
  shortDescription: string;
  colorLabel: string;
  scentFamilies?: string[] | null;
  reason: string;
  recommendationType: 'ai_suggestion';
}

export interface ColorGuidance {
  heading: string;
  description: string;
  swatches: { name: string; hex: string }[];
}

export interface RecommendationResponse {
  ready: boolean;
  recommendations: RecommendationItem[];
  colorGuidance: ColorGuidance | null;
  summaryMessage: string;
  disclaimer?: string;
  bodyFitUsed?: boolean;
  aiSource?: string;
}

export interface ClientRequestEstimates {
  productionDays: EstimateWindow;
  shippingDays: EstimateWindow;
  totalDays: EstimateWindow;
  disclaimer: string;
}

export interface ClientRequest {
  id: string;
  status:
    | 'draft_notification_failed'
    | 'awaiting_owner_review'
    | 'approved_for_checkout'
    | 'declined'
    | 'ordered';
  notificationStatus: 'pending' | 'unconfigured' | 'failed' | 'sent';
  notificationAttempts: {
    attemptedAt: string;
    provider: string | null;
    ok: boolean;
    code: string;
    reference?: string | null;
    errorDetail?: string | null;
  }[];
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
    name: string;
    category: string;
    image: string;
    quantity: number;
    unitPrice: number;
    selectedOptions: Record<string, string>;
  }[];
  subtotal: number;
  currency: string;
  estimates: ClientRequestEstimates;
  consultationSummary?: Partial<ConsultationPreferences> | null;
  ownerDecision?: {
    decision: 'approve' | 'decline';
    note: string;
    approvedAt: string | null;
    declinedAt: string | null;
    decidedAt: string;
    adjustedProductionDays?: EstimateWindow | null;
  } | null;
  orderNumber?: string | null;
  notifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderRecord {
  orderNumber: string;
  requestId: string;
  contact: { fullName: string; email: string; phone?: string };
  shippingAddress: {
    fullName: string;
    line1: string;
    line2?: string;
    city: string;
    region?: string;
    postalCode: string;
    country: string;
  };
  items: ClientRequest['items'];
  pricing: {
    subtotal: number;
    shippingFee: number;
    total: number;
    currency: string;
  };
  paymentStatus: string;
  paymentNote: string;
  estimates: ClientRequestEstimates & { acknowledgedAt?: string };
  ownerApprovalSnapshot: {
    approvedAt: string;
    ownerNote: string;
  };
  status: 'order_confirmed' | 'in_production' | 'quality_check' | 'shipped' | 'delivered';
  trackingNumber?: string;
  trackingCarrier?: string;
  trackingUrl?: string;
  timeline: {
    stage: string;
    label: string;
    timestamp: string;
    note?: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface IntegrationStatus {
  notification: {
    configured: boolean;
    provider: string | null;
    mode: string;
    missing?: string[];
  };
  ownerPortal: {
    configured: boolean;
    weakToken?: boolean;
  };
  aiEnhancer: {
    configured: boolean;
    provider: string | null;
  };
}
