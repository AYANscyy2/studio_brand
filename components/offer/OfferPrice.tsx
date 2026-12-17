"use client";

import { offer } from "@/content/site";
import { formatINR, formatShortDate } from "@/lib/format";
import { discounted } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { useOffer } from "./useOffer";

type OfferPriceProps = {
  /** The package's id: only packages in offer.appliesTo get the line. */
  id: string;
  price: number;
  /** "from ₹49,499 with your code" */
  from?: boolean;
  /** The comparison table's header: two short lines, no date. */
  compact?: boolean;
  className?: string;
};

/**
 * The line under a package price once the visitor has a valid offer code:
 * "₹16,199 with your code · till 16 Jan". The normal price above it stays
 * exactly as it is (nothing is crossed out). The empty slot is in the server
 * HTML and takes no space unless <html data-offer> is set before first paint
 * (globals.css), so filling it in never moves the page.
 */
export function OfferPrice({ id, price, from = false, compact = false, className }: OfferPriceProps) {
  const saved = useOffer();
  if (!(offer.appliesTo as readonly string[]).includes(id)) return null;

  const amount = (
    <>
      {from && "from "}
      <span className="font-semibold">{formatINR(discounted(price))}</span>
    </>
  );

  return (
    <p
      data-offer-slot
      className={cn(
        "text-wine",
        // One line each: the reserved height (min-h) must fit the text exactly.
        compact ? "min-h-8 text-xs leading-4 md:min-h-10 md:text-sm md:leading-5" : "min-h-5 text-sm leading-5",
        className,
      )}
    >
      {saved &&
        (compact ? (
          <>
            <span className="block whitespace-nowrap">{amount}</span>
            <span className="block whitespace-nowrap">{offer.priceLine.compact}</span>
          </>
        ) : (
          <>
            {amount} {offer.priceLine.withCode}
            <span aria-hidden="true"> · </span>
            <span className="sr-only">, </span>
            {offer.priceLine.till} {formatShortDate(saved.expiresAt)}
          </>
        ))}
    </p>
  );
}
