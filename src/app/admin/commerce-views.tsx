import type { SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import { Banknote, Bell, ClipboardList, RefreshCcw, UsersRound } from "lucide-react";
import { categories, duration, soles } from "@/lib/catalog";
import { limaToday, noticeEnd, orderStatuses, orderTransitions, type OrderStatus } from "@/lib/admin/commerce";
import { CommerceForm, OrderPlanFields } from "./commerce-form";
import styles from "./admin.module.css";

const pageSize = 20;
type Query = { data: unknown; error: unknown };
export type PageInput = { page: number; id?: string; customer?: string; upcoming?: boolean };
type Product = { slug: string; name: string; category: keyof typeof categories; description: string; image: string; available: boolean; aarach_plans: Plan[] };
type Plan = { id: string; name: string; months: number; price_cents: number; available: boolean };
type Customer = { id: string; name: string; email: string | null; phone: string | null };
type Line = { id: string; product_name: string; plan_name: string; months: number; unit_price_cents: number; quantity: number };
type Order = {
  id: string; number: number; status: OrderStatus; total_cents: number; created_at: string;
  aarach_customers: Pick<Customer, "id" | "name">; aarach_order_lines: Line[];
};
type Subscription = {
  id: string; unit_number: number; starts_on: string; expires_on: string;
  aarach_order_lines: Pick<Line, "product_name" | "plan_name" | "months"> & { aarach_orders: Pick<Order, "number" | "aarach_customers"> };
  aarach_renewals: { id: string; starts_on: string; expires_on: string; months: number }[];
};
type Settings = { whatsapp: string; contact_email: string | null; payment_instructions: string | null; renewal_notice_days: number };

function data<T>(result: Query): T {
  if (result.error || result.data == null) throw new Error("No se pudieron cargar los datos de Supabase.");
  return result.data as T;
}

function optional<T>(result: Query): T | null {
  if (result.error) throw new Error("No se pudieron cargar los datos de Supabase.");
  return result.data as T | null;
}

function paginate({ page }: PageInput) {
  const from = page * pageSize;
  return [from, from + pageSize] as const;
}

function formatDate(value: string) {
  if (value.length === 10) {
    const [year, month, day] = value.split("-");
    return `${day}/${month}/${year}`;
  }
  return new Intl.DateTimeFormat("es-PE", { dateStyle: "short", timeZone: "America/Lima" }).format(new Date(value));
}

function Pager({ route, page, more, filter = "" }: { route: string; page: number; more: boolean; filter?: string }) {
  return <nav className={styles.inline} aria-label="Paginación">
    {page > 0 && <Link href={`${route}?p=${page}${filter}`}>Anterior</Link>}
    {more && <Link href={`${route}?p=${page + 2}${filter}`}>Siguiente</Link>}
  </nav>;
}

function Empty({ children }: { children: string }) {
  return <p className={styles.commerceEmpty}>{children}</p>;
}

export async function Dashboard({ db }: { db: SupabaseClient }) {
  const stats = data<{ sales: number; revenue_cents: number; customers: number; active_subscriptions: number; expiring: number }>(await db.rpc("aarach_dashboard"));
  const metrics = [
    { label: "Ventas", value: stats.sales, detail: "Pedidos pagados y entregados", Icon: ClipboardList },
    { label: "Ingresos", value: soles(stats.revenue_cents), detail: "Total de pedidos pagados y entregados", Icon: Banknote },
    { label: "Clientes", value: stats.customers, detail: "Clientes registrados", Icon: UsersRound },
    { label: "Suscripciones", value: stats.active_subscriptions, detail: "Activaciones vigentes", Icon: RefreshCcw },
  ];
  return <section aria-labelledby="admin-summary-heading">
    <h2 className={styles.summaryTitle} id="admin-summary-heading">Resumen</h2>
    <div className={styles.metrics}>{metrics.map(({ label, value, detail, Icon }) => <article className={styles.metric} key={label}>
      <Icon size={21} strokeWidth={1.75} aria-hidden="true" /><h3>{label}</h3>
      <strong className={styles.metricValue}>{value}</strong><p>{detail}</p>
    </article>)}</div>
    <Link className={styles.alertLink} href="/admin/suscripciones?alertas=1">
      <Bell size={19} aria-hidden="true" /> {stats.expiring} suscripciones próximas a vencer
    </Link>
  </section>;
}

function ProductFields({ product }: { product?: Product }) {
  return <div className={styles.fieldGrid}>
    {product && <input type="hidden" name="id" value={product.slug} />}
    {!product && <label>Identificador público<input name="slug" required maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="nombre-del-servicio" /></label>}
    <label>Nombre<input name="name" required maxLength={100} defaultValue={product?.name} /></label>
    <label>Categoría<select name="category" defaultValue={product?.category}>
      {Object.entries(categories).map(([id, label]) => <option value={id} key={id}>{label}</option>)}
    </select></label>
    <label>Imagen del catálogo<input name="image" maxLength={120} defaultValue={product?.image} placeholder="/media/servicio.webp" /></label>
    <label className={styles.wide}>Descripción<textarea name="description" required maxLength={700} defaultValue={product?.description} /></label>
    <label className={styles.check}><input type="checkbox" name="available" defaultChecked={product?.available ?? false} /> Disponible</label>
  </div>;
}

function PlanFields({ product, plan }: { product: string; plan?: Plan }) {
  return <div className={styles.fieldGrid}>
    <input type="hidden" name="product" value={product} />
    {plan && <input type="hidden" name="id" value={plan.id} />}
    <label>Nombre del plan<input name="name" required maxLength={100} defaultValue={plan?.name} /></label>
    <label>Duración en meses<input name="months" type="number" required min={1} max={120} defaultValue={plan?.months ?? 1} /></label>
    <label>Precio en soles<input name="price" type="number" required min={0} max={100000} step=".01" defaultValue={plan ? (plan.price_cents / 100).toFixed(2) : undefined} /></label>
    <label className={styles.check}><input type="checkbox" name="available" defaultChecked={plan?.available ?? true} /> Disponible</label>
  </div>;
}

export async function Products({ db, input }: { db: SupabaseClient; input: PageInput }) {
  const products = data<Product[]>(await db.from("aarach_products").select("slug,name,description,category,image,available,aarach_plans(id,name,months,price_cents,available)")
    .order("sort_order").order("slug").order("months", { referencedTable: "aarach_plans" }).range(...paginate(input)));
  return <>
    <details className={styles.commerceCard}><summary>Crear producto</summary>
      <CommerceForm command="product" submit="Crear producto"><ProductFields /></CommerceForm>
    </details>
    {products.length === 0 && <Empty>No hay productos en esta página.</Empty>}
    {products.slice(0, pageSize).map((product) => <details className={styles.commerceCard} key={product.slug}>
      <summary><span>{product.name}</span><small>{product.available ? "Disponible" : "Desactivado"} · {product.aarach_plans.length} planes</small></summary>
      <CommerceForm command="product"><ProductFields product={product} /></CommerceForm>
      <h2 className={styles.innerTitle}>Planes</h2>
      {product.aarach_plans.map((plan) => <details className={styles.nested} key={plan.id}>
        <summary>{plan.name} · {duration(plan.months)} · {soles(plan.price_cents)}{!plan.available && " · Desactivado"}</summary>
        <CommerceForm command="plan"><PlanFields product={product.slug} plan={plan} /></CommerceForm>
      </details>)}
      <details className={styles.nested}><summary>Añadir plan</summary>
        <CommerceForm command="plan" submit="Crear plan"><PlanFields product={product.slug} /></CommerceForm>
      </details>
    </details>)}
    <Pager route="/admin/productos" page={input.page} more={products.length > pageSize} />
  </>;
}

function CustomerFields({ customer }: { customer?: Customer }) {
  return <div className={styles.fieldGrid}>
    {customer && <input type="hidden" name="id" value={customer.id} />}
    <label>Nombre<input name="name" defaultValue={customer?.name} required maxLength={150} /></label>
    <label>Correo electrónico<input name="email" type="email" defaultValue={customer?.email ?? ""} maxLength={254} /></label>
    <label>Teléfono<input name="phone" type="tel" defaultValue={customer?.phone ?? ""} maxLength={30} /></label>
  </div>;
}

export async function Customers({ db, input }: { db: SupabaseClient; input: PageInput }) {
  const customers = data<Customer[]>(await db.from("aarach_customers").select("id,name,email,phone")
    .order("name").order("id").range(...paginate(input)));
  const customer = input.id ? optional<Customer>(await db.from("aarach_customers").select("id,name,email,phone").eq("id", input.id).maybeSingle()) : null;
  const history = customer ? data<Pick<Order, "id" | "number" | "status" | "created_at" | "total_cents">[]>(await db.from("aarach_orders")
    .select("id,number,status,created_at,total_cents").eq("customer_id", customer.id).order("number", { ascending: false }).range(...paginate(input))) : [];

  if (customer) return <>
    <Link className={styles.backLink} href="/admin/clientes">Volver a clientes</Link>
    <section className={styles.commerceCard}>
      <h2>{customer.name}</h2>
      <CommerceForm command="customer"><CustomerFields customer={customer} /></CommerceForm>
      <Link className={styles.backLink} href={`/admin/pedidos?cliente=${customer.id}`}>Registrar pedido para este cliente</Link>
    </section>
    <section className={styles.commerceCard}><h2>Historial de compras</h2>
      {!history.length && <Empty>Este cliente aún no tiene pedidos.</Empty>}
      <ul className={styles.recordList}>{history.slice(0, pageSize).map((order) => <li key={order.id}>
        <Link href={`/admin/pedidos?id=${order.id}`}>Pedido #{order.number}</Link>
        <span>{formatDate(order.created_at)} · {orderStatuses[order.status]} · {soles(order.total_cents)}</span>
      </li>)}</ul>
      <Pager route="/admin/clientes" page={input.page} more={history.length > pageSize} filter={`&id=${customer.id}`} />
    </section>
  </>;

  return <>
    <details className={styles.commerceCard}><summary>Registrar cliente</summary>
      <CommerceForm command="customer" submit="Registrar cliente"><CustomerFields /></CommerceForm>
    </details>
    {!customers.length && <Empty>No hay clientes en esta página.</Empty>}
    <ul className={styles.recordList}>{customers.slice(0, pageSize).map((client) => <li key={client.id}>
      <Link href={`/admin/clientes?id=${client.id}`}>{client.name}</Link>
      <span>{[client.email, client.phone].filter(Boolean).join(" · ")}</span>
    </li>)}</ul>
    <Pager route="/admin/clientes" page={input.page} more={customers.length > pageSize} />
  </>;
}

const orderHeader = "id,number,status,total_cents,created_at,aarach_customers(id,name)";
const orderDetail = orderHeader + ",aarach_order_lines(id,product_name,plan_name,months,unit_price_cents,quantity)";

async function all<T>(read: (from: number, to: number) => PromiseLike<Query>) {
  const rows: T[] = [];
  const chunk = 250;
  for (let offset = 0; ; offset += chunk) {
    const batch = data<T[]>(await read(offset, offset + chunk - 1));
    rows.push(...batch);
    if (batch.length < chunk) return rows;
  }
}

export async function Orders({ db, input }: { db: SupabaseClient; input: PageInput }) {
  if (input.id) {
    const order = optional<Order>(await db.from("aarach_orders").select(orderDetail).eq("id", input.id).maybeSingle());
    return <>
      <Link className={styles.backLink} href="/admin/pedidos">Volver a pedidos</Link>
      {!order ? <Empty>Pedido no encontrado.</Empty> : <OrderDetails order={order} />}
    </>;
  }

  const [orders, customers, plans] = await Promise.all([
    db.from("aarach_orders").select(orderHeader).order("number", { ascending: false }).range(...paginate(input))
      .then(data<Pick<Order, "id" | "number" | "status" | "created_at" | "total_cents" | "aarach_customers">[]>),
    all<Pick<Customer, "id" | "name" | "email" | "phone">>((from, to) => db.from("aarach_customers").select("id,name,email,phone")
      .order("name").order("id").range(from, to)),
    all<Plan & { aarach_products: { name: string } }>((from, to) => db.from("aarach_plans")
      .select("id,name,months,price_cents,aarach_products!inner(name)").eq("available", true).eq("aarach_products.available", true)
      .order("product_slug").order("months").order("id").range(from, to)),
  ]);

  return <>
    <details className={styles.commerceCard} open={input.customer ? true : undefined}><summary>Registrar pedido manual</summary>
      {customers.length && plans.length ? <CommerceForm command="order" submit="Registrar pedido">
        <input type="hidden" name="id" value={crypto.randomUUID()} />
        <label className={styles.orderCustomer}>Cliente<select name="customer" required defaultValue={input.customer ?? ""}>
          <option value="" disabled>Seleccionar</option>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.email ?? c.phone}</option>)}
        </select></label>
        <OrderPlanFields plans={plans.map((p) => ({ id: p.id, label: `${p.aarach_products.name} · ${p.name} · ${duration(p.months)} · ${soles(p.price_cents)}` }))} />
      </CommerceForm> : <Empty>Para registrar un pedido necesitas un cliente y un plan disponible.</Empty>}
    </details>
    {!orders.length && <Empty>No hay pedidos en esta página.</Empty>}
    <ul className={styles.recordList}>{orders.slice(0, pageSize).map((order) => <li key={order.id}>
      <Link href={`/admin/pedidos?id=${order.id}`}>Pedido #{order.number} · {order.aarach_customers.name}</Link>
      <span>{orderStatuses[order.status]} · {formatDate(order.created_at)} · {soles(order.total_cents)}</span>
    </li>)}</ul>
    <Pager route="/admin/pedidos" page={input.page} more={orders.length > pageSize} />
  </>;
}

