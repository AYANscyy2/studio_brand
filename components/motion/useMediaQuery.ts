"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Live media-query match. Returns `serverValue` during SSR and hydration,
 * then the real value. Use it to decide what to *render* (cursor, loader).
 * Inside animations, use the plain checks in ./env instead.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** true when the user asked for less motion. */
export function useReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** true on a precise pointer (mouse / trackpad). false on touch. */
export function usePointerFine(): boolean {
  return useMediaQuery("(pointer: fine)");
}
