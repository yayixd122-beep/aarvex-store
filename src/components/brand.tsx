import Link from "next/link";

export function BrandSymbol() {
  return <>
    <path d="M18 76 L50 12 L82 76 M33 49 L67 49" fill="none" stroke="currentColor" strokeWidth="8" strokeLinejoin="round" />
    <g className="brand-spider">
      <path d="M50 37 L39 28 L27 28 M50 37 L61 28 L73 28 M50 37 L35 42 L25 57 M50 37 L65 42 L75 57" fill="none" stroke="#ED263D" strokeWidth="3" strokeLinecap="round" />
      <path d="M50 29 L55 39 L50 47 L45 39 Z" fill="#ED263D" />
    </g>
  </>;
}

export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" className="brand" aria-label="AARACH, inicio" onClick={onClick}>
      <svg className="brand-mark" viewBox="0 0 100 90" aria-hidden="true" focusable="false">
        <BrandSymbol />
      </svg>
      AARACH
    </Link>
  );
}
