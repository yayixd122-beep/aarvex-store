import { Suspense } from "react";
import { WebBuilder, WebPresets } from "@/components/web-builder";
import styles from "@/components/web-builder.module.css";
import { pageMetadata, siteUrl } from "@/lib/seo";
import { webTiers } from "@/lib/web-config";

const description = `Combina suscripciones digitales de AARACH y desbloquea descuentos de hasta el ${webTiers.at(-1)?.percent ?? 0}% en servicios elegibles.`;
export const metadata = pageMetadata("AARACH WEB — Construye tu propia red", description, "/web");

export default function WebPage() {
  return <div className={`page-space web-page ${styles.page}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "AARACH WEB — Construye tu propia red",
      description,
      url: new URL("/web", siteUrl).href,
      inLanguage: "es-PE",
    }).replace(/</g, "\\u003c") }} />
    <div className={`web-content ${styles.shell}`}>
      <header className={styles.heading}>
        <p>AARACH WEB</p>
        <h1>Construye tu propia red.</h1>
        <p>Más conexiones. Más beneficios.</p>
        <p>Cuanto más conectas, menos pagas.</p>
      </header>
      <Suspense fallback={<p className={styles.message} role="status">Cargando tu red…</p>}><WebBuilder /></Suspense>
      <WebPresets />
    </div>
  </div>;
}
