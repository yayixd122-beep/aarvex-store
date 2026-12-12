import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import styles from "./admin.module.css";

export const metadata: Metadata = {
  title: { default: "Administración", template: "%s | AARACH" },
  description: "Panel administrativo de AARACH.",
  robots: { index: false, follow: false },
  alternates: null,
  openGraph: null,
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className={styles.admin}>
    <Suspense fallback={<p className={styles.loading} role="status">Verificando el acceso…</p>}>
      {children}
    </Suspense>
  </div>;
}
