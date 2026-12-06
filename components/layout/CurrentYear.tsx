"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * The year, read in the browser. The static build renders `buildYear`, then
 * hydration swaps in the real year, so the footer never goes stale.
 */
export function CurrentYear({ buildYear }: { buildYear: number }) {
  return useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => buildYear,
  );
}
