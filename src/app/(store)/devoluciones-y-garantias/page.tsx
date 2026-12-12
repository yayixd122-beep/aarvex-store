import Link from "next/link";
import { LegalDocument, legalMetadata } from "@/components/legal-document";
import { legalDetails, legalDocuments } from "@/lib/legal";

const document = legalDocuments.refunds;
export const metadata = legalMetadata(document);

export default function RefundsPage() {
  return <LegalDocument document={document} sections={[
    { id: "solicitud", title: "Cómo solicitar asistencia", content: <ol>
      <li>Contacta a AARACH por el WhatsApp indicado en <Link href="/soporte">Contacto y soporte</Link>.</li>
      <li>Indica el servicio y plan, cuándo realizaste el pedido, qué ocurrió y qué solución solicitas. Si tienes una referencia del pedido o un comprobante, puedes facilitarlo para ayudar a identificar la compra. Evita enviar contraseñas o códigos de acceso.</li>
      <li>Conserva la conversación y los comprobantes. Por ejemplo, si el plan que recibiste es distinto al que pediste, indica qué plan elegiste y qué acceso recibiste.</li>
    </ol> },
    { id: "soluciones", title: "Falta de entrega, activación e incumplimientos", content: <p>Si el servicio no se entregó en el plazo acordado, no se activó correctamente, dejó de funcionar antes de lo ofrecido o difiere del plan contratado, puedes solicitar una solución. Según el caso y el Código de Protección y Defensa del Consumidor, corresponde evaluar la corrección, una nueva ejecución del servicio o la devolución de lo pagado. Una incidencia de una plataforma externa no elimina las obligaciones de AARACH ni tus derechos legales.</p> },
    { id: "plazos", title: "Plazos y garantías", content: <>
      {legalDetails.sales.warrantyAppliesToAllServices && <p>Todos los servicios de AARACH cuentan con garantía. Si necesitas asistencia, indica por WhatsApp qué servicio contrataste y cuándo apareció el problema.</p>}
      <p>El plazo para responder un reclamo o queja presentado en el Libro es de hasta 15 días hábiles improrrogables. Este plazo corresponde a la respuesta escrita. El plazo de ejecución de una solución debe comunicarse según el caso y las obligaciones aplicables. Se mantienen las garantías legales.</p>
    </> },
    { id: "indecopi", title: "Otras vías de atención", content: <p>Puedes acudir al Indecopi y ejercer las demás vías previstas en la ley. Consulta la <a href="https://consumidor.gob.pe/libro-de-reclamaciones/">orientación oficial sobre reclamos y quejas</a> y el <a href="https://consumidor.gob.pe/2023/03/15/codigo-de-proteccion-y-defensa-del-consumidor-ley-no-29571/">Código de Protección y Defensa del Consumidor</a>.</p> },
  ]} />;
}
