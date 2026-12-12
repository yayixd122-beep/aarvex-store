import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { legalDetails, legalDocuments, legalDraftsVisible } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";
import styles from "./legal-document.module.css";

type Document = (typeof legalDocuments)[keyof typeof legalDocuments];
type Section = { id: string; title: string; content: ReactNode };

export function legalMetadata({ title, description, path }: Document) {
  return { ...pageMetadata(title, description, path), robots: { index: false, follow: false } };
}

export function LegalDocument({ document, sections }: {
  document: Document;
  sections: Section[];
}) {
  if (!legalDraftsVisible) notFound();

  const date = new Intl.DateTimeFormat("es-PE", { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(legalDetails.draftUpdatedOn));

  return (
    <div className={styles.page}>
      <div className="shell">
        <header className={styles.header}>
          <h1>{document.title}</h1>
          <p>{document.description}</p>
          <span className={styles.provisional}>Documento provisional</span>
          <p className={styles.date}>Actualizado el <time dateTime={legalDetails.draftUpdatedOn}>{date}</time></p>
        </header>
        <div className={styles.columns}>
          <nav className={styles.index} aria-label="Índice de esta página">
            <h2>En esta página</h2>
            <ul>{sections.map(({ id, title }) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}</ul>
          </nav>
          <article className={styles.article}>
            {sections.map(({ id, title, content }) => (
              <section key={id} id={id} aria-labelledby={`${id}-titulo`}>
                <h2 id={`${id}-titulo`}>{title}</h2>
                {content}
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}

export function LegalFooter() {
  if (!legalDraftsVisible) return null;

  return (
    <nav className={styles.footer} aria-labelledby="footer-legal-heading">
      <h2 id="footer-legal-heading">Documentos legales provisionales</h2>
      <ul>{Object.values(legalDocuments).map(({ path, title }) => (
        <li key={path}><Link href={path}>{title}</Link></li>
      ))}</ul>
    </nav>
  );
}
