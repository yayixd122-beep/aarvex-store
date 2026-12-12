"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { loginAdmin } from "../actions";
import styles from "../admin.module.css";

export function AdminLoginForm() {
  const [error, action, pending] = useActionState(loginAdmin, null);

  return <form action={action} className={styles.loginForm}>
    <label htmlFor="admin-email">Correo electrónico</label>
    <input id="admin-email" name="email" type="email" autoComplete="username" maxLength={254} required />
    <label htmlFor="admin-password">Contraseña</label>
    <input id="admin-password" name="password" type="password" autoComplete="current-password" maxLength={1024} required />
    {error && <p className={styles.loginError} role="alert">{error}</p>}
    <button className="button button-primary" type="submit" disabled={pending}>
      {pending ? "Iniciando sesión…" : "Entrar"} <ArrowRight size={17} aria-hidden="true" />
    </button>
  </form>;
}
