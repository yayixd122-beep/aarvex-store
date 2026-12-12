import { duration, findProduct, soles, type Plan, type Product } from "./catalog";

export type CartItem = { slug: string; planId: string; quantity: number };
export type CartLine = CartItem & { product: Product; plan: Plan };
export const maxQuantity = 99;

export function resolveCart(items: readonly CartItem[]): CartLine[] {
  return items.flatMap((item) => {
    const product = findProduct(item.slug);
    const plan = product?.plans.find((option) => option.id === item.planId);
    return product?.available && plan ? [{ ...item, product, plan }] : [];
  });
}

export function cartTotal(lines: readonly CartLine[]) {
  return lines.reduce((sum, item) => sum + item.plan.price * item.quantity, 0);
}

export function orderMessage(lines: readonly CartLine[]) {
  return [
    "Hola, AARACH. Quisiera confirmar este pedido:",
    "",
    ...lines.flatMap(({ product, plan, quantity }, index) => [
      `${index + 1}. ${product.name}`,
      `Plan: ${plan.name} · Duración: ${duration(plan.months)}`,
      `Cantidad: ${quantity} · Precio unitario: ${soles(plan.price)}`,
      `Subtotal: ${soles(plan.price * quantity)}`,
      "",
    ]),
    `Total: ${soles(cartTotal(lines))}`,
  ].join("\n");
}

