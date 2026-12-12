import type { Metadata } from "next";
import { officialStoreUrl } from "./commercial";

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
export const siteUrl = new URL(rawSiteUrl || officialStoreUrl).origin;
export const canIndex = process.env.VERCEL_ENV !== "preview";
export const heroImage = "/media/hero-red.webp";
export const storeDescription = "Suscripciones y servicios digitales en Perú. Explora el catálogo de AARACH, elige tu plan y prepara tu pedido por WhatsApp.";

export function pageMetadata(title: string, description: string, path: string, image = heroImage): Metadata {
  const url = new URL(path, siteUrl).href;
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: canIndex ? undefined : { index: false, follow: false },
    openGraph: {
      type: "website",
      siteName: "AARACH",
      locale: "es_PE",
      title: `${title} | AARACH`,
      description,
      url,
      images: [{ url: new URL(image, siteUrl).href, alt: "AARACH" }],
    },
  };
}

