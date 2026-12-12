import Link from "next/link";
import { LegalDocument, legalMetadata } from "@/components/legal-document";
import { legalDocuments } from "@/lib/legal";

const document = legalDocuments.cookies;
export const metadata = legalMetadata(document);

export default function CookiesPage() {
  return <LegalDocument document={document} sections={[
    { id: "almacenamiento-local", title: "Almacenamiento local de funciones solicitadas", content: <>
      <p>El sitio utiliza almacenamiento local del navegador para conservar estas selecciones cuando usas cada función. Las claves no tienen una caducidad configurada y se conservan hasta que se borran los datos del sitio o el navegador los elimina.</p>
      <dl>
        <dt>Carrito</dt><dd><code>aarach-cart-v1</code> guarda planes, cantidades y grupos. El sitio también puede leer la clave heredada <code>aarvex-cart-v1</code>.</dd>
        <dt>Favoritos</dt><dd><code>aarach-favorites-v1</code> guarda los servicios marcados.</dd>
        <dt>Comparación</dt><dd><code>aarach-compare-v1</code> guarda los planes seleccionados para comparar.</dd>
        <dt>AARACH WEB</dt><dd><code>aarach-web-v1</code> guarda la selección del configurador.</dd>
      </dl>
    </> },
    { id: "medicion", title: "Medición de visitas", content: <p>Vercel Web Analytics se usa para medir el tráfico. Según Vercel, la herramienta funciona sin cookies y utiliza un identificador temporal a partir de la solicitud. La <Link href={legalDocuments.privacy.path}>política de privacidad</Link> describe los datos de medición. El código revisado no incorpora cookies de publicidad, píxeles de remarketing ni widgets externos de WhatsApp.</p> },
    { id: "controles", title: "Control de los datos en tu navegador", content: <p>Puedes eliminar los datos de aarach.store desde los ajustes de tu navegador. Al hacerlo se pierden las selecciones guardadas, incluido el carrito anterior si existe. Si abres un enlace de WhatsApp, el sitio o la aplicación de destino aplica su propia configuración.</p> },
    { id: "referencias", title: "Referencias", content: <ul>
      <li><a href="https://www.gob.pe/institucion/anpd/informes-publicaciones/2670212-oc-n-02-2022-jus-dgtaipd-sobre-disposiciones-de-la-ley-n-29733-ley-de-proteccion-de-datos-personales-y-su-reglamento-derecho-de-informacion-transferencia-de-datos-y-tratamiento-de-datos-a-traves-de-cookies">Criterios de la ANPD sobre el tratamiento mediante cookies</a></li>
      <li><a href="https://vercel.com/docs/analytics/privacy-policy">Documentación de privacidad de Vercel Web Analytics</a></li>
    </ul> },
  ]} />;
}
