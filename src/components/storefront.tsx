import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, Film, Headphones, PenTool, Sparkles, Tv } from "lucide-react";
import { categories, duration, initialPrice, soles, type Category, type Product } from "@/lib/catalog";
import { FavoriteButton } from "./favorites";

const categoryIcons = { entretenimiento: Film, musica: Headphones, diseno: PenTool, productividad: Sparkles, television: Tv };

export function CategoryLinks() {
  return (
    <ul className="category-links">
      {(Object.keys(categories) as Category[]).map((category) => {
        const Icon = categoryIcons[category];
        return <li key={category}><Link href={`/tienda?categoria=${category}`} className="category-tile">
          <Icon className="category-symbol" size={23} strokeWidth={1.5} aria-hidden="true" />
          <span>{categories[category]}</span><ArrowUpRight className="category-arrow" size={16} aria-hidden="true" />
        </Link></li>;
      })}
    </ul>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const firstPlan = product.plans[0];
  return (
    <article className="product-card">
      <div className="card-copy">
        <FavoriteButton product={product} />
        <p className="card-category">{categories[product.category]}</p>
        <h3>{product.name}</h3>
      </div>
      <div className="card-art">
        <Image src={product.image} alt="" width={308} height={308} sizes="(max-width: 640px) 160px, 240px" />
      </div>
      <div className="card-bottom">
        <p>{product.plans.length > 1 ? "Desde " : ""}{soles(initialPrice(product))}
          <small>{product.plans.length > 1 ? `${product.plans.length} duraciones` : duration(firstPlan.months)}</small>
        </p>
        <Link className="button card-button" aria-label={`Ver planes de ${product.name}`} href={`/tienda/${product.slug}`}>Ver planes <ChevronRight size={14} /></Link>
      </div>
    </article>
  );
}

const questions = [
  ["¿Cómo hago un pedido?", "Elige un servicio y la duración que prefieras. Puedes comprar directamente o reunir varios servicios en tu carrito. Revisa el resumen y envía tu pedido a AARACH por WhatsApp."],
  ["¿En qué moneda están los precios?", "Todos los importes del catálogo y del carrito están en soles peruanos (S/)."],
  ["¿Puedo elegir la duración?", "En la ficha de cada servicio puedes ver las duraciones disponibles. Si hay más de una opción, el precio cambia al seleccionarla."],
  ["¿Cómo consulto por activación o renovaciones?", "Escríbenos por WhatsApp con el nombre del servicio. Si ya hiciste un pedido, incluye el plan que elegiste."],
];

export function FaqList({ compact = false }: { compact?: boolean }) {
  return <div className="faq-list">{questions.slice(0, compact ? 3 : questions.length).map(([question, answer]) => (
    <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>
  ))}</div>;
}

