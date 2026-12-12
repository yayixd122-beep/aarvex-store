import { CartView } from "@/components/cart-views";
import { pageMetadata } from "@/lib/seo";

export const metadata = { ...pageMetadata("Carrito", "Revisa los planes y cantidades de tu carrito de AARVEX.", "/carrito"), robots: { index: false, follow: true } };

export default function CartPage() {
  return <div className="light-page"><div className="shell page-space"><div className="page-heading"><h1>Tu carrito.</h1></div><CartView /></div></div>;
}

