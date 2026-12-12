export const officialWhatsApp = "51917974811";
export const officialStoreUrl = "https://store.proyectoss.site";

export function directCheckoutHref(slug: string, planId: string) {
  return `/finalizar-pedido?${new URLSearchParams({ servicio: slug, plan: planId })}`;
}

export function whatsappLink(message: string) {
  return `https://wa.me/${officialWhatsApp}?text=${encodeURIComponent(message)}`;
}