function OrderDetails({ order }: { order: Order }) {
  const transitions = orderTransitions[order.status];
  return <section className={styles.commerceCard}>
    <h2>Pedido #{order.number}</h2>
    <p className={styles.recordMeta}>
      <Link href={`/admin/clientes?id=${order.aarach_customers.id}`}>{order.aarach_customers.name}</Link>
      {" · "}{formatDate(order.created_at)} · {orderStatuses[order.status]}
    </p>
    <ul className={styles.recordList}>{order.aarach_order_lines.map((line) => <li key={line.id}>
      <strong>{line.product_name} · {line.plan_name}</strong>
      <span>{line.quantity} × {soles(line.unit_price_cents)} · {duration(line.months)}</span>
    </li>)}</ul>
    <p className={styles.recordMeta}>Total <strong>{soles(order.total_cents)}</strong></p>
    {transitions.length > 0 && <CommerceForm command="order-status" submit="Actualizar estado">
      <input name="id" type="hidden" value={order.id} />
      <div className={styles.fieldGrid}>
        <label>Nuevo estado<select name="status" defaultValue={transitions[0]}>
          {transitions.map((status) => <option key={status} value={status}>{orderStatuses[status]}</option>)}
        </select></label>
        {order.status === "paid" && <label>Activación al marcar como entregado<input name="start" type="date" defaultValue={limaToday()} /></label>}
      </div>
    </CommerceForm>}
  </section>;
}

