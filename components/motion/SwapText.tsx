"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "./gsap";
import { prefersReducedMotion } from "./env";
import { SWAP_PRESET } from "./presets";
import { cn } from "@/lib/utils";

export type SwapTextProps = {
  children: string;
  className?: string;
};

/**
 * Text that fades up whenever it changes (the concept form's live preview).
 * The first render shows as is; nothing moves under reduced motion.
 */
export function SwapText({ children, className }: SwapTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(children);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || shown.current === children) return;
      shown.current = children;
      if (prefersReducedMotion()) return;

      const { from, duration, ease } = SWAP_PRESET;
      gsap.fromTo(el, from, { opacity: 1, y: 0, duration, ease, overwrite: true });
    },
    { dependencies: [children], scope: ref },
  );

  return (
    <span ref={ref} className={cn("inline-block", className)}>
      {children}
    </span>
  );
}
