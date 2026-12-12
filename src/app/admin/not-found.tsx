import Link from "next/link";
import styles from "./admin.module.css";

export default function MissingAdminPage() {
  return <main className={styles.missing}>
    <h1>Página no disponible</h1>
    <Link className="button button-primary" href="/admin" prefetch={false}>Volver al panel</Link>
  </main>;
}
