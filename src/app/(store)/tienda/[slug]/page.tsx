import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import { Carousel } from "@/components/carousel";
import { ProductConfigurator } from "@/components/product-configurator";
import { ProductCard } from "@/components/storefront";
import { categories, findProduct, whatsappLink } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import { getStoreData } from "@/lib/store-catalog";

export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const { products } = await getStoreData();
  if (!products.length) return [{ slug: "no-disponible" }];
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/tienda/[slug]">) {
  const { products } = await getStoreData();
  const product = findProduct((await params).slug, products);
  if (!product) notFound();
  return pageMetadata(product.name, product.description, `/tienda/${product.slug}`, product.image);
}

export default async function ProductPage({ params }: PageProps<"/tienda/[slug]">) {
  const { products, whatsapp } = await getStoreData();
  const product = findProduct((await params).slug, products);
  if (!product) notFound();
  const related = products.filter((item) => item.available && item.category === product.category && item.id !== product.id);
  const alternatives = products.filter((item) => item.available && item.category !== product.category && item.id !== product.id);
  const recommended = [...related, ...alternatives].slice(0, 5);

  return <div className="product-surface">
    <div className="shell page-space product-page">
      <nav className="breadcrumb" aria-label="Ruta de navegación"><Link href="/tienda"><ChevronLeft size={16} /> Tienda</Link>
        <ChevronRight size={14} aria-hidden="true" /><Link href={`/tienda?categoria=${product.category}`}>{categories[product.category]}</Link>
      </nav>
      <div className="product-detail">
        <div className="detail-art"><Image src={product.image} alt="" width={307} height={307}
          sizes="(max-width: 640px) calc(77vw - 28px), (max-width: 1023px) 44vw, 430px" preload /></div>
        <div className="detail-copy">
          <h1>{product.name}</h1>
          <p className="product-description">{product.description}</p>
          <ProductConfigurator product={product} />
          <a className="text-link detail-support" href={whatsappLink(`Hola, AARACH. Tengo una consulta sobre ${product.name}.`, whatsapp)} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={17} /> Consultar sobre este servicio
          </a>
        </div>
      </div>
    </div>
    {recommended.length > 0 && <section className="featured-chapter">
      <div className="shell"><div className="section-heading"><h2>También te puede interesar.</h2></div>
        <Carousel label="Servicios relacionados">{recommended.map((item) => <ProductCard key={item.id} product={item} />)}</Carousel>
      </div>
    </section>}
  </div>;
}

