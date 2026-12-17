"use client";

import { offer } from "@/content/site";
import { useOffer } from "./useOffer";

/**
 * Inside the /concept, /creators and /contact forms: sends the visitor's
 * valid offer code with the request (the "Offer code" column). Nothing
 * without one, or without JS.
 */
export function OfferCodeField() {
  const saved = useOffer();
  return saved ? <input type="hidden" name="offerCode" value={saved.code} /> : null;
}

/** In the /concept and /creators success panels: "Your 10% code D2A-FIRST-7KQ2 is noted with your request." */
export function OfferNoted({ className }: { className?: string }) {
  const saved = useOffer();
  return saved ? <p className={className}>{offer.noted(saved.code)}</p> : null;
}
