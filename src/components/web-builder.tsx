"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronDown, Plus } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { duration, findProduct, soles, type Product } from "@/lib/catalog";
import { localState } from "@/lib/local-state";
import { activePresets, priceWeb, readChoices, resolvePlan } from "@/lib/web-pricing";
import { webTiers, type PlanChoice } from "@/lib/web-config";
import { useCart, useStoreData } from "./cart-provider";
import { PlanSelect } from "./plan-select";
import { ServiceWeb } from "./web-spider";
import styles from "./web-builder.module.css";

const featured = ["netflix-premium", "spotify-premium", "canva-pro", "disney-plus", "prime-video", "hbo-max"];
const draft = localState<PlanChoice[]>("aarach-web-v1", [], readChoices);

type WebPrice = ReturnType<typeof priceWeb>;
type Unlock = { percent: number; sequence: number };

function DiscountProgress({ price, unlock }: { price: WebPrice; unlock: Unlock | null }) {
  const next = webTiers.find((tier) => tier.services > price.eligibleCount);
  const missing = next ? next.services - price.eligibleCount : 0;
  return <section className={styles.progress} aria-label="Progreso de descuento">
    <ol className={styles.tiers}>
      {webTiers.map(({ services, percent }) => <li key={services} data-reached={price.eligibleCount >= services}
        aria-current={price.percent === percent ? "step" : undefined}>
        <strong key={unlock?.percent === percent && price.percent === percent ? unlock.sequence : 0}
          className={unlock?.percent === percent && price.percent === percent ? styles.tierUnlock : undefined}>{percent}%</strong>
        <span>{services === webTiers.at(-1)?.services ? `${services}+` : services} servicios</span>
      </li>)}
    </ol>
    <p aria-live="polite" aria-atomic="true">
      {price.percent > 0 && (next ? `Has desbloqueado un ${price.percent}% de descuento. ` : "Has desbloqueado el descuento máximo.")}
      {next && (missing === 1 ? `Conecta 1 servicio elegible más para conseguir un ${next.percent}%.` :
        `Conecta ${missing} servicios elegibles para desbloquear un ${next.percent}%.`)}
    </p>
  </section>;
}

function WebSummary({ price }: { price: WebPrice }) {
  return <div className={styles.summary} aria-live="polite" aria-atomic="true">
    <div><span>Servicios conectados</span><strong>{price.lines.length}</strong></div>
    {price.lines.length > 0 && <ul data-lenis-prevent tabIndex={price.lines.length > 2 ? 0 : undefined} aria-label="Servicios elegidos">
      {price.lines.map(({ product, plan, eligible }) => <li key={product.slug}>
        <span>{product.name}<small>{plan.name} · {duration(plan.months)}{!eligible && " · Sin descuento"}</small></span><span>{soles(plan.price)}</span>
      </li>)}
    </ul>}
    <div><span>Subtotal</span><span>{soles(price.subtotal)}</span></div>
    <div className={styles.discount}><span>Descuento WEB ({price.percent}%)</span><span>− {soles(price.saving)}</span></div>
    <div className={styles.total}><strong>Total de tu red</strong><strong>{soles(price.total)}</strong></div>
  </div>;
}

function ServiceCard({ product, choice, planId, toggle, change }: {
  product: Product; choice?: PlanChoice; planId?: string; toggle: () => void; change: (planId: string) => void;
}) {
  const plan = product.plans.find((option) => option.id === (choice?.planId ?? planId)) ?? product.plans[0];
  return <article className={styles.service} data-selected={Boolean(choice)}>
    <button className={styles.selectService} type="button" aria-pressed={Boolean(choice)} onClick={toggle}>
      <Image src={product.image} alt="" width={48} height={48} sizes="48px" />
      <strong>{product.name}</strong>
      <span>{soles(plan.price)}</span>
      <span className={styles.check}>{choice ? <Check size={13} /> : <Plus size={13} />}</span>
    </button>
    <PlanSelect product={product} plan={plan} change={change} />
  </article>;
}

export function WebBuilder() {
  const params = useSearchParams();
  const { products } = useStoreData();
  const cart = useCart();
  const saved = draft.useValue();
  const editId = params.get("editar");
  const editing = editId === null ? undefined : cart.groups.find((group) => group.id === editId);
  const preset = activePresets(products).find((item) => item.id === params.get("combo"));
  const favoriteChoices = params.getAll("favorito").flatMap((value) => {
    const [slug, planId] = value.split(":");
    return resolvePlan({ slug, planId }, products) ? [{ slug, planId }] : [];
  });
  if (!saved.ready || (editId !== null && !cart.ready)) return <WebBuilderLoading />;
  if (editId !== null && !editing) return <div className={styles.message}>
    <p>Esta red ya no está en el carrito.</p><Link href="/carrito" className="button button-outline">Volver al carrito</Link>
  </div>;
  return <Builder key={editId ?? "draft"} initial={editing?.choices ?? preset?.choices ?? (favoriteChoices.length ? favoriteChoices : saved.value)}
    seeded={Boolean(preset || favoriteChoices.length)}
    editing={editing} />;
}

export function WebBuilderLoading() {
  return <>
    <p className="sr-only" role="status">Cargando tu red…</p>
    <div inert><Builder initial={[]} seeded={false} loading /></div>
  </>;
}

