import type { ReactNode } from "react";
import { Check } from "lucide-react";
import type { PackageBase, PaymentTerm } from "@/content/site";
import { OfferLine } from "@/components/offer/OfferLine";
import { OfferAmount, OfferSwap } from "@/components/offer/OfferSwap";
import { formatINR, formatList } from "@/lib/format";
import { discounted, paymentSchedule } from "@/lib/pricing";

/** How many inclusions the summary card lists before "+ N more". */
const SHOWN = 5;

type PackageCardProps = {
  /** A brand or creator package. With `payment`, the card shows what's paid when. */
  pkg: PackageBase & { id: string; payment?: readonly PaymentTerm[] };
  /** summary: home page, first few inclusions. full: /pricing, everything. */
  detail?: "summary" | "full";
  /** Under the card's text, pinned to the bottom (e.g. a button). */
  children?: ReactNode;
};

/** "Paid ₹3,600 to start, …": what's paid when, for this total. */
function paidLine(total: number, terms: readonly PaymentTerm[]): string {
  return `Paid ${formatList(paymentSchedule(total, terms).map((part) => `${formatINR(part.amount)} ${part.when}`))}.`;
}

/** One package: name, price, timeline, who it's for and what's in it. Render inside an <li>. */
export function PackageCard({ pkg, detail = "summary", children }: PackageCardProps) {
  const full = detail === "full";
  const shown = full ? pkg.includes : pkg.includes.slice(0, SHOWN);
  const more = pkg.includes.length - shown.length;

  return (
    <div className="flex h-full flex-col rounded-3xl bg-ink/[0.04] p-6 md:p-8">
      <h3 className="text-2xl">{pkg.name}</h3>
      <p className="mt-1 text-ink/70">{pkg.tagline}</p>
      <p className="mt-4 flex items-baseline gap-2">
        {pkg.priceFrom && <span className="text-sm font-semibold text-ink/70">from</span>}
        <span className="font-display text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
          {/* ₹16,199 instead once the first-visit offer is claimed. */}
          <OfferAmount id={pkg.id} price={pkg.price} />
        </span>
      </p>
      {/* With the offer claimed: "10% off applied · till 16 Jan · no GST added". */}
      <OfferLine id={pkg.id} className="mt-1" />
      <p className="mt-2 text-sm font-semibold text-ink/70">{pkg.timeline}</p>
      {pkg.payment && (
        <p className="mt-1 text-sm text-ink/70">
          <OfferSwap
            id={pkg.id}
            full={paidLine(pkg.price, pkg.payment)}
            offer={paidLine(discounted(pkg.price), pkg.payment)}
          />
        </p>
      )}
      <p className="mt-4 text-ink/75">{pkg.summary}</p>

      <ul className="mt-6 flex flex-col gap-2.5 border-t border-ink/10 pt-6 text-[15px]">
        {shown.map((item) =>
          // "Everything in Launch, plus" introduces the list rather than being an item.
          item.endsWith(", plus") ? (
            <li key={item} className="text-ink/70 italic">
              {item}
            </li>
          ) : (
            <li key={item} className="flex gap-3">
              <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-wine" />
              {item}
            </li>
          ),
        )}
        {more > 0 && <li className="pl-7 text-ink/70">+ {more} more</li>}
      </ul>


      {children && <div className="mt-auto pt-8">{children}</div>}
    </div>
  );
}
