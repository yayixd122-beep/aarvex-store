"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export function Reveal() {
  const path = usePathname();

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;

    function configure() {
      dispose?.();
      dispose = undefined;
      if (preference.matches) return;
      let stale = false;
      let cleanup: (() => void) | undefined;

      void Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]).then(([lenis, { gsap }, { ScrollTrigger }]) => {
        if (stale) return;
        const scroller = new lenis.default({ autoRaf: true, anchors: true });
        gsap.registerPlugin(ScrollTrigger);
        scroller.on("scroll", ScrollTrigger.update);
        cleanup = () => scroller.destroy();
      }).catch(() => {});
      dispose = () => {
        stale = true;
        cleanup?.();
      };
    }

    configure();
    preference.addEventListener("change", configure);
    return () => {
      preference.removeEventListener("change", configure);
      dispose?.();
    };
  }, [path]);

  return null;
}

export function RevealSection({ className, children }: { className: string; children: ReactNode }) {
  const section = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = section.current;
    if (!target) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;

    function configure() {
      dispose?.();
      dispose = undefined;
      if (!target || preference.matches || target.getBoundingClientRect().top < window.innerHeight) return;
      let stale = false;
      let revert: (() => void) | undefined;

      // Animate only the element this component has already hydrated.
      void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
        if (stale || target.getBoundingClientRect().top < window.innerHeight) return;
        gsap.registerPlugin(ScrollTrigger);
        const context = gsap.context(() => {
          gsap.from(target, {
            y: 20, autoAlpha: 0, duration: 0.5, ease: "power2.out", clearProps: "transform,opacity,visibility",
            scrollTrigger: { trigger: target, start: "top 99%", once: true },
          });
        }, target);
        revert = () => context.revert();
      }).catch(() => {});
      dispose = () => {
        stale = true;
        revert?.();
      };
    }

    configure();
    preference.addEventListener("change", configure);
    return () => {
      preference.removeEventListener("change", configure);
      dispose?.();
    };
  }, []);

  return <div ref={section} className={className} data-reveal>{children}</div>;
}

