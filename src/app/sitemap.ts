import type { MetadataRoute } from "next";
import { getStoreData } from "@/lib/store-catalog";
import { canIndex, siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!canIndex) return [];
  const { products } = await getStoreData();
  return ["/", "/tienda", "/web", "/preguntas-frecuentes", "/soporte", ...products.filter((product) => product.available).map(({ slug }) => `/tienda/${slug}`)]
    .map((path) => ({ url: new URL(path, siteUrl).href }));
}

