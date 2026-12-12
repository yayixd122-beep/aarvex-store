import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Analytics } from "@vercel/analytics/next";
import { CartProvider } from "@/components/cart-provider";
import { Navigation } from "@/components/navigation";
import { Brand } from "@/components/brand";
import { Reveal } from "@/components/reveal";
import { pageMetadata, siteUrl, storeDescription } from "@/lib/seo";
import { whatsappLink } from "@/lib/catalog";
import "./globals.css";

export const metadata: Metadata = {
  ...pageMetadata("Suscripciones y servicios digitales", storeDescription, "/"),
  title: { default: "AARACH", template: "%s | AARACH" },
  metadataBase: new URL(siteUrl),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-PE">
      <body>
        <CartProvider>
          <Navigation />
          <main id="contenido" tabIndex={-1}>{children}</main>
          <footer className="site-footer">
            <div className="shell">
              <div className="footer-top">
                <div><Brand /><p>Suscripciones y servicios digitales.</p></div>
                <div className="footer-links">
                  <Link href="/tienda#filtros">Categorías</Link>
                  <Link href="/tienda">Tienda</Link>
                  <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link>
                  <Link href="/soporte">Soporte</Link>
                  <a href={whatsappLink("Hola, AARACH. Tengo una consulta.")} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight size={14} /></a>
                </div>
              </div>
              <div className="footer-bottom">
                <div>
                  <span>© AARACH</span>
                  <small className="footer-credit">Creado por <i>Aaron Vasquez</i></small>
                </div>
                <span>Perú · Precios en soles (S/)</span>
              </div>
            </div>
          </footer>
        </CartProvider>
        <Reveal />
        <Analytics />
      </body>
    </html>
  );
}
