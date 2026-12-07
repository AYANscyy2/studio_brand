"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "./gsap";
import { LOADER_ATTR, LOADER_SEEN_KEY, markLoaderDone } from "./loader-events";
import { Logo } from "@/components/Logo";

/** Progress count-up. Was 3.0s; CLAUDE.md asks for a short loader. */
const PROGRESS_DURATION = 1.4;
/** If JS arrives later than this, skip the loader: the visitor has waited enough. */
const LATE_START_MS = 4000;

/**
 * First-visit loader. Hidden by default in CSS (.d2a-loader); shown only when
 * the inline head script set html[data-loader] (first visit this session,
 * motion allowed). It removes that attribute when done, which hides it again.
 */
export function Loader() {
  const containerRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<SVGGElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const root = document.documentElement;
      if (!root.hasAttribute(LOADER_ATTR)) {
        markLoaderDone();
        return;
      }

      try {
        sessionStorage.setItem(LOADER_SEEN_KEY, "1");
      } catch {
        // Private mode etc.: the loader may show again next visit. Harmless.
      }

      const finish = () => {
        root.classList.remove("overflow-hidden");
        root.removeAttribute(LOADER_ATTR);
        markLoaderDone();
      };

      if (performance.now() > LATE_START_MS) {
        finish();
        return;
      }

      root.classList.add("overflow-hidden");

      // Rotate HUD
      gsap.to(hudRef.current, {
        rotation: 360,
        duration: 8,
        repeat: -1,
        ease: "none",
        transformOrigin: "center center",
      });

      // Intro fade in
      gsap.from([logoRef.current, hudRef.current], {
        opacity: 0,
        y: 20,
        duration: 1,
        stagger: 0.2,
        ease: "power2.out",
      });

      // Count up, then slide away
      const progress = { value: 0 };
      gsap.to(progress, {
        value: 100,
        duration: PROGRESS_DURATION,
        ease: "power2.inOut",
        onUpdate: () => {
          if (countRef.current) countRef.current.textContent = `${Math.round(progress.value)}%`;
        },
        onComplete: () => {
          gsap.to(containerRef.current, {
            yPercent: -100,
            duration: 0.8,
            ease: "power3.inOut",
            delay: 0.2,
            onComplete: finish,
          });
        },
      });

      return () => root.classList.remove("overflow-hidden");
    },
    { scope: containerRef },
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="d2a-loader fixed inset-0 z-9999 bg-ink text-ivory flex-col items-center justify-center"
    >
      <div className="flex flex-col items-center justify-center gap-12 -mt-[5%]">
        <div ref={logoRef}>
          <Logo tone="ivory" variant="horizontal" preload className="text-5xl md:text-6xl" />
        </div>

        <div className="relative w-48 h-48 flex items-center justify-center">
          <svg className="w-full h-full" viewBox="0 0 200 200">
            {/* Base faint circle */}
            <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(247,243,236,0.08)" strokeWidth="1" />

            {/* Rotating group */}
            <g ref={hudRef} className="origin-center" stroke="var(--color-wine-light)" fill="var(--color-wine-light)">
              <circle cx="110" cy="10" r="2.5" stroke="none" />
              <circle cx="110" cy="10" r="6" fill="none" strokeWidth="1" strokeOpacity="0.5" />
              <circle cx="10" cy="100" r="2" stroke="none" opacity="0.6" />
              <circle cx="20" cy="100" r="3" stroke="none" />
              <circle cx="90" cy="190" r="2.5" stroke="none" />
              <circle cx="95" cy="195" r="1.5" stroke="none" opacity="0.5" />
              <line x1="170" y1="100" x2="190" y2="100" strokeWidth="2" strokeLinecap="round" />
              <circle cx="165" cy="100" r="1.5" stroke="none" opacity="0.5" />
              <path d="M 100 130 A 30 30 0 0 0 130 100" fill="none" strokeWidth="2" strokeLinecap="round" />
            </g>

            {/* Center dot */}
            <circle cx="100" cy="100" r="1" fill="var(--color-ivory)" opacity="0.5" />
          </svg>
        </div>

        <div className="px-5 py-2.5 rounded-full border border-ivory/15 text-[10px] md:text-xs font-mono tracking-widest">
          <span ref={countRef} className="inline-block w-8 text-right font-bold text-ivory">
            0%
          </span>
        </div>
      </div>
    </div>
  );
}
