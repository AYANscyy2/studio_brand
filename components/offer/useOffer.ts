"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  offerStatus,
  readOfferRaw,
  readSeenRaw,
  subscribeOffer,
  validOffer,
  type OfferStatus,
  type SavedOffer,
} from "@/lib/offer";

/**
 * The visitor's saved offer while it's valid; null on the server, during
 * hydration (so server HTML and the first client render match), without one,
 * or once it has expired. Updates the moment one is claimed, in every tab.
 */
export function useOffer(): SavedOffer | null {
  const raw = useSyncExternalStore(subscribeOffer, readOfferRaw, () => null);
  return useMemo(() => validOffer(raw), [raw]);
}

/** Whether the popup may open by itself; null until hydrated. */
export function useOfferStatus(): OfferStatus | null {
  // One string, so the snapshot is stable between renders.
  const raw = useSyncExternalStore(
    subscribeOffer,
    () => JSON.stringify([readOfferRaw(), readSeenRaw()]),
    () => null,
  );
  return useMemo(() => {
    if (raw === null) return null;
    const [offerRaw, seenRaw] = JSON.parse(raw) as [string | null, string | null];
    return offerStatus(offerRaw, seenRaw);
  }, [raw]);
}
