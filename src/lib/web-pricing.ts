import { findProduct, type Product } from "./catalog";
import { presets, webExclusions, webTiers, type PlanChoice, type WebExclusion } from "./web-config";

export function readChoices(value: unknown): PlanChoice[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is PlanChoice =>
    item != null && typeof item.slug === "string" && typeof item.planId === "string");
}

export function resolvePlan({ slug, planId }: PlanChoice, catalog?: readonly Product[]) {
  const product = findProduct(slug, catalog);
  const plan = product?.plans.find((option) => option.id === planId);
  return product?.available && plan ? { slug, planId, product, plan } : undefined;
}

export function priceWeb(choices: readonly PlanChoice[], exclusions: readonly WebExclusion[] = webExclusions, catalog?: readonly Product[]) {
  const seen = new Set<string>();
  const lines = choices.flatMap((choice) => {
    const line = resolvePlan(choice, catalog);
    if (!line || seen.has(line.slug)) return [];
    seen.add(line.slug);
    const eligible = !exclusions.some((item) => item.slug === line.slug && (!item.planId || item.planId === line.planId));
    return [{ ...line, eligible }];
  });
  const subtotal = lines.reduce((total, line) => total + line.plan.price, 0);
  const eligible = lines.filter((line) => line.eligible);
  const eligibleSubtotal = eligible.reduce((total, line) => total + line.plan.price, 0);
  const percent = webTiers.findLast((tier) => eligible.length >= tier.services)?.percent ?? 0;
  const saving = Math.round(eligibleSubtotal * percent / 100);
  return { lines, subtotal, eligibleCount: eligible.length, percent, saving, total: subtotal - saving };
}

export function activePresets(catalog?: readonly Product[]) {
  return presets.flatMap((preset) => {
    if (!preset.active) return [];
    const price = priceWeb(preset.choices, undefined, catalog);
    return price.lines.length === preset.choices.length && price.lines.length > 0 ? [{ ...preset, price }] : [];
  });
}
