import type { MetadataRoute } from "next";
import { products } from "@/lib/catalog";
import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  return ["/", "/tienda", "/preguntas-frecuentes", "/soporte", ...products.filter((product) => product.available).map(({ slug }) => `/tienda/${slug}`)]
    .map((path) => ({ url: new URL(path, siteUrl).href }));
}

