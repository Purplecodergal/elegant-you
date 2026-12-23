import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product } from '../types';
import { readStorage, STORAGE_KEYS, writeStorage } from '../lib/storage';

interface CartContextValue {
  items: CartItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (
    product: Product,
    selectedOptions: Record<string, string>,
    unitPrice: number,
    quantity?: number
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  estimates: {
    productionDays: { min: number; max: number };
    shippingDays: { min: number; max: number };
    totalDays: { min: number; max: number };
  };
}

const CartContext = createContext<CartContextValue | null>(null);

function makeKey(productId: string, options: Record<string, string>) {
  const sorted = Object.keys(options)
    .sort()
    .map((k) => `${k}:${options[k]}`)
    .join('|');
  return `${productId}__${sorted}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.cart, items);
  }, [items]);

  const addItem = (
    product: Product,
    selectedOptions: Record<string, string>,
    unitPrice: number,
    quantity = 1
  ) => {
    const key = makeKey(product.id, selectedOptions);
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(20, i.quantity + quantity) } : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          category: product.category,
          image: product.image,
          unitPrice,
          quantity: Math.max(1, quantity),
          selectedOptions,
          estimatedProductionDays: product.estimatedProductionDays,
          estimatedShippingDays: product.estimatedShippingDays,
        },
      ];
    });
    setDrawerOpen(true);
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(key);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(20, quantity) } : i))
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => setItems([]);

  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0), [items]);

  const estimates = useMemo(() => {
    let prodMin = 0;
    let prodMax = 0;
    let shipMin = 3;
    let shipMax = 6;
    for (const item of items) {
      prodMin = Math.max(prodMin, item.estimatedProductionDays?.min || 5);
      prodMax = Math.max(prodMax, item.estimatedProductionDays?.max || 10);
      shipMin = Math.max(shipMin, item.estimatedShippingDays?.min || 3);
      shipMax = Math.max(shipMax, item.estimatedShippingDays?.max || 6);
    }
    if (prodMin === 0) {
      prodMin = 5;
      prodMax = 10;
    }
    return {
      productionDays: { min: prodMin, max: prodMax },
      shippingDays: { min: shipMin, max: shipMax },
      totalDays: { min: prodMin + shipMin, max: prodMax + shipMax },
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        drawerOpen,
        setDrawerOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        itemCount,
        subtotal,
        estimates,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
