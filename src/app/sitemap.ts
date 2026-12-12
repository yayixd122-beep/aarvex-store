import type { MetadataRoute } from "next";
import { products } from "@/lib/catalog";
import { canIndex, siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!canIndex) return [];
  return ["/", "/tienda", "/web", "/preguntas-frecuentes", "/soporte", ...products.filter((product) => product.available).map(({ slug }) => `/tienda/${slug}`)]
    .map((path) => ({ url: new URL(path, siteUrl).href }));
}

