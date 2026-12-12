import { FavoritesView } from "@/components/favorites";
import { pageMetadata } from "@/lib/seo";

export const metadata = {
  ...pageMetadata("Favoritos", "Encuentra tus servicios guardados de AARACH y elige cuáles conectar a tu red.", "/favoritos"),
  robots: { index: false, follow: true },
};

export default function FavoritesPage() {
  return <div className="light-page"><div className="shell page-space">
    <div className="page-heading"><h1>Tus favoritos.</h1></div>
    <FavoritesView />
  </div></div>;
}
