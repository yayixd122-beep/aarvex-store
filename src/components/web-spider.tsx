"use client";

import Image from "next/image";
import type { Product } from "@/lib/catalog";
import { BrandSymbol } from "./brand";
import styles from "./web-builder.module.css";

const center = 200;

function ring(count: number, radius: number, rotation = 0) {
  return Array.from({ length: count }, (_, index) => {
    const angle = index * 2 * Math.PI / count + rotation;
    return { x: center + radius * Math.cos(angle), y: center + radius * Math.sin(angle) };
  });
}

export function ServiceWeb({ primary, other, selected, pulse, toggle }: {
  primary: Product[];
  other: Product[];
  selected: ReadonlySet<string>;
  pulse: number;
  toggle: (product: Product) => void;
}) {
  const outer = other.length > 0;
  const radius = outer ? 103 : 150;
  const nodes = [
    ...ring(primary.length, radius).map((point, index) => ({ ...point, product: primary[index], outer: false })),
    ...ring(other.length, 169, -Math.PI / 2).map((point, index) => ({ ...point, product: other[index], outer: true })),
  ];
  const rings = [0.48, .66, .83, 1].map((scale) => ring(primary.length, radius * scale));
  if (outer) rings.push(ring(other.length, 169, -Math.PI / 2));

  return <div className={styles.web} data-outer-ring={outer} role="group" aria-label="Telaraña de servicios">
    <div className={styles.webPlane}>
      <svg className={styles.webDrawing} viewBox="0 0 400 400" aria-hidden="true">
        {rings.map((points, index) => <polygon key={index} className={styles.ring}
          points={points.map(({ x, y }) => `${x},${y}`).join(" ")} />)}
        {nodes.map(({ product, x, y }) => <g key={product.slug}>
          <line className={styles.spoke} x1={center} y1={center} x2={x} y2={y} />
          <line className={styles.connection} data-connected={selected.has(product.slug)} pathLength={1} x1={center} y1={center} x2={x} y2={y} />
        </g>)}
        {pulse > 0 && <circle key={pulse} className={styles.pulse} cx={center} cy={center} r="46" />}
        <circle className={styles.hub} cx={center} cy={center} r="45" />
        <svg x="170" y="172" width="60" height="54" viewBox="0 0 100 90"><BrandSymbol /></svg>
      </svg>
      {nodes.map(({ x, y, product, outer }) => <button key={product.slug} type="button"
        className={`${styles.node} ${outer ? styles.outerNode : ""}`}
        style={{ left: `${x / 4}%`, top: `${y / 4}%` }}
        aria-label={`Conectar ${product.name} en la telaraña`} aria-pressed={selected.has(product.slug)}
        title={product.name} onClick={() => toggle(product)}>
        <Image src={product.image} alt="" width={64} height={64} sizes="60px" />
      </button>)}
    </div>
  </div>;
}
