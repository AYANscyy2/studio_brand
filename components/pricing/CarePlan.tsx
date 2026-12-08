import { carePlan } from "@/content/site";
import { formatINR } from "@/lib/format";

type CarePlanProps = {
  /** The prices and what an update covers: brands by default, `creatorCarePlan` on /creators. */
  plan?: { monthly: number; yearly: number; covers: string };
  /** h2 on /pricing (the card is its own section), h3 inside a section. */
  headingAs?: "h2" | "h3";
};

export function CarePlan({ plan = carePlan, headingAs: Heading = "h2" }: CarePlanProps) {
  /** Paying yearly vs twelve monthly payments, worked out from the prices. */
  const yearlySaving = plan.monthly * 12 - plan.yearly;

  return (
    <div className="flex h-full flex-col rounded-3xl bg-ink/[0.04] p-6 md:p-10">
      <span className="text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase">
        After launch
      </span>
      <Heading id="care-title" className="mt-4 text-3xl leading-[1.1] tracking-[-0.03em] md:text-4xl">
        Care plan
      </Heading>
      <p className="mt-4 max-w-2xl text-lg text-ink/75">
        Optional. {plan.covers}
      </p>

      {/* mt-auto: the prices sit at the bottom when the card is stretched beside the quote. */}
      <div className="mt-auto pt-8">
        <dl className="grid gap-6 border-t border-ink/10 pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-semibold text-ink/70">Monthly</dt>
            <dd className="mt-1">
              <span className="font-display text-3xl font-semibold tracking-[-0.03em] md:text-4xl">
                {formatINR(plan.monthly)}
              </span>{" "}
              <span className="text-ink/70">a month</span>
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink/70">Yearly</dt>
            <dd className="mt-1">
              <span className="font-display text-3xl font-semibold tracking-[-0.03em] md:text-4xl">
                {formatINR(plan.yearly)}
              </span>{" "}
              <span className="text-ink/70">a year</span>
            </dd>
            {yearlySaving > 0 && (
              <dd className="mt-1 text-sm text-ink/70">
                {formatINR(yearlySaving)} less than paying monthly
              </dd>
            )}
          </div>
        </dl>
      </div>
    </div>
  );
}