export async function Subscriptions({ db, input }: { db: SupabaseClient; input: PageInput }) {
  const settings = data<Pick<Settings, "renewal_notice_days">>(await db.from("aarach_settings").select("renewal_notice_days").eq("id", 1).single());
  const today = limaToday();
  const end = noticeEnd(today, settings.renewal_notice_days);
  let query = db.from("aarach_subscriptions").select("id,unit_number,starts_on,expires_on,aarach_order_lines(product_name,plan_name,months,aarach_orders(number,aarach_customers(id,name))),aarach_renewals(id,starts_on,expires_on,months)")
    .order("expires_on").order("id").order("created_at", { ascending: false, referencedTable: "aarach_renewals" })
    .limit(20, { referencedTable: "aarach_renewals" });
  if (input.upcoming) query = query.gte("expires_on", today).lte("expires_on", end);
  const subscriptions = data<Subscription[]>(await query.range(...paginate(input)));

  return <>
    <div className={styles.inline}>
      <Link href="/admin/suscripciones" aria-current={!input.upcoming ? "page" : undefined}>Todas</Link>
      <Link href="/admin/suscripciones?alertas=1" aria-current={input.upcoming ? "page" : undefined}>Próximos vencimientos ({settings.renewal_notice_days} días)</Link>
    </div>
    {!subscriptions.length && <Empty>{input.upcoming ? "No hay vencimientos próximos." : "No hay suscripciones en esta página."}</Empty>}
    {subscriptions.slice(0, pageSize).map((sub) => {
      const line = sub.aarach_order_lines;
      const order = line.aarach_orders;
      const status = sub.expires_on <= today ? "Vencida" : sub.starts_on > today ? "Programada" : sub.expires_on <= end ? "Próxima a vencer" : "Vigente";

      return <details className={styles.commerceCard} key={sub.id}>
        <summary><span>{line.product_name} · {order.aarach_customers.name}</span><small>{status} · {formatDate(sub.expires_on)}</small></summary>
        <p className={styles.recordMeta}>{line.plan_name} · Unidad {sub.unit_number} · Pedido #{order.number}</p>
        <CommerceForm command="subscription" submit="Guardar fechas">
          <input name="beforeStart" type="hidden" value={sub.starts_on} />
          <input name="id" type="hidden" value={sub.id} /><input name="before" type="hidden" value={sub.expires_on} />
          <div className={styles.fieldGrid}>
            <label>Activación<input name="start" type="date" defaultValue={sub.starts_on} required /></label>
            <label>Vencimiento<input name="end" type="date" defaultValue={sub.expires_on} required /></label>
          </div>
        </CommerceForm>
        <CommerceForm command="renewal" submit="Registrar renovación">
          <input name="id" type="hidden" value={sub.id} /><input name="before" type="hidden" value={sub.expires_on} />
          <div className={styles.fieldGrid}><label>Meses de la renovación
            <input name="months" type="number" min={1} max={120} defaultValue={line.months} required />
          </label></div>
        </CommerceForm>
        {sub.aarach_renewals.length > 0 && <>
          <h2 className={styles.innerTitle}>Últimas renovaciones</h2>
          <ul className={styles.recordList}>{sub.aarach_renewals.map((renewal) => <li key={renewal.id}>
            <strong>{duration(renewal.months)}</strong><span>{formatDate(renewal.starts_on)} al {formatDate(renewal.expires_on)}</span>
          </li>)}</ul>
        </>}
      </details>;
    })}
    <Pager route="/admin/suscripciones" page={input.page} more={subscriptions.length > pageSize} filter={input.upcoming ? "&alertas=1" : ""} />
  </>;
}

