import type { Metadata } from "next";
import localFont from "next/font/local";
import { pageMetadata, siteUrl, storeDescription } from "@/lib/seo";
import "./globals.css";

const inter = localFont({
  src: "../../public/fonts/inter.woff2",
  weight: "400 700",
  variable: "--font-inter",
  display: "swap",
});
const interTight = localFont({
  src: "../../public/fonts/inter-tight.woff2",
  weight: "400 700",
  variable: "--font-inter-tight",
  display: "swap",
});

export const metadata: Metadata = {
  ...pageMetadata("Suscripciones y servicios digitales", storeDescription, "/"),
  title: { default: "AARACH", template: "%s | AARACH" },
  metadataBase: new URL(siteUrl),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-PE" className={`${inter.variable} ${interTight.variable}`}>
      <body>
        {children}
      </body>
    </html>
  );
}
