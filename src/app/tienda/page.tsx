import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog-browser";
import { ProductCard } from "@/components/storefront";
import { ComparisonLink } from "@/components/comparison";
import { products } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Tienda", "Explora las suscripciones y servicios digitales de AARACH. Busca por categoría y compara planes y precios en soles.", "/tienda");

export default function StorePage() {
  return <div className="light-page">
    <div className="shell page-space">
      <div className="page-heading section-heading-row"><div><h1>Tienda.</h1><p>Encuentra el servicio y el plan que van contigo.</p></div><ComparisonLink /></div>
      <div id="filtros">
        <Suspense fallback={
          <>
            <p className="result-count" role="status">Cargando los filtros…</p>
            <div className="product-grid">{products.filter((product) => product.available).map((product) => <ProductCard key={product.id} product={product} />)}</div>
          </>
        }><CatalogBrowser /></Suspense>
      </div>
    </div>
  </div>;
}

