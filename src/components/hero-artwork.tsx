"use client";

import Image from "next/image";
import { useState } from "react";

export function HeroArtwork({ src }: { src: string }) {
  const [loaded, setLoaded] = useState(false);

  return <>
    <Image className="hero-art" src={src} alt="" width={1600} height={900}
      sizes="(max-width: 601px) 710px, (max-width: 640px) 118vw, (max-width: 850px) 850px, (max-width: 1600px) 100vw, 1600px"
      preload onLoad={() => setLoaded(true)} />
    {loaded && <span className="hero-art hero-sheen" aria-hidden="true" />}
  </>;
}
