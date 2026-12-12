import {
  ArrowUpRight, Box, ClipboardList, LayoutDashboard, LogOut, RefreshCcw, Settings, UsersRound,
} from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { requireAdmin } from "@/lib/admin/auth";
import { logoutAdmin } from "./actions";
import { Customers, Dashboard, Orders, Products, SettingsView, Subscriptions, type PageInput } from "./commerce-views";
import styles from "./admin.module.css";

export const adminSections = {
  productos: { title: "Productos", icon: Box, summary: "Gestiona el catálogo, sus planes y su disponibilidad.", View: Products },
  pedidos: { title: "Pedidos", icon: ClipboardList, summary: "Registra pedidos y consulta su entrega.", View: Orders },
  clientes: { title: "Clientes", icon: UsersRound, summary: "Consulta los datos de contacto y el historial de compras.", View: Customers },
  suscripciones: { title: "Suscripciones", icon: RefreshCcw, summary: "Revisa activaciones, renovaciones y próximos vencimientos.", View: Subscriptions },
  ajustes: { title: "Ajustes", icon: Settings, summary: "Configura los datos comerciales y las alertas.", View: SettingsView },
};

export type AdminSection = keyof typeof adminSections;
export async function AdminPanel({ section, input = { page: 0 } }: { section?: AdminSection; input?: PageInput }) {
  const { email, supabase } = await requireAdmin();
  const active = section ? adminSections[section] : undefined;
  let content;
  try {
    content = active ? await active.View({ db: supabase, input, email }) : await Dashboard({ db: supabase });
  } catch {
    content = <p className={styles.commerceEmpty} role="alert">No se pudieron cargar los datos. Comprueba la conexión y las migraciones de Supabase.</p>;
  }

  return <div className={styles.workspace}>
    <aside className={styles.sidebar}>
      <div className={styles.brand}><Brand /></div>
      <nav className={styles.navigation} aria-label="Navegación administrativa">
        <Link href="/admin" prefetch={false} aria-current={!section ? "page" : undefined}>
          <LayoutDashboard size={19} aria-hidden="true" /> Inicio
        </Link>
        {Object.entries(adminSections).map(([id, { title, icon: Icon }]) =>
          <Link key={id} href={`/admin/${id}`} prefetch={false} aria-current={section === id ? "page" : undefined}>
            <Icon size={19} aria-hidden="true" /> {title}
          </Link>,
        )}
      </nav>
      <form className={styles.logout} action={logoutAdmin}>
        <button type="submit"><LogOut size={18} aria-hidden="true" /> Cerrar sesión</button>
      </form>
    </aside>
    <main className={styles.content}>
      <div className={styles.topbar}>
        <span>Panel administrativo</span>
        <span className={styles.account}>Administrador</span>
      </div>
      {active ? <>
        <header className={styles.sectionHeading}><h1>{active.title}</h1><p>{active.summary}</p></header>
        {content}
      </> : <>
        <header className={styles.overview}>
          <h1>Inicio</h1>
          <p>Consulta las ventas y la actividad registrada de AARACH.</p>
          <Link href="/" prefetch={false} className={styles.storeLink}>Ver la tienda <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </header>
        {content}
      </>}
    </main>
  </div>;
}
