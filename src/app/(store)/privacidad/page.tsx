import Link from "next/link";
import { LegalDocument, legalMetadata } from "@/components/legal-document";
import { legalDocuments } from "@/lib/legal";

const document = legalDocuments.privacy;
export const metadata = legalMetadata(document);

export default function PrivacyPage() {
  return <LegalDocument document={document} sections={[
    { id: "alcance", title: "Alcance", content: <p>Esta política describe los datos que intervienen cuando navegas en aarach.store, preparas un pedido o contactas a AARACH. El tratamiento de datos personales se rige por la Ley N.º 29733 y su reglamento.</p> },
    { id: "datos-y-finalidades", title: "Datos y finalidades", content: <ul>
      <li>La tienda guarda en el navegador selecciones de carrito, favoritos, comparación y AARACH WEB para recuperar las acciones que solicitas. La <Link href={legalDocuments.cookies.path}>política de cookies</Link> detalla estas claves.</li>
      <li>Al enviar un pedido o consulta por WhatsApp, AARACH recibe el número, el texto que envías y los datos de perfil que el servicio muestra. El mensaje de pedido preparado en el sitio contiene los planes, cantidades y el importe correspondiente. Estos datos se usan para tramitar el pedido, responder consultas y dar soporte.</li>
      <li>Si adjuntas un comprobante al conversar con AARACH, el mensaje incluye los datos visibles en ese documento. Antes de compartirlo, revisa si contiene información ajena al pedido.</li>
    </ul> },
    { id: "base-y-servicios", title: "Bases del tratamiento y servicios externos", content: <>
      <p>Los datos necesarios para preparar, ejecutar o atender una relación contractual se tratan para esos fines en los supuestos previstos por la ley. Las obligaciones legales y los tratamientos que dependan de consentimiento deben informarse según corresponda.</p>
      <p>WhatsApp interviene cuando abres el enlace al servicio. Vercel Web Analytics mide visitas y puede registrar rutas, referencia, ubicación aproximada y características del dispositivo o navegador. Vercel indica que utiliza un identificador derivado de la solicitud que descarta a las 24 horas.</p>
      <p><a href="https://www.whatsapp.com/legal/privacy-policy?eea=0">Política de privacidad de WhatsApp</a> · <a href="https://vercel.com/docs/analytics/privacy-policy">Privacidad de Vercel Web Analytics</a></p>
    </> },
    { id: "conservacion", title: "Conservación en tu navegador", content: <p>Puedes eliminar las selecciones del carrito, favoritos, comparación y AARACH WEB borrando los datos de aarach.store desde los ajustes de tu navegador.</p> },
    { id: "arco", title: "Derechos ARCO", content: <>
      <p>Puedes solicitar acceso a tus datos, rectificar los inexactos, solicitar su cancelación u oponerte a su tratamiento en los casos previstos por la ley. También puedes revocar el consentimiento cuando sea la base del tratamiento.</p>
      <p>La solicitud debe identificar a la persona solicitante o a su representante, precisar el derecho y la petición, e indicar dónde recibir respuesta. Si no recibes respuesta en el plazo aplicable o discrepas de ella, puedes <a href="https://www.gob.pe/9269-iniciar-procedimiento-para-el-ejercicio-de-derechos-de-acceso-rectificacion-cancelacion-y-oposicion">solicitar tutela ante la ANPD</a>.</p>
    </> },
    { id: "fuentes", title: "Normativa de referencia", content: <ul>
      <li><a href="https://leyes.congreso.gob.pe/Documentos/Leyes/29733.pdf">Ley N.º 29733</a></li>
      <li><a href="https://www.gob.pe/institucion/anpd/normas-legales/6554453-16-2024-jus">Reglamento aprobado por el D. S. N.º 016-2024-JUS</a></li>
    </ul> },
  ]} />;
}
