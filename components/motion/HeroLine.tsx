"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "./gsap";
import { prefersReducedMotion } from "./env";
import { homeIntroPending } from "./loader-events";

export function HeroLine({ home = false }: { home?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const root = document.documentElement;
    const eligible = home ? homeIntroPending() : root.dataset.firstVisit === location.pathname;
    if (!eligible || prefersReducedMotion() || performance.now() > 4000) return;

    const el = ref.current;
    const clear = () => { if (!home) delete root.dataset.firstVisit; };
    gsap.timeline({ onComplete: clear })
      .fromTo(el, { scaleX: 0, opacity: 0 }, { opacity: 1, duration: 0 }, home ? 0.1 : 0.05)
      .to(el, { scaleX: 1, duration: home ? 1.75 : 1, ease: "none" })
      .to(el, { opacity: 0, duration: 0.3 });
    return () => queueMicrotask(() => { if (!el?.isConnected) clear(); });
  }, { scope: ref });
  return <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[3px] origin-left bg-wine opacity-0 motion-reduce:hidden" />;
}
