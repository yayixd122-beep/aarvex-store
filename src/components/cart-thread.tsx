"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { reducedMotionQuery } from "@/lib/motion";

type Thread = { id: number; path: string; x: number; y: number };

export function useCartThread() {
  const [thread, setThread] = useState<Thread | null>(null);
  const sequence = useRef(0);

  const launch = useCallback((source?: HTMLElement) => {
    if (!source || document.hidden || matchMedia(reducedMotionQuery).matches) return;
    const target = document.querySelector("[data-cart-target] svg");
    if (!target) return;
    const start = source.getBoundingClientRect();
    const end = target.getBoundingClientRect();
    const fromX = start.x + start.width / 2;
    const fromY = start.y + start.height / 2;
    const x = end.x + end.width / 2;
    const y = end.y + end.height / 2;
    const path = `M ${fromX} ${fromY} Q ${fromX + (x - fromX) * .76} ${fromY + (y - fromY) * .09} ${x} ${y}`;
    setThread({ id: ++sequence.current, path, x, y });
  }, []);

  useEffect(() => {
    if (!thread) return;
    const timer = window.setTimeout(() => setThread(null), 630);
    const clear = () => setThread(null);
    window.addEventListener("resize", clear);
    document.addEventListener("visibilitychange", clear);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", clear);
      document.removeEventListener("visibilitychange", clear);
    };
  }, [thread]);

  const effect = thread && <svg key={thread.id} className="cart-thread" aria-hidden="true">
    <path d={thread.path} pathLength={1} />
    <circle cx={thread.x} cy={thread.y} r="13" />
  </svg>;
  return { launch, effect };
}
