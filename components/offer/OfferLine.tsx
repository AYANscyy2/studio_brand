"use client";

import { offer } from "@/content/site";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { hasOffer } from "./OfferSwap";
import { useOffer } from "./useOffer";

type OfferLineProps = {
  id: string;
  /** The comparison table's header: "10% off", one short line. */
  compact?: boolean;
  className?: string;
};

/**
 * Under a package price once the offer is claimed: "10% off applied · till
 * 16 Jan · no GST added". Its slot is in the server HTML and takes no space
 * unless <html data-offer> is set before first paint (globals.css), so
 * filling it in never moves the page.
 */
export function OfferLine({ id, compact = false, className }: OfferLineProps) {
  const saved = useOffer();
  if (!hasOffer(id)) return null;
  const { priceLine } = offer;

  return (
    <p
      data-offer-slot
      className={cn(
        "font-semibold text-wine",
        // One line each: the reserved height (min-h) must fit the text exactly.
        compact ? "min-h-4 text-xs leading-4 whitespace-nowrap md:min-h-5 md:text-sm md:leading-5" : "min-h-5 text-sm leading-5",
        className,
      )}
    >
      {saved &&
        (compact ? (
          priceLine.compact
        ) : (
          <>
            {priceLine.applied}
            <span aria-hidden="true"> · </span>
            <span className="sr-only">, </span>
            {priceLine.till} {formatShortDate(saved.expiresAt)}
            <span aria-hidden="true"> · </span>
            <span className="sr-only">, </span>
            {priceLine.noGst}
          </>
        ))}
    </p>
  );
}
