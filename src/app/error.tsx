"use client";

import Link from "next/link";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <div className="shell page-space"><div className="empty-state" role="alert">
    <h1>No pudimos cargar esta página.</h1><p>Vuelve a intentarlo o regresa a la tienda.</p>
    <button type="button" onClick={retry} className="button button-primary">Volver a intentar</button>
    <Link className="text-link" href="/tienda">Ir a la tienda</Link>
  </div></div>;
}

