"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { maxQuantity, readCart, resolveCart, resolveGroups, type CartItem } from "@/lib/cart";
import { localState } from "@/lib/local-state";
import { priceWeb, resolvePlan } from "@/lib/web-pricing";
import type { PlanChoice } from "@/lib/web-config";
import type { StoreData } from "@/lib/store-catalog";
import { useCartThread } from "./cart-thread";

const storage = localState("aarach-cart-v1", readCart(null), readCart, "aarvex-cart-v1");
const StoreContext = createContext<StoreData | null>(null);

export function useStoreData() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("El catálogo requiere CartProvider.");
  return store;
}

const CartContext = createContext<{
  add: (slug: string, planId: string, name?: string, source?: HTMLElement) => boolean;
  saveGroup: (choices: readonly PlanChoice[], options?: { id?: string; name?: string; source?: HTMLElement }) => boolean;
  removeGroup: (id: string) => void;
  additionVersion: number;
  update: (slug: string, planId: string, quantity: number) => void;
} | null>(null);

export function useCartActions() {
  const actions = useContext(CartContext);
  if (!actions) throw new Error("El carrito requiere CartProvider.");
  return actions;
}

export function useCart() {
  const actions = useCartActions();
  const { products } = useStoreData();
  const { value, ready } = storage.useValue();
  const lines = resolveCart(value.items, products);
  const groups = resolveGroups(value.groups, products);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0) + groups.reduce((sum, group) => sum + group.lines.length, 0);
  return { ...actions, lines, groups, ready, count };
}

export function CartProvider({ children, store }: { children: ReactNode; store: StoreData }) {
  const [notice, setNotice] = useState<{ text: string; added: boolean } | null>(null);
  const [additionVersion, setAdditionVersion] = useState(0);
  const reduced = useReducedMotion();
  const thread = useCartThread();

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function update(slug: string, planId: string, quantity: number) {
    const cart = storage.read().value;
    const same = (item: CartItem) => item.slug === slug && item.planId === planId;
    const next = { slug, planId, quantity: Math.min(quantity, maxQuantity) };
    const items = quantity <= 0 ? cart.items.filter((item) => !same(item)) : cart.items.some(same)
      ? cart.items.map((item) => same(item) ? next : item)
      : [...cart.items, next];
    storage.save({ ...cart, items });
    if (quantity <= 0) setNotice({ text: "Servicio eliminado del carrito.", added: false });
  }

  function confirm(text: string, source?: HTMLElement) {
    setAdditionVersion((version) => version + 1);
    setNotice({ text, added: true });
    thread.launch(source);
  }

  function add(slug: string, planId: string, name?: string, source?: HTMLElement) {
    const line = resolvePlan({ slug, planId }, store.products);
    if (!line) return false;
    const label = name ?? line.product.name;
    const quantity = storage.read().value.items.find((item) => item.slug === slug && item.planId === planId)?.quantity ?? 0;
    if (quantity >= maxQuantity) {
      setNotice({ text: `Límite de unidades: ${label}`, added: false });
      return false;
    }
    update(slug, planId, quantity + 1);
    confirm(`Añadido: ${label}`, source);
    return true;
  }

  function saveGroup(choices: readonly PlanChoice[], { id, name = "Mi red digital", source }: { id?: string; name?: string; source?: HTMLElement } = {}) {
    const { lines } = priceWeb(choices, undefined, store.products);
    if (!lines.length) return false;
    const cart = storage.read().value;
    if (id && !cart.groups.some((group) => group.id === id)) return false;
    let newId = cart.groups.length;
    while (cart.groups.some((group) => group.id === String(newId))) newId += 1;
    const group = { id: id ?? String(newId), name, choices: lines.map(({ slug, planId }) => ({ slug, planId })) };
    const groups = id ? cart.groups.map((item) => item.id === id ? group : item) : [...cart.groups, group];
    storage.save({ ...cart, groups });
    if (id) setNotice({ text: "Red actualizada.", added: true });
    else confirm(`Añadido: ${name}`, source);
    return true;
  }

  function removeGroup(id: string) {
    const cart = storage.read().value;
    storage.save({ ...cart, groups: cart.groups.filter((group) => group.id !== id) });
    setNotice({ text: "Red eliminada del carrito.", added: false });
  }

  return (
    <StoreContext.Provider value={store}><CartContext.Provider value={{ add, update, saveGroup, removeGroup, additionVersion }}>
      {children}
      {thread.effect}
      <div className="toast-position" role="status" aria-live="polite">
        <AnimatePresence>
          {notice && <motion.div className="toast" initial={reduced ? false : { y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }} exit={reduced ? undefined : { y: 8, opacity: 0 }} transition={{ duration: 0.18 }}>
            <Check size={18} aria-hidden="true" />
            <span>{notice.text}</span>
            {notice.added && <Link href="/carrito" onClick={() => setNotice(null)}>Ver carrito</Link>}
            <button className="icon-button" onClick={() => setNotice(null)} aria-label="Cerrar aviso"><X size={17} /></button>
          </motion.div>}
        </AnimatePresence>
      </div>
    </CartContext.Provider></StoreContext.Provider>
  );
}
