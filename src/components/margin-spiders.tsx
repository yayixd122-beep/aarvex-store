"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { reducedMotionQuery } from "@/lib/motion";
import styles from "./margin-spiders.module.css";

const routes = [
  { side: "right", motion: "drop" },
  { side: "left", motion: "walk" },
  { side: "left", motion: "drop" },
  { side: "right", motion: "walk" },
] as const;

type Appearance = {
  side: "left" | "right";
  motion: "walk" | "drop";
};

const visibilityOptions = { rootMargin: "-64px 0px -12% 0px", threshold: 0.15 };

export function MarginSpiders() {
  const [appearance, setAppearance] = useState<Appearance | null>(null);
  const margin = useRef<HTMLDivElement>(null);
  const drawing = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia(reducedMotionQuery);
    const narrowScreen = window.matchMedia("(max-width: 640px)");
    const layer = margin.current;
    const hero = layer?.parentElement;
    let heroVisible = true;
    let timer: number;
    let index = 0;

    function appear() {
      const mobile = narrowScreen.matches;
      const route = routes[index % routes.length];
      setAppearance(mobile ? { side: index % 2 ? "left" : "right", motion: index % 2 ? "walk" : "drop" } : route);
      index += 1;
    }

    function finishAppearance(event: AnimationEvent) {
      if (event.target !== layer?.firstElementChild) return;
      setAppearance(null);
      timer = window.setTimeout(appear, (narrowScreen.matches ? 25000 : 15000) + Math.random() * 7000);
    }

    function schedule() {
      window.clearTimeout(timer);
      setAppearance(null);
      if (heroVisible && !reducedMotion.matches && !document.hidden) {
        timer = window.setTimeout(appear, 550);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (heroVisible !== entry.isIntersecting) {
        heroVisible = entry.isIntersecting;
        schedule();
      }
    }, visibilityOptions);
    if (hero) observer.observe(hero);

    schedule();
    layer?.addEventListener("animationend", finishAppearance);
    reducedMotion.addEventListener("change", schedule);
    narrowScreen.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      layer?.removeEventListener("animationend", finishAppearance);
      reducedMotion.removeEventListener("change", schedule);
      narrowScreen.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, []);

  useEffect(() => {
    const svg = drawing.current;
    if (!appearance || !svg || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

    let frame = 0;
    let reaction: Animation | undefined;

    function reactToPointer(event: PointerEvent) {
      if (!svg || event.pointerType !== "mouse" || frame || reaction?.playState === "running") return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const bounds = svg.getBoundingClientRect();
        const dx = bounds.left + bounds.width / 2 - event.clientX;
        const dy = bounds.top + bounds.height / 2 - event.clientY;
        if (Math.hypot(dx, dy) > 28) return;

        const lean = dx < 0 ? -1 : 1;
        reaction = svg.animate([
          { transform: "none" },
          { transform: `translateX(${lean * 2}px) rotate(${lean * 12}deg)`, offset: 0.25 },
          { transform: "none" },
        ], { duration: 650, easing: "ease-in-out" });
      });
    }

    window.addEventListener("pointermove", reactToPointer, { passive: true });
    return () => {
      window.removeEventListener("pointermove", reactToPointer);
      window.cancelAnimationFrame(frame);
      reaction?.cancel();
    };
  }, [appearance]);

  const side = appearance?.side ?? "right";
  const curious = appearance?.motion === "drop" && side === "right";

  return (
    <div ref={margin} data-margin-spider={appearance?.motion ?? "resting"}
      className={`${styles.margin} ${styles[side]}${appearance ? "" : ` ${styles.resting}`}`}>
      <div key={appearance?.motion ?? "resting"} data-spider-curious={curious ? "" : undefined}
        className={`${styles.spider}${appearance ? ` ${styles[appearance.motion]}` : ""}${curious ? ` ${styles.curious}` : ""}`}>
        {appearance?.motion === "drop" && <span className={styles.thread} />}
        {appearance ? <SpiderTrigger side={side} motion={appearance.motion} drawing={drawing} /> : <SpiderDrawing />}
      </div>
    </div>
  );
}

export function ChapterSpider({ side, motion, desktopOnly = false }: Appearance & { desktopOnly?: boolean }) {
  const margin = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!margin.current) return;
    let visible = false;
    const update = () => setInView(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, visibilityOptions);
    observer.observe(margin.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <div ref={margin} data-chapter-spider={motion} data-spider-in-view={inView ? "" : undefined}
      className={`${styles.margin} ${styles.chapter} ${styles[side]}${desktopOnly ? ` ${styles.desktopOnly}` : ""}`}>
      <div className={`${styles.spider} ${styles[motion]}`}>
        {motion === "drop" && <span className={styles.thread} />}
        {inView && <SpiderTrigger side={side} motion={motion} />}
      </div>
    </div>
  );
}

function SpiderTrigger({ side, motion, drawing }: Appearance & { drawing?: Ref<SVGSVGElement> }) {
  const [escaped, setEscaped] = useState(false);
  return <button type="button" className={styles.trigger} aria-label="Ahuyentar arañita"
    data-escaped={escaped} disabled={escaped} onClick={() => setEscaped(true)}
    style={{ "--escape-x": side === "left" ? "-28px" : "28px", "--escape-y": motion === "drop" ? "-78px" : "-36px" } as React.CSSProperties}>
    <SpiderDrawing drawing={drawing} />
  </button>;
}

export function SpiderDrawing({ drawing }: { drawing?: Ref<SVGSVGElement> }) {
  return (
    <svg ref={drawing} viewBox="0 0 24 24" focusable="false" aria-hidden="true" className={styles.drawing}>
      <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path className={`${styles.legs} ${styles.frontLeft}`} d="M10 9 6 6 4 3" />
        <path className={`${styles.legs} ${styles.alternate} ${styles.frontRight}`} d="M14 9 18 6 20 3" />
        <path className={styles.legs} d="M9 13 4 13 2 15 M14 11 19 9 22 9 M14 15 18 18 20 22" />
        <path className={`${styles.legs} ${styles.alternate}`} d="M15 13 20 13 22 15 M10 11 5 9 2 9 M10 15 6 18 4 22" />
      </g>
      <circle cx="12" cy="8.5" r="2.1" fill="currentColor" />
      <ellipse cx="12" cy="13.7" rx="3.35" ry="4.4" fill="currentColor" />
    </svg>
  );
}
