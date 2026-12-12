import { ComparisonView } from "@/components/comparison";
import { pageMetadata } from "@/lib/seo";

export const metadata = {
  ...pageMetadata("Comparar planes", "Compara precios, servicios y duraciones de hasta tres opciones del catálogo de AARACH.", "/comparar"),
  robots: { index: false, follow: true },
};

export default function ComparePage() {
  return <div className="light-page"><div className="shell page-space">
    <div className="page-heading"><h1>Compara tus planes.</h1></div>
    <ComparisonView />
  </div></div>;
}
