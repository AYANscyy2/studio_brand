import { bundled, carePlan, packages, quoteValidDays, sampleQuote } from "@/content/site";
import { capitalize, formatINR, formatList } from "@/lib/format";
import { findExtra, paymentSchedule } from "@/lib/pricing";

const pkg = packages.find((p) => p.id === sampleQuote.packageId) ?? packages[0];
const added = sampleQuote.extraIds.flatMap((id) => findExtra(id) ?? []);
const total = pkg.price + added.reduce((sum, extra) => sum + extra.price, 0);
const schedule = paymentSchedule(total);
const care = carePlan[sampleQuote.carePlan];
const carePer = sampleQuote.carePlan === "yearly" ? "a year" : "a month";
const included = capitalize(formatList(bundled));

const row = "flex items-baseline justify-between gap-4 py-3";

/**
 * A worked example, clearly labelled "Sample". Every amount comes from the
 * package and care plan prices, so it follows any price change.
 */
export function SampleQuote() {
  return (
    <div className="flex h-full flex-col rounded-3xl border border-ink/15 p-6 md:p-10">
      <span className="self-start rounded-full bg-ink px-3 py-1 text-xs font-semibold tracking-[0.2em] text-ivory uppercase">
        Sample
      </span>
      <h2 id="quote-title" className="mt-4 text-3xl leading-[1.1] tracking-[-0.03em] md:text-4xl">
        Sample quote
      </h2>
      <p className="mt-4 text-lg text-ink/75">{sampleQuote.example}</p>

      <dl className="mt-8 divide-y divide-ink/10 border-y border-ink/10 text-[15px] md:text-base">
        <div className={row}>
          <dt>{pkg.name} package</dt>
          <dd className="font-semibold whitespace-nowrap">{formatINR(pkg.price)}</dd>
        </div>
        {added.map((extra) => (
          <div key={extra.id} className={row}>
            <dt>{extra.name}</dt>
            <dd className="font-semibold whitespace-nowrap">{formatINR(extra.price)}</dd>
          </div>
        ))}
        <div className={row}>
          <dt>{included}</dt>
          <dd className="font-semibold whitespace-nowrap">Included</dd>
        </div>
        <div className={row}>
          <dt className="font-semibold">Total</dt>
          <dd className="font-display text-2xl font-semibold tracking-[-0.03em] whitespace-nowrap">
            {formatINR(total)}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-ink/70">
        {pkg.timeline} from when all your content arrives. No GST added. Valid for {quoteValidDays} days.
      </p>

      <h3 className="mt-8 text-sm font-semibold tracking-[0.2em] text-ink/70 uppercase">
        Paid in three parts
      </h3>
      <ol className="mt-3 flex flex-col text-[15px] md:text-base">
        {schedule.map((payment) => (
          <li key={payment.when} className={row}>
            <span>
              {payment.percent}% {payment.when}
            </span>
            <span className="font-semibold whitespace-nowrap">{formatINR(payment.amount)}</span>
          </li>
        ))}
      </ol>

      <p className="mt-6 border-t border-ink/10 pt-6 text-ink/75">
        Optional after launch: the care plan, {formatINR(care)} {carePer}.
      </p>
    </div>
  );
}
