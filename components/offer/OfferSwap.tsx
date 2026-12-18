import type { ReactNode } from "react";
import { offer } from "@/content/site";
import { formatINR } from "@/lib/format";
import { discounted } from "@/lib/pricing";

/** Whether the first-visit offer takes 10% off this package. */
export function hasOffer(id: string): boolean {
  return (offer.appliesTo as readonly string[]).includes(id);
}

/**
 * Something about a package price that changes with the first-visit offer:
 * `full` normally, `offer` once the visitor has claimed it. Both are in the
 * server HTML; globals.css shows one, keyed on <html data-offer>, which the
 * head script sets before first paint. So a returning visitor never sees the
 * full price flash, nothing moves, and without JS the full price shows.
 * Packages the offer doesn't cover get `full` only.
 */
export function OfferSwap({ id, full, offer: withOffer }: { id: string; full: ReactNode; offer: ReactNode }) {
  if (!hasOffer(id)) return <>{full}</>;
  return (
    <>
      <span data-price-full>{full}</span>
      <span data-price-offer>{withOffer}</span>
    </>
  );
}

/** A package price: "₹17,999", or "₹16,199" once the offer is claimed. */
export function OfferAmount({ id, price }: { id: string; price: number }) {
  return <OfferSwap id={id} full={formatINR(price)} offer={formatINR(discounted(price))} />;
}
