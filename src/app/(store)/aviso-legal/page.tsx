import Link from "next/link";
import { Fragment } from "react";
import { LegalDocument, legalMetadata } from "@/components/legal-document";
import { officialWhatsApp, whatsappLink } from "@/lib/commercial";
import { legalDetails, legalDocuments } from "@/lib/legal";
import { siteUrl } from "@/lib/seo";

const document = legalDocuments.notice;
const { legalName, ruc, address, email } = legalDetails.owner;
const ownerDetails = [
  ["Titular", legalName],
  ["RUC", ruc],
  ["Domicilio", address],
  ["Correo oficial", email],
].filter(([, value]) => Boolean(value));

export const metadata = legalMetadata(document);

export default function LegalNoticePage() {
  return <LegalDocument document={document} sections={[
    { id: "titular", title: "Titular y contacto", content: <>
      <p>AARACH es el nombre comercial de la tienda de servicios y suscripciones digitales que opera en <a href={siteUrl}>aarach.store</a>. El canal de soporte publicado es <a href={whatsappLink("Hola, AARACH. Tengo una consulta.")}>WhatsApp (+{officialWhatsApp})</a>.</p>
      {ownerDetails.length > 0 && <dl>
        {ownerDetails.map(([label, value]) => <Fragment key={label}><dt>{label}</dt><dd>{value}</dd></Fragment>)}
      </dl>}
    </> },
    { id: "uso", title: "Uso del sitio", content: <p>Puedes consultar el catálogo, comparar planes y preparar pedidos para enviarlos por WhatsApp. Usa el sitio de forma lícita y respeta los derechos de otras personas. Las condiciones de compra se explican en los <Link href={legalDocuments.terms.path}>Términos y condiciones</Link>.</p> },
    { id: "propiedad-intelectual", title: "Propiedad intelectual y marcas", content: <p>Los contenidos originales están protegidos en la medida prevista por la ley. Las marcas, logotipos y nombres de servicios de terceros pertenecen a sus respectivos titulares y se muestran para identificar los servicios descritos. Su mención no implica afiliación, patrocinio ni autorización.</p> },
  ]} />;
}
