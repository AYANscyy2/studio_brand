import { Reveal, Stagger } from "@/components/motion";
import type { PaymentTerm } from "@/content/site";
import { cn } from "@/lib/utils";

/** One way of paying, drawn to scale. */
export type PaymentPlan = {
  /** The package it's for; leave out when there's only one plan. */
  name?: string;
  terms: readonly PaymentTerm[];
};

const partsInWords = ["", "one", "two", "three", "four"];

/** "Payment in three parts": each split drawn to scale ("How it works", home and /creators). */
export function PaymentPlans({ plans, className }: { plans: PaymentPlan[]; className?: string }) {
  return (
    <div
      className={cn(
        "mx-auto grid max-w-5xl gap-14",
        plans.length > 1 && "lg:grid-cols-2 lg:gap-10",
        className,
      )}
    >
      {plans.map((plan) => (
        <div key={plan.name ?? "payment"}>
          <Reveal>
            <h3 className="font-body text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase">
              {plan.name ? `${plan.name}: ` : ""}Payment in{" "}
              {partsInWords[plan.terms.length] ?? plan.terms.length} parts
            </h3>
          </Reveal>
          <Stagger as="ul" className="mt-5 flex gap-2">
            {plan.terms.map((term) => (
              <li
                key={term.when}
                style={{ flexGrow: term.percent, flexBasis: 0 }}
                className="flex min-w-0 flex-col gap-3"
              >
                <span aria-hidden="true" className="h-2 rounded-full bg-wine" />
                <span className="font-display text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
                  {term.percent}%
                </span>
                <span className="text-sm text-ink/75 md:text-base">{term.when}</span>
              </li>
            ))}
          </Stagger>
        </div>
      ))}
    </div>
  );
}
