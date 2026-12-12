"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function Reveal() {
  const path = usePathname();

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;
    let active = true;

    function configure() {
      dispose?.();
      dispose = undefined;
      if (preference.matches) return;
      const targets = [...document.querySelectorAll("[data-reveal]")].filter((element) =>
        element.getBoundingClientRect().top >= window.innerHeight && element.getBoundingClientRect().top > 0
      );
      let stale = false;
      let cleanup: (() => void) | undefined;

      void Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]).then(([lenis, { gsap }, { ScrollTrigger }]) => {
        if (!active || stale || preference.matches) return;
        const scroller = new lenis.default({ autoRaf: true, anchors: true });
        gsap.registerPlugin(ScrollTrigger);
        scroller.on("scroll", ScrollTrigger.update);
        const context = gsap.context(() => {
          targets.forEach((target) => gsap.from(target, {
            y: 20, autoAlpha: 0, duration: 0.5, ease: "power2.out", clearProps: "transform,opacity,visibility",
            scrollTrigger: { trigger: target, start: "top 99%", once: true },
          }));
        });
        cleanup = () => {
          scroller.destroy();
          context.revert();
        };
      }).catch(() => {});
      dispose = () => {
        stale = true;
        cleanup?.();
      };
    }

    configure();
    preference.addEventListener("change", configure);
    return () => {
      active = false;
      preference.removeEventListener("change", configure);
      dispose?.();
    };
  }, [path]);

  return null;
}

