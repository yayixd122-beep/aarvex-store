"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { duration, soles, whatsappLink } from "@/lib/catalog";
import { maxQuantity, orderMessage, orderTotals, resolveCart, type CartLine, type ResolvedGroup } from "@/lib/cart";
import { useCart, useStoreData } from "./cart-provider";

export function CartLoading() {
  return <p className="loading-state" role="status">Cargando el resumen…</p>;
}

function EmptyOrder({ direct = false }: { direct?: boolean }) {
  return <div className="empty-state">
    <ShoppingBag size={34} strokeWidth={1.5} />
    <h2>{direct ? "Plan no disponible" : "Tu carrito está vacío"}</h2>
    <p>{direct ? "Vuelve al catálogo para elegir otro plan." : "Explora la tienda y añade los servicios que te interesen."}</p>
    <Link className="button button-primary" href="/tienda">Explorar la tienda <ArrowRight size={16} /></Link>
  </div>;
}

function OrderLines({ lines, editable = false }: { lines: CartLine[]; editable?: boolean }) {
  const { update } = useCart();

  return <ul className="order-lines">
    {lines.map((line) => {
      const { product, plan, quantity, slug, planId } = line;
      return <li key={`${slug}-${planId}`} className="order-line">
        <Image src={product.image} width={80} height={80} alt="" className="order-image" />
        <div className="line-info">
          <Link href={`/tienda/${slug}`}>{product.name}</Link>
          <p>{plan.name} · {duration(plan.months)}</p>
          <p>{soles(plan.price)} por unidad</p>
        </div>
        <div className="line-adjustment">
          {editable ? <>
            <div className="quantity-control" role="group" aria-label={`Cantidad de ${product.name}, ${duration(plan.months)}`}>
              <button type="button" aria-label={`Reducir cantidad de ${product.name}`} disabled={quantity <= 1} onClick={() => update(slug, planId, quantity - 1)}><Minus size={15} /></button>
              <span>{quantity}</span>
              <button type="button" aria-label={`Aumentar cantidad de ${product.name}`} disabled={quantity >= maxQuantity} onClick={() => update(slug, planId, quantity + 1)}><Plus size={15} /></button>
            </div>
            <button type="button" className="icon-button remove-item" aria-label={`Eliminar ${product.name}, ${duration(plan.months)}`} onClick={() => update(slug, planId, 0)}><Trash2 size={18} /></button>
          </> : <span className="muted">Cantidad: {quantity}</span>}
          <strong>{soles(plan.price * quantity)}</strong>
        </div>
      </li>;
    })}
  </ul>;
}

function GroupLines({ groups, editable = false }: { groups: ResolvedGroup[]; editable?: boolean }) {
  const { removeGroup } = useCart();
  return groups.map((group) => <section className="order-lines group-order" key={group.id}>
    <p className="group-label">AARACH WEB</p>
    <h2>{group.name}</h2>
    <ul>{group.lines.map(({ product, plan, eligible }) => <li className="total-row" key={product.slug}>
      <div><strong>{product.name}</strong><small>{plan.name} · {duration(plan.months)}{!eligible && " · Sin descuento"}</small></div>
      <span>{soles(plan.price)}</span>
    </li>)}</ul>
    {!group.lines.length && <p>Los servicios de esta red ya no están disponibles.</p>}
    {group.lines.length > 0 && <OrderTotals subtotal={group.subtotal} saving={group.saving} total={group.total} discount={`Descuento WEB (${group.percent}%)`} />}
    {editable && <div className="config-actions">
      <Link className="button button-outline" href={`/web?editar=${encodeURIComponent(group.id)}`}>Editar red</Link>
      <button type="button" className="button remove-item" onClick={() => removeGroup(group.id)}><Trash2 size={17} /> Eliminar red</button>
    </div>}
  </section>);
}

function OrderTotals({ subtotal, saving, total, discount = "Descuento WEB" }: ReturnType<typeof orderTotals> & { discount?: string }) {
  return <>
    <div className="total-row"><span>Subtotal</span><span>{soles(subtotal)}</span></div>
    {(saving > 0 || discount !== "Descuento WEB") && <div className="total-row"><span>{discount}</span><span>− {soles(saving)}</span></div>}
    <div className="total-row total-final"><span>Total</span><strong>{soles(total)}</strong></div>
  </>;
}

export function CartView() {
  const { lines, groups, ready } = useCart();
  if (!ready) return <CartLoading />;
  if (!lines.length && !groups.length) return <EmptyOrder />;
  const totals = orderTotals(lines, groups);

  return <div className="order-layout">
    <div className="order-stack">
      {lines.length > 0 && <OrderLines lines={lines} editable />}
      <GroupLines groups={groups} editable />
    </div>
    <aside className="order-summary">
      <h2>Resumen</h2>
      <OrderTotals {...totals} />
      {(lines.length > 0 || groups.some((group) => group.lines.length > 0)) && <Link className="button button-primary" href="/finalizar-pedido">Finalizar pedido <ArrowRight size={17} /></Link>}
      <Link className="continue-link" href="/tienda">Continuar explorando</Link>
    </aside>
  </div>;
}

export function CheckoutView() {
  const { lines, groups, ready } = useCart();
  const { products, whatsapp } = useStoreData();
  const params = useSearchParams();
  const slug = params.get("servicio");
  const planId = params.get("plan");
  const direct = slug !== null || planId !== null;
  const items = direct ? resolveCart([{ slug: slug ?? "", planId: planId ?? "", quantity: 1 }], products) : lines;
  const [preview, setPreview] = useState(false);
  if (!direct && !ready) return <CartLoading />;
  const includedGroups = direct ? [] : groups.filter((group) => group.lines.length);
  if (!items.length && !includedGroups.length) return <EmptyOrder direct={direct} />;
  const message = orderMessage(items, includedGroups);

  return <>
    <div className="order-layout">
      <div className="order-stack">
        {items.length > 0 && <OrderLines lines={items} />}
        <GroupLines groups={includedGroups} />
      </div>
      <aside className="order-summary">
        <h2>Tu pedido</h2>
        <OrderTotals {...orderTotals(items, includedGroups)} />
        <p>Revisa los datos y abre WhatsApp para enviar el pedido a AARACH.</p>
        <p>Importes sujetos a confirmación comercial.</p>
        <a className="button button-primary" href={whatsappLink(message, whatsapp)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> Abrir WhatsApp</a>
        <button type="button" className="continue-link" aria-expanded={preview} aria-controls="pedido-mensaje" onClick={() => setPreview(!preview)}>{preview ? "Ocultar mensaje" : "Ver mensaje del pedido"}</button>
        <Link className="continue-link" href={direct ? `/tienda/${slug}` : "/carrito"}>{direct ? "Volver al servicio" : "Volver al carrito"}</Link>
      </aside>
    </div>
    <pre id="pedido-mensaje" className="order-preview" hidden={!preview}>{message}</pre>
  </>;
}

