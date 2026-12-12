"use client";

import { useCallback, useRef, useState, type FormEvent } from "react";
import styles from "./legal-document.module.css";

const initialDetails = {
  kind: "Reclamo",
  subjectType: "Servicio",
  amount: "",
  description: "",
  replyChannel: "Correo electrónico",
  detail: "",
  request: "",
};

type ComplaintDetails = typeof initialDetails;
type DemoReceipt = ComplaintDetails & { number: string; date: string };

const limaDate = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "America/Lima",
});

export function ComplaintDemo() {
  const [details, setDetails] = useState(initialDetails);
  const [receipt, setReceipt] = useState<DemoReceipt | null>(null);
  const [error, setError] = useState("");
  const sequence = useRef(0);
  const focusNewCase = useCallback((node: HTMLSelectElement | null) => {
    if (sequence.current > 0) node?.focus();
  }, []);

  function update(field: keyof ComplaintDetails, value: string) {
    setDetails((current) => ({ ...current, [field]: value }));
    setError("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const description = details.description.trim();
    const detail = details.detail.trim();
    const request = details.request.trim();

    if (!description || !detail || !request) {
      setError("Completa la descripción, el detalle y el pedido de la prueba.");
      return;
    }

    sequence.current += 1;
    setReceipt({
      ...details,
      description,
      detail,
      request,
      number: `DEMO-${String(sequence.current).padStart(4, "0")}`,
      date: limaDate.format(new Date()),
    });
  }

  if (receipt) {
    const amount = receipt.amount === "" ? "Sin monto" : `S/ ${Number(receipt.amount).toFixed(2)}`;
    const copy = [
      "AARACH · Hoja de demostración",
      "Esta copia no acredita un reclamo ni una queja.",
      `Número de prueba: ${receipt.number}`,
      `Fecha de prueba: ${receipt.date} (Perú)`,
      `Tipo: ${receipt.kind}`,
      `${receipt.subjectType}: ${receipt.description}`,
      `Monto: ${amount}`,
      `Medio de respuesta simulado: ${receipt.replyChannel}`,
      `Detalle: ${receipt.detail}`,
      `Pedido: ${receipt.request}`,
    ].join("\n");

    return <div className={styles.receipt} aria-labelledby="demo-recibo-titulo">
      <h3 id="demo-recibo-titulo" tabIndex={-1} ref={(node) => { node?.focus(); }}>Simulación completada</h3>
      <p>Número de prueba <strong>{receipt.number}</strong></p>
      <p>La prueba termina aquí. No se envió ni se registró una reclamación real.</p>
      <div className={styles.sheetActions}>
        <a className="button button-primary" href={`data:text/plain;charset=utf-8,${encodeURIComponent(copy)}`}
          download={`AARACH-${receipt.number}.txt`}>Descargar copia de prueba</a>
        <button className="button button-outline" type="button" onClick={() => {
          setReceipt(null);
          setDetails(initialDetails);
        }}>Empezar otra prueba</button>
      </div>
    </div>;
  }

  return <form className={styles.sheet} aria-label="Formulario de demostración" aria-describedby="demo-instrucciones" onSubmit={submit}>
    <fieldset>
      <legend>Producto o servicio</legend>
      <label>Bien contratado
        <select ref={focusNewCase} value={details.subjectType} onChange={(event) => update("subjectType", event.target.value)}>
          <option>Servicio</option><option>Producto</option>
        </select>
      </label>
      <label>Monto de prueba (S/)
        <input type="number" min="0" max="999999.99" step="0.01" value={details.amount}
          onChange={(event) => update("amount", event.target.value)} />
      </label>
      <label>Descripción del producto o servicio
        <textarea required maxLength={240} value={details.description} placeholder="Ej. Suscripción de prueba"
          onChange={(event) => update("description", event.target.value)} />
      </label>
    </fieldset>
    <fieldset>
      <legend>Reclamación y pedido</legend>
      <label>Tipo
        <select value={details.kind} onChange={(event) => update("kind", event.target.value)}>
          <option>Reclamo</option><option>Queja</option>
        </select>
      </label>
      <label>Medio de respuesta simulado
        <select value={details.replyChannel} onChange={(event) => update("replyChannel", event.target.value)}>
          <option>Correo electrónico</option><option>Carta al domicilio</option>
        </select>
      </label>
      <label>Detalle
        <textarea required maxLength={1500} value={details.detail} placeholder="Describe una situación ficticia"
          onChange={(event) => update("detail", event.target.value)} />
      </label>
      <label>Pedido concreto del consumidor
        <textarea required maxLength={800} value={details.request} placeholder="Indica la solución que pedirías"
          onChange={(event) => update("request", event.target.value)} />
      </label>
    </fieldset>
    <div className={styles.sheetActions}>
      <button type="submit" className="button button-primary">Simular registro</button>
      {error && <p role="alert">{error}</p>}
    </div>
  </form>;
}
