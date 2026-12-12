"use client";

import Link from "next/link";
import { ShoppingBag, Check, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { duration, soles, type Product } from "@/lib/catalog";
import { useCart } from "./cart-provider";
import { CompareButton } from "./comparison";
import { FavoriteButton } from "./favorites";

export function ProductConfigurator({ product }: { product: Product }) {
  const [planId, setPlanId] = useState(product.plans[0].id);
  const [confirmation, setConfirmation] = useState<{ slug: string; planId: string } | null>(null);
  const reduced = useReducedMotion();
  const { add } = useCart();
  const plan = product.plans.find((option) => option.id === planId) ?? product.plans[0];
  const variants = [...new Set(product.plans.map((option) => option.name))];
  const durations = product.plans.filter((option) => option.name === plan.name);
  const directUrl = `/finalizar-pedido?${new URLSearchParams({ servicio: product.slug, plan: plan.id })}`;
  const confirmed = confirmation?.slug === product.slug && confirmation.planId === plan.id;

  useEffect(() => {
    if (!confirmation) return;
    const timer = window.setTimeout(() => setConfirmation(null), 1300);
    return () => window.clearTimeout(timer);
  }, [confirmation]);

  return <div className="configuration">
    {variants.length > 1 && <fieldset className="plan-options">
      <legend>Elige el plan</legend>
      {variants.map((name) => <label key={name} className="plan-option">
        <input type="radio" name="variante" checked={name === plan.name} onChange={() => {
          const options = product.plans.filter((option) => option.name === name);
          setPlanId((options.find((option) => option.months === plan.months) ?? options[0]).id);
        }} />
        <span>{name}</span>
      </label>)}
    </fieldset>}
    <fieldset className="plan-options">
      <legend>{durations.length > 1 ? "Elige la duración" : "Duración del plan"}</legend>
      {durations.map((option) => (
        <label key={option.id} className="plan-option">
          <input type="radio" name="duracion" checked={option.id === planId} onChange={() => setPlanId(option.id)} />
          <span>{duration(option.months)}</span><small>{soles(option.price)}</small><Check size={16} className="plan-check" aria-hidden="true" />
        </label>
      ))}
    </fieldset>
    <div className="config-price" aria-live="polite" aria-atomic="true">
      <span>{plan.name} · {duration(plan.months)}</span>
      <AnimatePresence initial={false}>
        <motion.strong key={plan.id} initial={reduced ? false : { opacity: 0.55, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>{soles(plan.price)}</motion.strong>
      </AnimatePresence>
    </div>
    {product.available ? <div className="config-actions">
      <button className="button button-primary" onClick={(event) => {
        if (add(product.slug, plan.id, product.name, event.currentTarget)) setConfirmation({ slug: product.slug, planId: plan.id });
      }}>
        {confirmed
          ? <span className="cart-add-confirmation" aria-hidden="true"><Check size={18} /></span>
          : <ShoppingBag size={18} aria-hidden="true" />}
        Añadir al carrito
      </button>
      <Link className="button button-outline" href={directUrl}>Comprar directamente <ChevronRight size={17} /></Link>
      <FavoriteButton product={product} />
    </div> : <p className="muted">Actualmente no disponible.</p>}
    {product.available && <CompareButton key={plan.id} choice={{ slug: product.slug, planId: plan.id }} />}
  </div>;
}

