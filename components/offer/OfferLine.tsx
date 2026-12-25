"use client";

import { offer } from "@/content/site";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { hasOffer } from "./OfferSwap";
import { useOffer } from "./useOffer";

type OfferLineProps = {
  id: string;
  className?: string;
};

/**
 * Under a package price once the offer is claimed: "10% off applied · till
 * 16 Jan · no GST added". Its slot is in the server HTML and takes no space
 * unless <html data-offer> is set before first paint (globals.css), so
 * filling it in never moves the page.
 */
export function OfferLine({ id, className }: OfferLineProps) {
  const saved = useOffer();
  if (!hasOffer(id)) return null;
  const { priceLine } = offer;

  return (
    <p
      data-offer-slot
      className={cn(
        "font-semibold text-wine",
        // One line: the reserved height (min-h) must fit the text exactly.
        "min-h-5 text-sm leading-5",
        className,
      )}
    >
      {saved && (
        <>
          {priceLine.applied}
          <span aria-hidden="true"> · </span>
          <span className="sr-only">, </span>
          {priceLine.till} {formatShortDate(saved.expiresAt)}
          <span aria-hidden="true"> · </span>
          <span className="sr-only">, </span>
          {priceLine.noGst}
        </>
      )}
    </p>
  );
}
