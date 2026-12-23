export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode issues safely
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export const STORAGE_KEYS = {
  cart: 'elegant-you:cart:v1',
  consultation: 'elegant-you:consultation:v1',
  activeRequest: 'elegant-you:active-request:v1',
  lastOrder: 'elegant-you:last-order:v1',
};

export interface SavedRequestRef {
  requestId: string;
  requestAccessToken: string;
  email: string;
  savedAt: string;
}

export interface SavedOrderRef {
  orderNumber: string;
  orderAccessToken: string;
  email: string;
  savedAt: string;
}
