export const officialWhatsApp = "51917974811";
export const officialStoreUrl = "https://store.proyectoss.site";

export function whatsappLink(message: string) {
  return `https://wa.me/${officialWhatsApp}?text=${encodeURIComponent(message)}`;
}
