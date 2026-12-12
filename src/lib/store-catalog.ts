import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { officialWhatsApp, products, type Product } from "./catalog";
import { supabasePublicConfig } from "./supabase/config";

export const storeCatalogTag = "aarach-store-catalog";

export type StoreData = { products: readonly Product[]; whatsapp: string };

export async function getStoreData(): Promise<StoreData> {
  // Permite verificar la migración en local antes de cambiar la fuente del catálogo público.
  if (process.env.AARACH_CATALOG_SOURCE !== "supabase") return { products, whatsapp: officialWhatsApp };
  return getLiveStoreData();
}

async function getLiveStoreData(): Promise<StoreData> {
  "use cache";
  cacheTag(storeCatalogTag);
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });

  const config = supabasePublicConfig();
  if (!config) throw new Error("El catálogo de Supabase no está configurado.");

  const response = await fetch(new URL("/rest/v1/rpc/aarach_store_catalog", config.url), {
    headers: { apikey: config.key },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("No se pudo consultar el catálogo de Supabase.");
  return response.json() as Promise<StoreData>;
}
