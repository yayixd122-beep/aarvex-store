"use client";

import Link from "next/link";
import { ArrowLeftRight, Check, Trash2 } from "lucide-react";
import { useState } from "react";
import { duration, soles, categories } from "@/lib/catalog";
import { localState } from "@/lib/local-state";
import type { PlanChoice } from "@/lib/web-config";
import { readChoices, resolvePlan } from "@/lib/web-pricing";
import { useCart, useStoreData } from "./cart-provider";

const limit = 3;
const comparison = localState<PlanChoice[]>("aarach-compare-v1", [], (value) =>
  readChoices(value).filter((choice, index, choices) =>
    choices.findIndex((item) => matches(item, choice)) === index).slice(0, limit));

function matches(a: PlanChoice, b: PlanChoice) {
  return a.slug === b.slug && a.planId === b.planId;
}

export function CompareButton({ choice }: { choice: PlanChoice }) {
  const { products } = useStoreData();
  const { value: saved } = comparison.useValue();
  const value = saved.filter((item) => resolvePlan(item, products));
  const [feedback, setFeedback] = useState("");
  const present = value.some((item) => matches(item, choice));
  return <div className="comparison-actions">
    <button type="button" className="text-link" aria-pressed={present} onClick={() => {
      const current = comparison.read().value.filter((item) => resolvePlan(item, products));
      if (current.some((item) => matches(item, choice))) {
        comparison.save(current.filter((item) => !matches(item, choice)));
        setFeedback("Plan retirado de la comparación.");
      } else if (current.length < limit) {
        comparison.save([...current, choice]);
        setFeedback("Plan añadido a la comparación.");
      } else setFeedback("Puedes comparar hasta tres planes. Retira uno para añadir otro.");
    }}>{present ? <Check size={16} /> : <ArrowLeftRight size={16} />} Comparar plan</button>
    {value.length > 0 && <Link href="/comparar" className="text-link">Ver comparación ({value.length}/3)</Link>}
    {feedback && <p role="status">{feedback}</p>}
  </div>;
}

export function ComparisonLink() {
  const { products } = useStoreData();
  const { value } = comparison.useValue();
  const count = value.filter((choice) => resolvePlan(choice, products)).length;
  return <Link className="text-link" href="/comparar"><ArrowLeftRight size={16} /> Comparar planes{count > 0 ? ` (${count}/3)` : ""}</Link>;
}

export function ComparisonView() {
  const { value, ready } = comparison.useValue();
  const { add } = useCart();
  const { products } = useStoreData();
  const options = value.flatMap((choice) => resolvePlan(choice, products) ?? []);
  if (!ready) return <p className="loading-state" role="status">Cargando la comparación…</p>;
  if (!options.length) return <div className="empty-state">
    <ArrowLeftRight size={33} strokeWidth={1.5} aria-hidden="true" />
    <h2>Elige planes para comparar.</h2>
    <p>Abre la ficha de un servicio y añade hasta tres planes o duraciones.</p>
    <Link href="/tienda" className="button button-primary">Explorar la tienda</Link>
  </div>;
  return <>
    <p className="result-count" role="status">{options.length} de {limit} opciones en comparación</p>
    <div className="product-grid">{options.map(({ slug, planId, product, plan }) => <article className="compare-item" key={`${slug}-${planId}`}>
      <h2><Link href={`/tienda/${slug}`}>{product.name}</Link></h2>
      <dl>
        <div><dt>Plan</dt><dd>{plan.name}</dd></div>
        <div><dt>Duración</dt><dd>{duration(plan.months)}</dd></div>
        <div><dt>Precio total</dt><dd>{soles(plan.price)}</dd></div>
        {plan.months > 0 && <div><dt>Equivalente mensual</dt><dd>{soles(Math.round(plan.price / plan.months))}</dd></div>}
        <div><dt>Categoría</dt><dd>{categories[product.category]}</dd></div>
        <div><dt>Detalles del catálogo</dt><dd>{product.description}</dd></div>
      </dl>
      <div className="config-actions">
        <button type="button" className="button button-primary" onClick={(event) => add(slug, planId, product.name, event.currentTarget)}>Añadir al carrito</button>
        <button type="button" className="icon-button remove-item" aria-label={`Retirar ${product.name}, ${plan.name}, ${duration(plan.months)} de la comparación`}
          onClick={() => comparison.save(comparison.read().value.filter((item) => !matches(item, { slug, planId })))}><Trash2 size={18} /></button>
      </div>
    </article>)}</div>
    <Link href="/tienda" className="continue-link">Explorar más planes</Link>
  </>;
}
