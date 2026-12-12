"use client";

import Image from "next/image";
import { useState } from "react";

export function HeroArtwork({ src }: { src: string }) {
  const [loaded, setLoaded] = useState(false);

  return <>
    <Image className="hero-art" src={src} alt="" width={1600} height={900} sizes="100vw" preload onLoad={() => setLoaded(true)} />
    {loaded && <span className="hero-art hero-sheen" aria-hidden="true" />}
  </>;
}
