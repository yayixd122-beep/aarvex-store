import Link from "next/link";

export default function NotFound() {
  return <div className="shell page-space"><div className="empty-state">
    <h1>Página no encontrada.</h1><p>Explora los servicios disponibles en AARACH.</p>
    <Link className="button button-primary" href="/tienda">Ir a la tienda</Link>
  </div></div>;
}

