"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "./gsap";

/**
 * Recalculate every ScrollTrigger once fonts and images have loaded (they
 * change the page height), and after each route change.
 */
export function useScrollRefresh(): void {
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      if (!cancelled) ScrollTrigger.refresh();
    };

    document.fonts?.ready.then(refresh);

    if (document.readyState === "complete") {
      // Next frame: let the new route's triggers register first.
      const id = requestAnimationFrame(refresh);
      return () => {
        cancelled = true;
        cancelAnimationFrame(id);
      };
    }

    window.addEventListener("load", refresh, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", refresh);
    };
  }, [pathname]);
}
