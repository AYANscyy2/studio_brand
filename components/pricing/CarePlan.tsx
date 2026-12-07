import { carePlan } from "@/content/site";
import { formatINR } from "@/lib/format";

/** Paying yearly vs twelve monthly payments, worked out from the prices. */
const yearlySaving = carePlan.monthly * 12 - carePlan.yearly;

export function CarePlan() {
  return (
    <div className="flex h-full flex-col rounded-3xl bg-ink/[0.04] p-6 md:p-10">
      <span className="text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase">
        After launch
      </span>
      <h2 id="care-title" className="mt-4 text-3xl leading-[1.1] tracking-[-0.03em] md:text-4xl">
        Care plan
      </h2>
      <p className="mt-4 text-lg text-ink/75">
        Optional. {carePlan.covers}
      </p>

      {/* mt-auto: the prices sit at the bottom when the card is stretched beside the quote. */}
      <div className="mt-auto pt-8">
        <dl className="grid gap-6 border-t border-ink/10 pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-semibold text-ink/70">Monthly</dt>
            <dd className="mt-1">
              <span className="font-display text-3xl font-semibold tracking-[-0.03em] md:text-4xl">
                {formatINR(carePlan.monthly)}
              </span>{" "}
              <span className="text-ink/70">a month</span>
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink/70">Yearly</dt>
            <dd className="mt-1">
              <span className="font-display text-3xl font-semibold tracking-[-0.03em] md:text-4xl">
                {formatINR(carePlan.yearly)}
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
