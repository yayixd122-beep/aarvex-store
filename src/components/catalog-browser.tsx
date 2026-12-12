"use client";

import { Search, SearchX } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { catalogSearchMaxLength, categories, initialPrice, type Category } from "@/lib/catalog";
import { useStoreData } from "./cart-provider";
import { ProductCard } from "./storefront";

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

export function CatalogBrowser() {
  const params = useSearchParams();
  const category = params.get("categoria");
  const query = (params.get("q") ?? "").slice(0, catalogSearchMaxLength);
  const initialCategory = Object.keys(categories).includes(category ?? "") ? category as Category : "todos";
  return <CatalogResults key={JSON.stringify([initialCategory, query])} initialCategory={initialCategory} initialQuery={query} />;
}

export function CatalogLoading() {
  return <>
    <p className="sr-only" role="status">Cargando los filtros…</p>
    <div inert><CatalogResults initialCategory="todos" initialQuery="" /></div>
  </>;
}

function CatalogResults({ initialCategory, initialQuery }: { initialCategory: Category | "todos"; initialQuery: string }) {
  const { products } = useStoreData();
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [order, setOrder] = useState("featured");
  const normalizedQuery = normalize(query);
  const results = products.filter((product) => product.available &&
    (category === "todos" || product.category === category) &&
    normalize(`${product.name} ${categories[product.category]}`).includes(normalizedQuery));
  if (order !== "featured") results.sort((a, b) => (initialPrice(a) - initialPrice(b)) * (order === "asc" ? 1 : -1));

  return <>
    <div className="catalog-tools">
      <label className="search-field"><Search size={20} aria-hidden="true" /><span className="sr-only">Buscar en el catálogo</span>
        <input type="search" maxLength={catalogSearchMaxLength} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar un servicio" />
      </label>
      <label className="sort-field"><span className="sr-only">Ordenar productos</span>
        <select value={order} onChange={(event) => setOrder(event.target.value)}>
          <option value="featured">Orden del catálogo</option>
          <option value="asc">Precio de menor a mayor</option>
          <option value="desc">Precio de mayor a menor</option>
        </select>
      </label>
    </div>
    <div className="filters" role="group" aria-label="Filtrar por categoría">
      <button type="button" aria-pressed={category === "todos"} onClick={() => setCategory("todos")}>Todos</button>
      {(Object.keys(categories) as Category[]).map((key) =>
        <button type="button" key={key} aria-pressed={category === key} onClick={() => setCategory(key)}>{categories[key]}</button>
      )}
    </div>
    <p className="result-count" aria-live="polite">{results.length} {results.length === 1 ? "servicio" : "servicios"}</p>
    {results.length > 0 ? <div className="product-grid">{results.map((product) => <ProductCard key={product.id} product={product} inCatalog />)}</div>
      : <div className="empty-state"><SearchX size={32} aria-hidden="true" /><h2>Sin resultados</h2><p>Prueba otra búsqueda o cambia de categoría.</p>
        <button className="button button-outline" onClick={() => { setQuery(""); setCategory("todos"); }}>Restablecer filtros</button>
      </div>}
  </>;
}

