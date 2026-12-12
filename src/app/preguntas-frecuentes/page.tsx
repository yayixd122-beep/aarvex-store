import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FaqList } from "@/components/storefront";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Preguntas frecuentes", "Resuelve tus dudas sobre planes digitales, precios en soles y pedidos por WhatsApp en AARACH.", "/preguntas-frecuentes");

export default function FaqPage() {
  return <div className="light-page"><div className="shell page-space narrow">
    <div className="page-heading"><h1>Preguntas frecuentes.</h1><p>Planes, precios y pedidos en AARACH.</p></div>
    <FaqList />
    <div className="support-callout"><h2>¿Tienes otra pregunta?</h2><Link className="text-link" href="/soporte">Ir a soporte <ArrowRight size={17} /></Link></div>
  </div></div>;
}

