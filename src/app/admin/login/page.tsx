import { ShieldCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { AdminLoginForm } from "./login-form";
import styles from "../admin.module.css";

export default function AdminLoginPage() {
  return <main className={styles.login}>
    <div className={styles.loginIntro}>
      <Brand />
      <div>
        <ShieldCheck size={32} strokeWidth={1.5} className={styles.loginIcon} aria-hidden="true" />
        <h1>Administración</h1>
        <p>Acceso para las cuentas autorizadas de AARACH.</p>
      </div>
    </div>
    <div className={styles.loginBody}>
      <h2>Iniciar sesión</h2>
      <AdminLoginForm />
    </div>
  </main>;
}
