import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import { getStoreData } from "@/lib/store-catalog";

export const metadata = pageMetadata("Contacto y soporte", "Contacta a AARACH por WhatsApp para consultas sobre servicios, suscripciones y pedidos.", "/soporte");

export default async function SupportPage() {
  const { whatsapp } = await getStoreData();
  const number = `+${whatsapp.replace(/^(51)(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4")}`;
  return <div className="light-page"><div className="shell page-space narrow">
    <div className="page-heading"><h1>Contacto y soporte.</h1><p>Conversa con AARACH sobre tus servicios o pedidos.</p></div>
    <div className="contact-card">
      <MessageCircle size={32} strokeWidth={1.5} aria-hidden="true" />
      <h2>WhatsApp</h2><p>{number}</p>
      <a className="button button-primary" target="_blank" rel="noopener noreferrer" href={whatsappLink("Hola, AARACH. Tengo una consulta.", whatsapp)}>Escríbenos <ArrowUpRight size={17} /></a>
    </div>
    <div className="support-callout"><h2>Consultas sobre planes y pedidos</h2><Link className="text-link" href="/preguntas-frecuentes">Ver preguntas frecuentes <ArrowUpRight size={16} /></Link></div>
  </div></div>;
}

