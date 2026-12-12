"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";

export function Carousel({ children, label }: { children: ReactNode; label: string }) {
  const lane = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [edges, setEdges] = useState({ start: true, end: false });

  function detectEdges(element: HTMLDivElement) {
    const start = element.scrollLeft < 4;
    const end = element.scrollLeft + element.clientWidth >= element.scrollWidth - 4;
    setEdges((current) => current.start === start && current.end === end ? current : { start, end });
  }

  useEffect(() => {
    const element = lane.current;
    if (!element) return;
    const observer = new ResizeObserver(() => detectEdges(element));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function scroll(direction: number) {
    const element = lane.current;
    if (!element) return;
    const card = element.firstElementChild?.getBoundingClientRect().width ?? element.clientWidth;
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    element.scrollBy({ left: direction * (card + gap), behavior: reduced ? "instant" : "smooth" });
  }

  return <>
    <div className="lane" ref={lane} role="region" aria-label={label} tabIndex={0} data-lenis-prevent
      onScroll={({ currentTarget }) => detectEdges(currentTarget)}>
      {children}
    </div>
    <div className="carousel-actions">
      <button type="button" className="round-button" disabled={edges.start} aria-label="Ver productos anteriores" onClick={() => scroll(-1)}><ChevronLeft size={20} /></button>
      <button type="button" className="round-button" disabled={edges.end} aria-label="Ver más productos" onClick={() => scroll(1)}><ChevronRight size={20} /></button>
    </div>
  </>;
}

