"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { soles, type Product } from "@/lib/catalog";
import { localState } from "@/lib/local-state";
import { useCart, useStoreData } from "./cart-provider";
import { PlanSelect } from "./plan-select";

const favorites = localState<string[]>("aarach-favorites-v1", [], (value) =>
  Array.isArray(value) ? [...new Set(value.filter((slug): slug is string => typeof slug === "string"))] : []);

export function useFavorites() {
  const { products } = useStoreData();
  const { value, ready } = favorites.useValue();
  return { ready, value: value.filter((slug) => products.some((product) => product.available && product.slug === slug)) };
}

export function FavoriteButton({ product }: { product: Product }) {
  const { value } = useFavorites();
  const saved = value.includes(product.slug);
  return <button type="button" className="icon-button favorite-toggle" aria-pressed={saved}
    aria-label={`Guardar ${product.name} en favoritos`} title={saved ? "Quitar de favoritos" : "Guardar en favoritos"}
    onClick={() => {
      const current = favorites.read().value;
      favorites.save(current.includes(product.slug) ? current.filter((slug) => slug !== product.slug) : [...current, product.slug]);
    }}>
    <Heart key={String(saved)} size={19} aria-hidden="true" />
  </button>;
}

function FavoriteItem({ product, selected, change }: {
  product: Product; selected?: string; change: (planId?: string) => void;
}) {
  const [planId, setPlanId] = useState(product.plans[0].id);
  const { add } = useCart();
  const plan = product.plans.find((option) => option.id === planId) ?? product.plans[0];
  return <article className="favorite-item">
    <div className="favorite-item-title">
      <Image src={product.image} width={52} height={52} alt="" />
      <h2><Link href={`/tienda/${product.slug}`}>{product.name}</Link></h2>
      <FavoriteButton product={product} />
    </div>
    <PlanSelect product={product} plan={plan} change={(id) => { setPlanId(id); if (selected) change(id); }} />
    <strong>{soles(plan.price)}</strong>
    <label className="favorite-select"><input type="checkbox" checked={Boolean(selected)} onChange={(event) => change(event.target.checked ? plan.id : undefined)} /> Usar en mi red</label>
    <button type="button" className="button button-outline" onClick={(event) => add(product.slug, plan.id, product.name, event.currentTarget)}>
      <ShoppingBag size={16} /> Añadir al carrito
    </button>
  </article>;
}

export function FavoritesView() {
  const { value, ready } = useFavorites();
  const { products } = useStoreData();
  const [selected, setSelected] = useState<Record<string, string | undefined>>({});
  const visible = products.filter((product) => value.includes(product.slug) && product.available);
  if (!ready) return <p className="loading-state" role="status">Cargando tus favoritos…</p>;
  if (!visible.length) return <div className="empty-state">
    <Heart size={34} strokeWidth={1.5} aria-hidden="true" />
    <h2>Tus favoritos empiezan aquí.</h2>
    <p>Guarda los servicios que más te gustan y encuéntralos cuando quieras.</p>
    <Link className="button button-primary" href="/tienda">Explorar la tienda</Link>
  </div>;

  const query = new URLSearchParams();
  visible.forEach(({ slug, plans }) => {
    if (plans.some(({ id }) => id === selected[slug])) query.append("favorito", `${slug}:${selected[slug]}`);
  });
  return <>
    <div className="favorites-tools">
      <p>Elige los favoritos que quieras conectar.</p>
      {query.size > 0 && <Link className="button button-primary" href={`/web?${query}`}>Construir mi red ({query.size})</Link>}
    </div>
    <div className="product-grid">{visible.map((product) => <FavoriteItem key={product.slug} product={product}
      selected={selected[product.slug]} change={(id) => setSelected((current) => ({ ...current, [product.slug]: id }))} />)}</div>
  </>;
}
