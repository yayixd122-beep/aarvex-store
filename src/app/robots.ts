import type { MetadataRoute } from "next";
import { canIndex, siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: canIndex ? "/" : undefined, disallow: canIndex ? undefined : "/" },
    sitemap: canIndex ? new URL("/sitemap.xml", siteUrl).href : undefined,
  };
}

