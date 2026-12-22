"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "./gsap";
import { LOADER_ATTR, whenLoaderGone } from "./loader-events";

/**
 * Recalculate every ScrollTrigger once fonts and images have loaded (they
 * change the page height), and after each route change. Never while the
 * loader's moon is opening (re-measuring the page then makes it stutter):
 * that waits until it's gone.
 */
export function useScrollRefresh(): void {
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    let stopWaiting = () => {};
    const refresh = () => {
      if (cancelled) return;
      if (document.documentElement.getAttribute(LOADER_ATTR) !== "opening") {
        ScrollTrigger.refresh();
        return;
      }
      stopWaiting();
      stopWaiting = whenLoaderGone(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    };
    const cleanup = () => {
      cancelled = true;
      stopWaiting();
    };

    document.fonts?.ready.then(refresh);

    if (document.readyState === "complete") {
      // Next frame: let the new route's triggers register first.
      const id = requestAnimationFrame(refresh);
      return () => {
        cleanup();
        cancelAnimationFrame(id);
      };
    }

    window.addEventListener("load", refresh, { once: true });
    return () => {
      cleanup();
      window.removeEventListener("load", refresh);
    };
  }, [pathname]);
}
