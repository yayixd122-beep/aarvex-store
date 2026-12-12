import { Suspense } from "react";
import { CatalogBrowser, CatalogLoading } from "@/components/catalog-browser";
import { ComparisonLink } from "@/components/comparison";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Tienda", "Explora las suscripciones y servicios digitales de AARACH. Busca por categoría y compara planes y precios en soles.", "/tienda");

export default function StorePage() {
  return <div className="light-page">
    <div className="shell page-space">
      <div className="page-heading section-heading-row"><div><h1>Tienda.</h1><p>Encuentra el servicio y el plan que van contigo.</p></div><ComparisonLink /></div>
      <div id="filtros">
        <Suspense fallback={<CatalogLoading />}><CatalogBrowser /></Suspense>
      </div>
    </div>
  </div>;
}

