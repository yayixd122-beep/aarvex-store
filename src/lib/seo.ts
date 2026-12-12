import type { Metadata } from "next";

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
export const siteUrl = rawSiteUrl ? new URL(rawSiteUrl).origin : undefined;
export const heroImage = "/media/hero-red.webp";
export const storeDescription = "Suscripciones y servicios digitales en Perú. Explora el catálogo de AARACH, elige tu plan y prepara tu pedido por WhatsApp.";

export function pageMetadata(title: string, description: string, path: string, image = heroImage): Metadata {
  const url = siteUrl ? new URL(path, siteUrl).href : undefined;
  return {
    title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      type: "website",
      siteName: "AARACH",
      locale: "es_PE",
      title: `${title} | AARACH`,
      description,
      url,
      images: siteUrl ? [{ url: new URL(image, siteUrl).href, alt: "AARACH" }] : undefined,
    },
  };
}

