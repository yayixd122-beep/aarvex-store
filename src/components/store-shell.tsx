import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Analytics } from "@vercel/analytics/next";
import { CartProvider } from "@/components/cart-provider";
import { Navigation } from "@/components/navigation";
import { Brand } from "@/components/brand";
import { LegalFooter } from "@/components/legal-document";
import { Reveal } from "@/components/reveal";
import { whatsappLink } from "@/lib/catalog";
import { getStoreData } from "@/lib/store-catalog";

export async function StoreShell({ children }: { children: ReactNode }) {
  const store = await getStoreData();
  return <>
    <CartProvider store={store}>
      <Navigation />
      <main id="contenido" tabIndex={-1}>{children}</main>
      <footer className="site-footer">
        <div className="shell">
          <div className="footer-top">
            <div><Brand /><p>Suscripciones y servicios digitales.</p></div>
            <nav className="footer-group" aria-labelledby="footer-store-heading">
              <h2 id="footer-store-heading">Explora</h2>
              <ul className="footer-links">
                <li><Link href="/tienda">Tienda</Link></li>
                <li><Link href="/tienda#filtros">Categorías</Link></li>
                <li><Link href="/web">AARACH WEB</Link></li>
              </ul>
            </nav>
            <nav className="footer-group" aria-labelledby="footer-help-heading">
              <h2 id="footer-help-heading">Ayuda</h2>
              <ul className="footer-links">
                <li><Link href="/preguntas-frecuentes">Preguntas frecuentes</Link></li>
                <li><Link href="/soporte">Soporte</Link></li>
                <li><a href={whatsappLink("Hola, AARACH. Tengo una consulta.", store.whatsapp)} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight size={14} aria-hidden="true" /></a></li>
              </ul>
            </nav>
          </div>
          <LegalFooter />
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
  </>;
}
