"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { maxQuantity, resolveCart, type CartItem } from "@/lib/cart";

const key = "aarach-cart-v1";
// Keep carts created before the rebrand until their next update.
const previousCartKey = "aarvex-cart-v1";
const empty: CartItem[] = [];
const serverSnapshot = { items: empty, ready: false };
let snapshot = { items: empty, ready: true };
let cachedValue: string | null | undefined;
const listeners = new Set<() => void>();

function read() {
  try {
    const value = localStorage.getItem(key) ?? localStorage.getItem(previousCartKey);
    if (value === cachedValue) return snapshot;
    cachedValue = value;
    let parsed: unknown;
    try {
      parsed = JSON.parse(value ?? "[]");
    } catch {
      parsed = [];
    }
    const items = Array.isArray(parsed) ? parsed.filter((item): item is CartItem =>
      item && typeof item.slug === "string" && typeof item.planId === "string" &&
      Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= maxQuantity
    ) : empty;
    snapshot = { items, ready: true };
  } catch {
    // Keep the in-memory cart usable when storage is unavailable.
  }
  return snapshot;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", emit);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", emit);
  };
}

function save(items: CartItem[]) {
  snapshot = { items, ready: true };
  const value = JSON.stringify(items);
  try {
    localStorage.setItem(key, value);
    cachedValue = value;
  } catch {
    // The latest selection remains available in this tab.
  }
  emit();
}

const CartContext = createContext<{
  add: (slug: string, planId: string, name?: string) => boolean;
  additionVersion: number;
  update: (slug: string, planId: string, quantity: number) => void;
} | null>(null);

export function useCart() {
  const actions = useContext(CartContext);
  const { items, ready } = useSyncExternalStore(subscribe, read, () => serverSnapshot);
  if (!actions) throw new Error("El carrito requiere CartProvider.");
  const lines = resolveCart(items);
  return { ...actions, lines, ready, count: lines.reduce((sum, line) => sum + line.quantity, 0) };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<{ text: string } | null>(null);
  const [additionVersion, setAdditionVersion] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function update(slug: string, planId: string, quantity: number) {
    const items = read().items;
    const same = (item: CartItem) => item.slug === slug && item.planId === planId;
    const other = items.filter((item) => !same(item));
    const next = { slug, planId, quantity: Math.min(quantity, maxQuantity) };
    save(quantity <= 0 ? other : items.some(same)
      ? items.map((item) => same(item) ? next : item)
      : [...other, next]);
  }

  function add(slug: string, planId: string, name?: string) {
    const quantity = read().items.find((item) => item.slug === slug && item.planId === planId)?.quantity ?? 0;
    if (quantity >= maxQuantity) {
      if (name) setNotice({ text: `Límite de unidades: ${name}` });
      return false;
    }

    update(slug, planId, quantity + 1);
    setAdditionVersion((version) => version + 1);
    if (name) setNotice({ text: `Añadido: ${name}` });
    return true;
  }

  return (
    <CartContext.Provider value={{ add, update, additionVersion }}>
      {children}
      <div className="toast-position" role="status" aria-live="polite">
        <AnimatePresence>
          {notice && <motion.div className="toast" initial={reduced ? false : { y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }} exit={reduced ? undefined : { y: 8, opacity: 0 }} transition={{ duration: 0.18 }}>
            <Check size={18} aria-hidden="true" />
            <span>{notice.text}</span>
            <Link href="/carrito" onClick={() => setNotice(null)}>Ver carrito</Link>
            <button className="icon-button" onClick={() => setNotice(null)} aria-label="Cerrar aviso"><X size={17} /></button>
          </motion.div>}
        </AnimatePresence>
      </div>
    </CartContext.Provider>
  );
}

