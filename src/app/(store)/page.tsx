import Link from "next/link";
import { ArrowRight, ChevronRight, CircleHelp, ListChecks, MessageCircle } from "lucide-react";
import { Carousel } from "@/components/carousel";
import { HeroArtwork } from "@/components/hero-artwork";
import { ChapterSpider, MarginSpiders } from "@/components/margin-spiders";
import spiderStyles from "@/components/margin-spiders.module.css";
import { RevealSection } from "@/components/reveal";
import { CategoryLinks, FaqList, ProductCard } from "@/components/storefront";
import { featuredSlugs, findProduct } from "@/lib/catalog";
import { heroImage } from "@/lib/seo";
import { getStoreData } from "@/lib/store-catalog";

const benefits = [
  { icon: ListChecks, title: "Planes y precios claros", text: "Consulta la duración y el importe en soles antes de elegir." },
  { icon: MessageCircle, title: "Pedidos por WhatsApp", text: "Revisa el resumen del carrito y envíalo en un solo mensaje." },
  { icon: CircleHelp, title: "Contacto directo", text: "Resuelve tus dudas sobre servicios, planes y pedidos con AARACH." },
];

export default async function Home() {
  const { products } = await getStoreData();
  return <>
    <section className="hero" aria-labelledby="hero-title">
      <MarginSpiders />
      <HeroArtwork src={heroImage} />
      <div className="hero-copy shell">
        <p className="hero-label">AARACH</p>
        <h1 id="hero-title">Tu mundo digital.<br /><span>Sin límites.</span></h1>
        <p className="hero-description">Entretenimiento, creatividad y productividad.<br className="desktop-break" /> Tus servicios digitales en un solo lugar.</p>
        <div className="hero-actions">
          <Link className="button button-primary" href="/tienda">Explorar la tienda <ArrowRight size={17} /></Link>
          <Link className="hero-link" href="#categorias">Ver categorías <ChevronRight size={16} /></Link>
        </div>
      </div>
    </section>
    <section id="categorias" className={`category-chapter ${spiderStyles.chapterSection}`}>
      <ChapterSpider side="right" motion="drop" desktopOnly />
      <RevealSection className="shell">
        <div className="section-heading">
          <h2>Explora por categoría.</h2>
          <p>Todo lo que ves, escuchas y creas.</p>
        </div>
        <CategoryLinks />
      </RevealSection>
    </section>
    <section className={`featured-chapter ${spiderStyles.chapterSection}`}>
      <ChapterSpider side="left" motion="walk" />
      <RevealSection className="shell">
        <div className="section-heading section-heading-row">
          <div><h2>Servicios destacados.</h2><p>Conoce los planes y elige a tu ritmo.</p></div>
          <Link className="text-link" href="/tienda">Ver toda la tienda <ChevronRight size={17} /></Link>
        </div>
        <Carousel label="Servicios destacados">
          {featuredSlugs.map((slug) => {
            const product = findProduct(slug, products);
            return product?.available ? <ProductCard product={product} key={slug} /> : null;
          })}
        </Carousel>
      </RevealSection>
    </section>
    <section className={`benefits-chapter ${spiderStyles.chapterSection}`}>
      <ChapterSpider side="right" motion="walk" desktopOnly />
      <RevealSection className="shell">
        <div className="section-heading"><h2>Compra a tu ritmo.</h2></div>
        <div className="benefits-grid">
          {benefits.map(({ icon: Icon, title, text }) => <article key={title}>
            <Icon size={26} strokeWidth={1.6} aria-hidden="true" /><h3>{title}</h3><p>{text}</p>
          </article>)}
        </div>
      </RevealSection>
    </section>
    <section className={`faq-chapter ${spiderStyles.chapterSection}`}>
      <ChapterSpider side="left" motion="walk" desktopOnly />
      <RevealSection className="shell faq-layout">
        <div className="section-heading">
          <h2>Preguntas frecuentes.</h2>
          <Link className="text-link" href="/preguntas-frecuentes">Ver todas las preguntas <ChevronRight size={17} /></Link>
        </div>
        <FaqList compact />
      </RevealSection>
    </section>
    <section className={`closing-chapter ${spiderStyles.chapterSection}`}>
      <ChapterSpider side="right" motion="drop" />
      <RevealSection className="shell">
        <h2>Encuentra tu próximo plan.</h2>
        <Link className="button button-primary" href="/tienda">Ir a la tienda <ArrowRight size={17} /></Link>
      </RevealSection>
    </section>
  </>;
}
