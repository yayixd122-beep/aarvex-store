import { Suspense } from "react";
import { CartLoading, CheckoutView } from "@/components/cart-views";
import { pageMetadata } from "@/lib/seo";

export const metadata = { ...pageMetadata("Finalizar pedido", "Revisa tu pedido de AARACH y envíalo por WhatsApp.", "/finalizar-pedido"), robots: { index: false, follow: true } };

export default function CheckoutPage() {
  return <div className="light-page checkout-page"><div className="shell page-space"><div className="page-heading"><h1>Finalizar pedido.</h1></div>
    <Suspense fallback={<CartLoading />}><CheckoutView /></Suspense>
  </div></div>;
}

