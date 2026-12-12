"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Search, ShoppingBag, Menu, X, ArrowUpRight, Heart } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { catalogSearchMaxLength } from "@/lib/catalog";
import { useCart } from "./cart-provider";
import { Brand } from "./brand";
import { useFavorites } from "./favorites";

const links = [
  ["Inicio", "/"],
  ["Tienda", "/tienda"],
  ["AARACH WEB", "/web"],
  ["Preguntas frecuentes", "/preguntas-frecuentes"],
  ["Soporte", "/soporte"],
];

export function Navigation() {
  const pathname = usePathname();
  const { count, additionVersion } = useCart();
  const { value: favorites } = useFavorites();
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!panel) return;
    if (panel === "search") searchInput.current?.focus();
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setPanel(null);
      (panel === "menu" ? menuButton : searchButton).current?.focus();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [panel]);

  function isCurrent(href: string) {
    return href === pathname || (href === "/tienda" && pathname.startsWith("/tienda/"));
  }

  return (
    <header className="site-header">
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <div className="shell nav-row">
        <Brand onClick={() => setPanel(null)} />
        <nav className="desktop-nav" aria-label="Principal">
          {links.map(([label, href]) => <Link key={href} href={href} className={href === "/web" ? "nav-web" : undefined} aria-current={isCurrent(href) ? "page" : undefined} onClick={() => setPanel(null)}>{label}</Link>)}
        </nav>
        <div className="nav-actions">
          <button ref={searchButton} className="icon-button" aria-label={panel === "search" ? "Cerrar buscador" : "Abrir buscador"}
            aria-expanded={panel === "search"} aria-controls={panel === "search" ? "nav-search-panel" : undefined}
            onClick={() => setPanel(panel === "search" ? null : "search")}>
            {panel === "search" ? <X size={19} /> : <Search size={19} />}
          </button>
          <Link className="icon-button bag-link" href="/favoritos" aria-label={`Favoritos, ${favorites.length} servicios`}
            aria-current={isCurrent("/favoritos") ? "page" : undefined} onClick={() => setPanel(null)}>
            <Heart size={19} />
            {favorites.length > 0 && <span className="cart-count" aria-hidden="true">{favorites.length}</span>}
          </Link>
          <Link className="icon-button bag-link" href="/carrito" aria-label={`Carrito, ${count} unidades`} data-cart-target onClick={() => setPanel(null)}>
            <ShoppingBag size={19} />
            <span key={additionVersion} aria-hidden="true" className={additionVersion ? "cart-count cart-count-pulse" : "cart-count"}>{count}</span>
          </Link>
          <button ref={menuButton} className="icon-button mobile-toggle" aria-label={panel === "menu" ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={panel === "menu"} aria-controls={panel === "menu" ? "nav-menu-panel" : undefined}
            onClick={() => setPanel(panel === "menu" ? null : "menu")}>
            {panel === "menu" ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {panel && (
          <motion.div key={panel} id={`nav-${panel}-panel`} className={`nav-panel nav-panel-${panel}`}
            initial={reduced ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.16 }}>
            {panel === "menu" ? (
              <nav className="shell mobile-menu" aria-label="Principal móvil">
                {links.map(([label, href]) => <Link key={href} href={href} className={href === "/web" ? "nav-web" : undefined} aria-current={isCurrent(href) ? "page" : undefined} onClick={() => setPanel(null)}>{label}<ArrowUpRight size={16} /></Link>)}
              </nav>
            ) : (
              <form className="shell nav-search" action="/tienda" onSubmit={() => setPanel(null)}>
                <label className="sr-only" htmlFor="buscar-global">Buscar servicios</label>
                <Search size={19} aria-hidden="true" />
                <input ref={searchInput} id="buscar-global" name="q" type="search" maxLength={catalogSearchMaxLength} placeholder="Buscar un servicio" required />
                <button className="button button-primary" type="submit">Buscar</button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

