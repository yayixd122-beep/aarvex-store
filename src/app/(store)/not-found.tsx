import Link from "next/link";
import { SpiderDrawing } from "@/components/margin-spiders";

export default function NotFound() {
  return <div className="missing-page page-space">
    <div className="shell narrow">
      <div className="missing-number" aria-hidden="true">404
        <span className="missing-spider"><SpiderDrawing /></span>
      </div>
      <h1><span className="sr-only">404. </span>Ups, te perdiste en nuestra red.</h1>
      <p>Parece que la página que buscas ya no está disponible.</p>
      <div className="missing-actions">
        <Link className="button button-primary" href="/">Volver al inicio</Link>
        <Link className="text-link" href="/tienda">Explorar la tienda</Link>
      </div>
    </div>
  </div>;
}

