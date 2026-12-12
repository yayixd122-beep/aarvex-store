"use client";

import { useActionState, useState, type ReactNode } from "react";
import { saveCommerce } from "./commerce-actions";
import styles from "./admin.module.css";

export function CommerceForm({ command, submit = "Guardar", children }: {
  command: Parameters<typeof saveCommerce>[0];
  submit?: string;
  children: ReactNode;
}) {
  const [state, action, pending] = useActionState(saveCommerce.bind(null, command), null);
  return <form action={action} className={styles.commerceForm}>
    {children}
    <div className={styles.formActions}>
      <button className="button button-primary" type="submit" disabled={pending}>{pending ? "Guardando…" : submit}</button>
      {state && <p role={state.ok ? "status" : "alert"} className={state.ok ? styles.success : styles.loginError}>{state.message}</p>}
    </div>
  </form>;
}

export function OrderPlanFields({ plans }: { plans: { id: string; label: string }[] }) {
  const [rows, setRows] = useState(1);
  return <div className={styles.orderFields}>
    {Array.from({ length: rows }, (_, index) => <div className={styles.fieldPair} key={index}>
      <label>Plan {index + 1}<select name="plan" required defaultValue="">
        <option value="" disabled>Seleccionar</option>
        {plans.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
      </select></label>
      <label>Cantidad<input name={`quantity-${index}`} type="number" min={1} max={99} defaultValue={1} required /></label>
    </div>)}
    <div className={styles.inline}>
      <button className="button button-outline" type="button" disabled={rows >= 30} onClick={() => setRows(rows + 1)}>Añadir línea</button>
      {rows > 1 && <button className="button button-outline" type="button" onClick={() => setRows(rows - 1)}>Quitar última línea</button>}
    </div>
  </div>;
}
