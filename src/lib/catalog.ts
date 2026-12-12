export const categories = {
  entretenimiento: "Entretenimiento",
  musica: "Música",
  diseno: "Diseño y edición",
  productividad: "Productividad e inteligencia artificial",
  television: "Televisión digital",
} as const;

export type Category = keyof typeof categories;

export type Plan = {
  id: string;
  name: string;
  months: number;
  price: number; // Céntimos de sol
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  description: string;
  image: string;
  available: boolean;
  plans: readonly Plan[];
};

function plan(months: number, price: number, name = "Suscripción"): Plan {
  return { id: String(months), name, months, price };
}

function product(slug: string, name: string, category: Category, description: string, plans: readonly Plan[]): Product {
  return { id: slug, slug, name, category, description, image: `/media/${slug}.webp`, available: true, plans };
}

export const products = [
  product("netflix-premium", "Netflix Premium", "entretenimiento", "Encuentra series, películas y documentales para tu próxima noche de streaming.", [plan(1, 1300, "Premium")]),
  product("crunchyroll", "Crunchyroll", "entretenimiento", "Un servicio de streaming dedicado al anime.", [plan(1, 700)]),
  product("disney-plus", "Disney+", "entretenimiento", "Películas, series y documentales en una plataforma de streaming.", [plan(1, 800)]),
  product("disney-plus-espn", "Disney+ + ESPN", "entretenimiento", "Entretenimiento de Disney+ y contenido deportivo de ESPN.", [plan(1, 800, "Disney+ + ESPN")]),
  product("hbo-max", "HBO Max", "entretenimiento", "Streaming de series, películas y documentales de HBO Max.", [plan(1, 800)]),
  product("paramount-plus", "Paramount+", "entretenimiento", "Series, películas y entretenimiento en streaming.", [plan(1, 800)]),
  product("prime-video", "Prime Video", "entretenimiento", "Descubre series y películas en la plataforma de streaming Prime Video.", [plan(1, 700)]),
  product("directv-go-l1-max", "DirecTV GO + L1 Max (TV)", "entretenimiento", "Una opción de televisión digital con DirecTV GO y L1 Max.", [plan(1, 1500, "DirecTV GO + L1 Max (TV)")]),
  product("spotify-premium", "Spotify Premium", "musica", "Música y podcasts en la plataforma de audio Spotify.", [plan(1, 850, "Premium")]),
  product("canva-pro", "Canva Pro", "diseno", "Crea presentaciones, publicaciones y otros proyectos de diseño visual.", [plan(1, 400, "Pro"), plan(3, 500, "Pro"), plan(6, 800, "Pro"), plan(12, 1000, "Pro")]),
  product("capcut-pro", "CapCut Pro", "diseno", "Una herramienta para editar videos y dar forma a tus proyectos audiovisuales.", [plan(1, 1100, "Pro")]),
  product("adobe-express", "Adobe Express", "diseno", "Crea piezas gráficas y contenido para tus proyectos digitales.", [plan(1, 1500)]),
  product("office-365", "Office 365", "productividad", "Herramientas de productividad para documentos, hojas de cálculo y presentaciones.", [plan(1, 1000)]),
  product("gemini-pro", "Gemini Pro", "productividad", "Un asistente de inteligencia artificial para explorar ideas y trabajar con texto.", [plan(18, 1000, "Pro")]),
  product("iptv", "IPTV", "television", "Televisión distribuida a través de internet. Elige la duración de tu suscripción.", [plan(1, 550), plan(3, 1200), plan(6, 2100)]),
];

export const featuredSlugs = ["netflix-premium", "canva-pro", "spotify-premium", "gemini-pro", "iptv"];

export function findProduct(slug: string) {
  return products.find((item) => item.slug === slug);
}

export function initialPrice(product: Product) {
  return Math.min(...product.plans.map((option) => option.price));
}

const money = new Intl.NumberFormat("en-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export function soles(cents: number) {
  return `S/ ${money.format(cents / 100)}`;
}

export function duration(months: number) {
  if (months === 12) return "1 año";
  return months === 1 ? "1 mes" : `${months} meses`;
}

export const officialWhatsApp = "51917974811";

export function whatsappLink(message: string) {
  return `https://wa.me/${officialWhatsApp}?text=${encodeURIComponent(message)}`;
}

