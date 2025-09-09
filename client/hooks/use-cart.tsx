import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { track } from "@/lib/analytics";

export type CartItem = {
  id: string;
  title: string;
  price: number; // per guest or per booking; treat as per booking here
  nights?: number;
  image?: string;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clear: () => void;
  totalItems: number;
  subtotal: number;
};

const CartContext = createContext<CartState | undefined>(undefined);
const STORAGE_KEY = "voyage_cruise_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  // hydrate from storage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
  }, []);

  // persist to storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  const addItem: CartState["addItem"] = (item) => {
    setItems((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      const quantity = item.quantity ?? 1;
      const next = existing
        ? prev.map((p) => (p.id === item.id ? { ...p, quantity: p.quantity + quantity } : p))
        : [...prev, { ...item, quantity } as CartItem];
      track("Item Added to Cart", { id: item.id, title: item.title, price: item.price, quantity });
      return next;
    });
  };

  const removeItem: CartState["removeItem"] = (id) => {
    setItems((prev) => {
      const item = prev.find((p) => p.id === id);
      if (item) track("Cart Removed", { id, title: item.title });
      return prev.filter((p) => p.id !== id);
    });
  };

  const updateQuantity: CartState["updateQuantity"] = (id, quantity) => {
    setItems((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, quantity } : p));
      const item = next.find((p) => p.id === id);
      if (item) track("Cart Quantity Updated", { id, title: item.title, quantity });
      return next;
    });
  };

  const clear = () => {
    setItems([]);
    track("Cart Cleared");
  };

  const { totalItems, subtotal } = useMemo(() => {
    const totalItems = items.reduce((s, i) => s + i.quantity, 0);
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    return { totalItems, subtotal };
  }, [items]);

  const value: CartState = {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clear,
    totalItems,
    subtotal,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
