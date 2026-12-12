import { duration, findProduct, soles, type Plan, type Product } from "./catalog";
import { priceWeb, readChoices } from "./web-pricing";
import type { PlanChoice } from "./web-config";

export type CartItem = { slug: string; planId: string; quantity: number };
export type CartLine = CartItem & { product: Product; plan: Plan };
export type WebGroup = { id: string; name: string; choices: PlanChoice[] };
export type CartData = { items: CartItem[]; groups: WebGroup[] };
export const maxQuantity = 99;

export function readCart(value: unknown): CartData {
  const data = value && typeof value === "object" ? value : {};
  const items = Array.isArray(data) ? data : "items" in data ? data.items : [];
  const groups = "groups" in data ? data.groups : [];
  return {
    items: Array.isArray(items) ? items.filter((item): item is CartItem =>
      item && typeof item.slug === "string" && typeof item.planId === "string" &&
      Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= maxQuantity
    ) : [],
    groups: Array.isArray(groups) ? groups.flatMap((group) =>
      group && typeof group.id === "string" && typeof group.name === "string"
        ? [{ id: group.id, name: group.name, choices: readChoices(group.choices) }] : []
    ) : [],
  };
}

export function resolveGroups(groups: readonly WebGroup[], catalog?: readonly Product[]) {
  return groups.map((group) => ({ ...group, ...priceWeb(group.choices, undefined, catalog) }));
}

export type ResolvedGroup = ReturnType<typeof resolveGroups>[number];

export function resolveCart(items: readonly CartItem[], catalog?: readonly Product[]): CartLine[] {
  return items.flatMap((item) => {
    const product = findProduct(item.slug, catalog);
    const plan = product?.plans.find((option) => option.id === item.planId);
    return product?.available && plan ? [{ ...item, product, plan }] : [];
  });
}

export function cartTotal(lines: readonly CartLine[]) {
  return lines.reduce((sum, item) => sum + item.plan.price * item.quantity, 0);
}

export function orderTotals(lines: readonly CartLine[], groups: readonly ResolvedGroup[]) {
  const subtotal = cartTotal(lines) + groups.reduce((sum, group) => sum + group.subtotal, 0);
  const saving = groups.reduce((sum, group) => sum + group.saving, 0);
  return { subtotal, saving, total: subtotal - saving };
}

export function orderMessage(lines: readonly CartLine[], groups: readonly ResolvedGroup[] = []) {
  return [
    groups.length ? "Hola, AARACH. Quiero solicitar mi pedido con AARACH WEB." : "Hola, AARACH. Quisiera confirmar este pedido:",
    "",
    ...lines.flatMap(({ product, plan, quantity }, index) => [
      `${index + 1}. ${product.name}`,
      `Plan: ${plan.name} · Duración: ${duration(plan.months)}`,
      `Cantidad: ${quantity} · Precio unitario: ${soles(plan.price)}`,
      `Subtotal: ${soles(plan.price * quantity)}`,
      "",
    ]),
    ...groups.flatMap((group) => [
      `AARACH WEB · ${group.name}`,
      ...group.lines.map(({ product, plan }) => `${product.name} · ${plan.name} · ${duration(plan.months)} — ${soles(plan.price)}`),
      `Subtotal: ${soles(group.subtotal)}`,
      `Descuento WEB (${group.percent}%): ${soles(group.saving)}`,
      `Ahorro: ${soles(group.saving)}`,
      `Total del combo: ${soles(group.total)}`,
      "",
    ]),
    `Total del pedido: ${soles(orderTotals(lines, groups).total)}`,
    "",
    "Importes sujetos a confirmación comercial. Quedo atento a la confirmación de mi pedido.",
  ].join("\n");
}