function Builder({ initial, seeded, editing, loading = false }: {
  initial: readonly PlanChoice[];
  seeded: boolean;
  editing?: { id: string; name: string };
  loading?: boolean;
}) {
  const router = useRouter();
  const { saveGroup } = useCart();
  const { products } = useStoreData();
  const primary = featured.flatMap((slug) => {
    const product = findProduct(slug, products);
    return product?.available ? [product] : [];
  });
  const remaining = products.filter((product) => product.available && !featured.includes(product.slug));
  const [choices, setChoices] = useState(() => priceWeb(initial, undefined, products).lines.map(({ slug, planId }) => ({ slug, planId })));
  const [preferred, setPreferred] = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState(() => choices.some(({ slug }) => !featured.includes(slug)));
  const [unlock, setUnlock] = useState<Unlock | null>(null);
  const [error, setError] = useState("");
  const [showMobileBar, setShowMobileBar] = useState(false);
  const catalog = useRef<HTMLElement>(null);
  const purchase = useRef<HTMLButtonElement>(null);
  const price = priceWeb(choices, undefined, products);
  const selected = new Set(price.lines.map(({ slug }) => slug));
  const shownOthers = expanded ? remaining : remaining.filter((item) => selected.has(item.slug));

  useEffect(() => {
    if (loading) return;
    const catalogElement = catalog.current;
    const purchaseButton = purchase.current;
    if (!catalogElement || !purchaseButton) return;
    let catalogVisible = false;
    let purchaseVisible = false;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === catalogElement) catalogVisible = entry.isIntersecting;
        if (entry.target === purchaseButton) purchaseVisible = entry.isIntersecting;
      }
      setShowMobileBar(catalogVisible && !purchaseVisible);
    }, { rootMargin: "-64px 0px 0px" });
    observer.observe(catalogElement);
    observer.observe(purchaseButton);
    return () => observer.disconnect();
  }, [loading]);

  function commit(next: PlanChoice[]) {
    const percent = priceWeb(next, undefined, products).percent;
    if (!document.hidden && percent > price.percent) {
      setUnlock((previous) => ({ percent, sequence: (previous?.sequence ?? 0) + 1 }));
    }
    setChoices(next);
    if (!editing) {
      draft.save(next);
      if (seeded) window.history.replaceState(null, "", "/web");
    }
  }

  function toggle(product: Product) {
    if (selected.has(product.slug)) commit(choices.filter(({ slug }) => slug !== product.slug));
    else commit([...choices.filter(({ slug }) => slug !== product.slug), { slug: product.slug, planId: preferred[product.slug] ?? product.plans[0].id }]);
  }

  function card(product: Product) {
    return <ServiceCard key={product.slug} product={product} choice={choices.find(({ slug }) => slug === product.slug)}
      planId={preferred[product.slug]} toggle={() => toggle(product)} change={(planId) => {
        setPreferred({ ...preferred, [product.slug]: planId });
        if (selected.has(product.slug)) commit(choices.map((item) => item.slug === product.slug ? { ...item, planId } : item));
      }} />;
  }

  function submit(event: MouseEvent<HTMLButtonElement>) {
    if (saveGroup(choices, { id: editing?.id, name: editing?.name, source: event.currentTarget })) {
      if (editing) router.push("/carrito");
    } else setError("Esta red ya no está en el carrito.");
  }

  return <div className={styles.builder}>
    <div className={styles.rail}>
      <div className={styles.visual}>
        <ServiceWeb primary={primary} other={shownOthers} selected={selected} pulse={unlock?.sequence ?? 0} toggle={toggle} />
        <DiscountProgress price={price} unlock={unlock} />
      </div>
      <section className={styles.purchase} aria-label="Resumen de tu red">
        <WebSummary price={price} />
        <button ref={purchase} type="button" className={`button ${styles.buy}`} disabled={!price.lines.length} onClick={submit}>
          {editing ? "Guardar cambios en el carrito" : "Añadir mi red al carrito"}
        </button>
        {editing && <Link href="/carrito" className={styles.cancel}>Cancelar edición</Link>}
        {error && <p role="status">{error}</p>}
      </section>
    </div>
    <section ref={catalog} className={styles.catalog} aria-label="Seleccionar servicios">
      <div className={styles.tools}>
        <Link href="/favoritos">Usar favoritos</Link>
        <button type="button" disabled={!choices.length} onClick={() => { setPreferred({}); commit([]); }}>Limpiar selección</button>
      </div>
      <div className={styles.cards}>{primary.map(card)}{shownOthers.map(card)}</div>
      {remaining.length > 0 && <button className={styles.more} type="button" aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}>{expanded ? "Ver menos servicios" : "Ver todos los servicios"} <ChevronDown size={17} /></button>}
    </section>
    {showMobileBar && <section className={styles.mobileBar} aria-label="Total de tu red">
      <div>
        <small key={unlock?.percent === price.percent ? unlock.sequence : 0}
          className={unlock?.percent === price.percent ? styles.tierUnlock : undefined}>
          {price.percent ? `${price.percent}% de descuento` : "Total de tu red"}
        </small>
        <strong>{soles(price.total)}</strong>
      </div>
      <button type="button" className={`button ${styles.buy}`} disabled={!price.lines.length} onClick={submit}>
        {editing ? "Guardar cambios" : "Añadir al carrito"}
      </button>
    </section>}
  </div>;
}

export function WebPresets() {
  const { saveGroup } = useCart();
  const { products } = useStoreData();
  const combos = activePresets(products);
  if (!combos.length) return null;
  return <section className={styles.presets}>
    <h2>Combos prediseñados</h2>
    <div className={styles.cards}>{combos.map(({ id, name, category, choices, price }) => <article key={id} className={styles.preset}>
      <p>{category}</p><h3>{name}</h3>
      <WebSummary price={price} />
      <Link className="button button-outline" href={`/web?combo=${encodeURIComponent(id)}`}>Personalizar red</Link>
      <button className={`button ${styles.buy}`} type="button" onClick={(event) => saveGroup(choices, { name, source: event.currentTarget })}>Añadir al carrito</button>
    </article>)}</div>
  </section>;
}
