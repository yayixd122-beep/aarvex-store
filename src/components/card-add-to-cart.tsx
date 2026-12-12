"use client";

import { useCartActions } from "./cart-provider";

export function CardAddToCart({ slug, planId, name }: { slug: string; planId: string; name: string }) {
  const { add } = useCartActions();
  return <button type="button" className="button card-button" aria-label={`Añadir al carrito · ${name}`}
    onClick={(event) => add(slug, planId, name, event.currentTarget)}>
    Añadir al carrito
  </button>;
}
