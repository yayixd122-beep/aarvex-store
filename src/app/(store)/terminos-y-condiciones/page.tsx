import Link from "next/link";
import { LegalDocument, legalMetadata } from "@/components/legal-document";
import { duration } from "@/lib/catalog";
import { legalDetails, legalDocuments } from "@/lib/legal";

const document = legalDocuments.terms;
const { sales } = legalDetails;
export const metadata = legalMetadata(document);

export default function TermsPage() {
  return <LegalDocument document={document} sections={[
    { id: "pedido", title: "Selección y pedido", content: <p>El catálogo indica el plan, su duración y el precio en soles. El carrito permite revisar la selección y preparar un mensaje de pedido para enviarlo a AARACH por WhatsApp. Abrir WhatsApp no confirma la compra ni realiza un cobro. Antes de pagar, revisa el importe total y las condiciones aplicables que AARACH te comunique.</p> },
    { id: "pago-y-activacion", title: "Pago, entrega y vigencia", content: <>
      <p>AARACH acepta pagos por {sales.paymentMethods.join(", ")}. Los planes mensuales ofrecen {duration(sales.serviceMonths)} de servicio y renovación por {duration(sales.renewalMonths)}. Revisa en el catálogo la duración del plan que elegiste.</p>
      <p>Antes de contratar se deben indicar cuándo se confirma el pedido, cómo y en qué plazo se activa, cuándo empieza el acceso y de qué forma se renueva. Si existe un cobro recurrente, sus condiciones y la forma de cancelarlo deben informarse antes de contratar y contar con la aceptación expresa del comprador.</p>
    </> },
    { id: "responsabilidades", title: "Responsabilidades", content: <p>AARACH debe informar las condiciones relevantes y entregar el servicio en los términos ofrecidos y acordados. El comprador debe revisar su selección, proporcionar los datos necesarios para cumplir el pedido y usar el acceso conforme a las condiciones comunicadas. Consulta <Link href={legalDocuments.refunds.path}>Devoluciones y garantías</Link> si el servicio presenta un problema.</p> },
    { id: "aarach-web", title: "Promociones, descuentos y combos", content: <p>AARACH WEB calcula el descuento sobre el subtotal de los planes elegibles según la cantidad de servicios distintos elegibles seleccionados. Los planes excluidos conservan su precio y no cuentan para el tramo. Los combos son selecciones personalizables y el importe se recalcula al cambiar sus planes. La vigencia, las restricciones y la compatibilidad de cada promoción con otros descuentos deben indicarse junto con la oferta cuando correspondan.</p> },
    { id: "terceros", title: "Servicios de terceros y derechos del consumidor", content: <>
      <p>El uso de un servicio de terceros puede estar sujeto a las condiciones de su plataforma. Sus marcas se utilizan para identificar los servicios. Su mención no implica afiliación, patrocinio ni autorización. Las condiciones de terceros no eliminan las obligaciones de AARACH por lo que ofrece y vende.</p>
      <p>Se aplican los derechos del <a href="https://consumidor.gob.pe/2023/03/15/codigo-de-proteccion-y-defensa-del-consumidor-ley-no-29571/">Código de Protección y Defensa del Consumidor</a> y las disposiciones sobre comercio electrónico del <a href="https://busquedas.elperuano.pe/dispositivo/NL/2486266-3">Decreto Legislativo N.º 1729</a>.</p>
    </> },
  ]} />;
}
