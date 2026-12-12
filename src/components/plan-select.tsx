"use client";

import { duration, type Plan, type Product } from "@/lib/catalog";

export function PlanSelect({ product, plan, change }: { product: Product; plan: Plan; change: (id: string) => void }) {
  const names = [...new Set(product.plans.map((option) => option.name))];
  const options = product.plans.filter((option) => option.name === plan.name);
  return <div className="compact-plan">
    {names.length > 1 ? <label>Plan
      <select aria-label={`Plan de ${product.name}`} value={plan.name} onChange={(event) => {
        const matching = product.plans.filter((option) => option.name === event.target.value);
        change((matching.find((option) => option.months === plan.months) ?? matching[0]).id);
      }}>
        {names.map((name) => <option key={name}>{name}</option>)}
      </select>
    </label> : <p>Plan <span>{plan.name}</span></p>}
    {options.length > 1 ? <label>Duración
      <select aria-label={`Duración de ${product.name}`} value={plan.id} onChange={(event) => change(event.target.value)}>
        {options.map((option) => <option key={option.id} value={option.id}>{duration(option.months)}</option>)}
      </select>
    </label> : <p>Duración <span>{duration(plan.months)}</span></p>}
  </div>;
}