export async function SettingsView({ db, email }: { db: SupabaseClient; email?: string }) {
  const settings = data<Settings>(await db.from("aarach_settings").select("whatsapp,contact_email,payment_instructions,renewal_notice_days").eq("id", 1).single());
  return <>
    <section className={styles.commerceCard}>
      <h2>Configuración comercial</h2>
      <CommerceForm command="settings">
        <div className={styles.fieldGrid}>
          <label>WhatsApp comercial<input name="whatsapp" type="tel" required maxLength={15} defaultValue={settings.whatsapp} /></label>
          <label>Correo de contacto<input name="email" type="email" maxLength={254} defaultValue={settings.contact_email ?? ""} /></label>
          <label>Días de aviso antes del vencimiento<input name="days" type="number" min={1} max={60} required defaultValue={settings.renewal_notice_days} /></label>
          <label className={styles.wide}>Instrucciones de pago<textarea name="payment" maxLength={1000} defaultValue={settings.payment_instructions ?? ""} /></label>
        </div>
      </CommerceForm>
    </section>
    <section className={styles.settings} aria-labelledby="admin-account-heading">
      <h2 id="admin-account-heading">Cuenta</h2>
      <dl><dt>Correo electrónico</dt><dd>{email ?? "Sin correo registrado"}</dd><dt>Rol</dt><dd>Administrador</dd></dl>
    </section>
  </>;
}
