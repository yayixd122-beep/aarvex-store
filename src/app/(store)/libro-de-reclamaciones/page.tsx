import { LegalDocument, legalMetadata } from "@/components/legal-document";
import { ComplaintDemo } from "@/components/complaint-demo";
import styles from "@/components/legal-document.module.css";
import { legalDetails, legalDocuments } from "@/lib/legal";

const document = legalDocuments.complaints;
export const metadata = legalMetadata(document);

export default function ComplaintsBookPage() {
  return <LegalDocument document={document} sections={[
    { id: "reclamo-o-queja", title: "Cuándo corresponde un reclamo o una queja", content: <dl>
      <dt>Reclamo</dt><dd>Disconformidad relacionada con un producto o servicio, como una activación pendiente o un plan distinto al contratado.</dd>
      <dt>Queja</dt><dd>Malestar por la atención al público u otra disconformidad ajena al producto o servicio.</dd>
    </dl> },
    { id: "hoja", title: "Hoja de Reclamación", content: <>
      <p id="demo-instrucciones"><strong>Demostración privada.</strong> Usa datos ficticios. El formulario no envía información ni abre un reclamo o queja real.</p>
      <div className={styles.sheet}>
        <fieldset disabled>
          <legend>Registro y proveedor</legend>
          <label>Número de hoja <input /></label>
          <label>Fecha de presentación <input type="date" /></label>
          <label>Titular o razón social <input defaultValue={legalDetails.owner.legalName ?? ""} /></label>
          <label>RUC <input defaultValue={legalDetails.owner.ruc ?? ""} /></label>
          <label>Domicilio del establecimiento <input defaultValue={legalDetails.owner.address ?? ""} /></label>
          <label>Código de identificación, si corresponde <input defaultValue={legalDetails.complaints.establishmentCode ?? ""} /></label>
          <label>Destinatario de la copia <input /></label>
        </fieldset>
        <fieldset disabled>
          <legend>Datos del consumidor</legend>
          <label>Nombres y apellidos <input defaultValue="Persona de prueba" /></label>
          <label>Tipo de documento <select defaultValue=""><option value="">Seleccionar</option><option>DNI</option><option>CE</option></select></label>
          <label>Número de documento <input /></label>
          <label>Domicilio <input /></label>
          <label>Teléfono <input type="tel" /></label>
          <label>Correo electrónico <input type="email" /></label>
        </fieldset>
        <fieldset disabled>
          <legend>Padre, madre o representante de un menor de edad</legend>
          <label>Nombres y apellidos <input /></label>
          <label>Domicilio <input /></label>
          <label>Teléfono <input type="tel" /></label>
          <label>Correo electrónico <input type="email" /></label>
        </fieldset>
      </div>
      <ComplaintDemo />
      <div className={styles.sheet}>
        <fieldset disabled>
          <legend>Atención por el proveedor</legend>
          <label>Fecha de comunicación de la respuesta <input type="date" /></label>
          <label>Identificación o firma del proveedor <input /></label>
          <label>Observaciones y acciones adoptadas <textarea /></label>
        </fieldset>
      </div>
    </> },
    { id: "plazo-y-copia", title: "Copia y plazo de respuesta", content: <>
      <p>El proveedor debe responder por escrito al reclamo o queja en un máximo de 15 días hábiles improrrogables, por carta o correo electrónico según lo solicitado. La hoja virtual debe quedar disponible para impresión y para el envío al correo que el consumidor proporcione.</p>
      <p>Presentar un reclamo o queja no es requisito para acudir al Indecopi y no impide recurrir a otras vías de solución. Consulta la <a href="https://consumidor.gob.pe/libro-de-reclamaciones/">guía del Libro de Reclamaciones del Indecopi</a>.</p>
    </> },
  ]} />;
}
