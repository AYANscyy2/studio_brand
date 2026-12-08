import type { ReactNode } from "react";
import { Check, Minus } from "lucide-react";
import type { PackageBase, PaymentTerm } from "@/content/site";
import { formatINR, formatList } from "@/lib/format";
import { paymentSchedule } from "@/lib/pricing";

/** How many inclusions the summary card lists before "+ N more". */
const SHOWN = 5;

type PackageCardProps = {
  /** A brand or creator package. With `payment`, the card shows what's paid when. */
  pkg: PackageBase & { payment?: readonly PaymentTerm[] };
  /** summary: home page, first few inclusions. full: /pricing, everything. */
  detail?: "summary" | "full";
  /** Under the card's text, pinned to the bottom (e.g. a button). */
  children?: ReactNode;
};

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
          {formatINR(pkg.price)}
        </span>
      </p>
      <p className="mt-2 text-sm font-semibold text-ink/70">{pkg.timeline}</p>
      {pkg.payment && (
        <p className="mt-1 text-sm text-ink/70">
          Paid{" "}
          {formatList(
            paymentSchedule(pkg.price, pkg.payment).map(
              (part) => `${formatINR(part.amount)} ${part.when}`,
            ),
          )}
          .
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

      {full && pkg.notIncluded.length > 0 && (
        <div className="mt-6 border-t border-ink/10 pt-6 text-[15px]">
          <h4 className="text-sm font-semibold tracking-[0.2em] text-ink/70 uppercase">
            Not included
          </h4>
          <ul className="mt-3 flex flex-col gap-2.5 text-ink/70">
            {pkg.notIncluded.map((item) => (
              <li key={item} className="flex gap-3">
                <Minus aria-hidden="true" className="mt-1 size-4 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {children && <div className="mt-auto pt-8">{children}</div>}
    </div>
  );
}
