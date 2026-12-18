"use client";

import { offer } from "@/content/site";
import { formatIsoDay } from "@/lib/format";
import { useOffer } from "./useOffer";

/**
 * Inside the /concept, /creators and /contact forms: while the visitor's
 * first-visit offer is valid, sends the day they claimed it with the request
 * (the "Offer claimed" column), so Ayan knows to take the 10% off. Nothing
 * without one, or without JS.
 */
export function OfferField() {
  const saved = useOffer();
  return saved ? <input type="hidden" name="offerClaimed" value={formatIsoDay(saved.claimedAt)} /> : null;
}

/** In the /concept and /creators success panels: "Your 10% off is noted with your request." */
export function OfferNoted({ className }: { className?: string }) {
  const saved = useOffer();
  return saved ? <p className={className}>{offer.noted}</p> : null;
}
