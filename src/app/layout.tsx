import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { CartProvider } from "@/components/cart-provider";
import { Navigation } from "@/components/navigation";
import { Reveal } from "@/components/reveal";
import { pageMetadata, siteUrl, storeDescription } from "@/lib/seo";
import { whatsappLink } from "@/lib/catalog";
import "./globals.css";

export const metadata: Metadata = {
  ...pageMetadata("Suscripciones y servicios digitales", storeDescription, "/"),
  title: { default: "AARVEX | Suscripciones y servicios digitales", template: "%s | AARVEX" },
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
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
                <div><Link href="/" className="brand"><Image src="/icon.png" width={23} height={23} alt="" />AARVEX</Link><p>Suscripciones y servicios digitales.</p></div>
                <div className="footer-links">
                  <Link href="/tienda">Tienda</Link>
                  <Link href="/#categorias">Categorías</Link>
                  <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link>
                  <Link href="/soporte">Soporte</Link>
                  <a href={whatsappLink("Hola, AARVEX. Tengo una consulta.")} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight size={14} /></a>
                </div>
              </div>
              <div className="footer-bottom"><span>© AARVEX</span><span>Perú · Precios en soles (S/)</span></div>
            </div>
          </footer>
        </CartProvider>
        <Reveal />
      </body>
    </html>
  );
}
