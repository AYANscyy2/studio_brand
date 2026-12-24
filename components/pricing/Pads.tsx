import type { CSSProperties, ReactNode } from "react";
import { Container } from "@/components/Container";
import { FLOATS_ASIDE_ATTR } from "@/components/layout/floats";
import { PRICING_PRESET } from "@/components/motion";
import { OfferAmount, OfferSwap } from "@/components/offer/OfferSwap";
import { packages, pricingPage, type Package } from "@/content/site";
import { formatINR } from "@/lib/format";
import { discounted, paymentSchedule } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { PricingReader } from "./PricingReader";

const { pads } = pricingPage;

/** Each package's pad: Launch on tag paper, Store on ivory deep, Signature plum with foil lettering. */
const looks = {
  launch: { sheet: "pad-sheet-launch", under: "pad-under-launch" },
  store: { sheet: "pad-sheet-store", under: "pad-under-store" },
  signature: { sheet: "pad-sheet-signature", under: "pad-under-signature" },
} as const satisfies Record<Package["id"], Record<string, string>>;

const foilOf = (pkg: Package) => (pkg.id === "signature" ? "pricing-foil" : undefined);

/**
 * A big answer and the words under it: "1–2 / weeks, once we have your
 * content". `long`: a caption that runs to three lines on a narrow phone.
 */
function Answer({
  pkg,
  big,
  price,
  long,
  caption,
}: {
  pkg: Package;
  big: ReactNode;
  price?: boolean;
  long?: boolean;
  caption: string;
}) {
  return (
    <>
      <p className={cn("pad-num", price && "pad-price", long && "pad-num-long")}>
        {price && pkg.priceFrom && <span className="pad-from">from </span>}
        <span className={foilOf(pkg)}>{big}</span>
      </p>
      <p className="pad-cap">{caption}</p>
    </>
  );
}

/** The three payments, from paymentTerms (each 10% less once the offer is claimed). */
function Payments({ pkg }: { pkg: Package }) {
  const full = paymentSchedule(pkg.price);
  const withOffer = paymentSchedule(discounted(pkg.price));
  return (
    <dl className="pad-pay">
      {full.map((part, i) => (
        // The label first for screen readers; the amount shows on the left.
        <div key={part.when}>
          <dt>
            <span className="lg:hidden">{pads.pay.narrow[i]}</span>
            <span className="hidden lg:inline">{pads.pay.wide[i]}</span>
          </dt>
          <dd>
            <span className={foilOf(pkg)}>
              <OfferSwap id={pkg.id} full={formatINR(part.amount)} offer={formatINR(withOffer[i].amount)} />
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

type Row = { id: string; question: ReactNode; answer: (pkg: Package) => ReactNode };

/** One question per sheet, in the order they're torn off. Every word and amount from content/site.ts. */
const rows: Row[] = [
  {
    id: "price",
    question: (
      <>
        {pads.title.lines[0]}
        <br />
        {pads.title.lines[1]}{" "}
        {/* The second of the page's three Fraunces words (one per part). */}
        <span className="font-serif font-light tracking-[-0.03em] italic">{pads.title.accent}</span>
      </>
    ),
    answer: (pkg) => <Answer pkg={pkg} price big={<OfferAmount id={pkg.id} price={pkg.price} />} caption={pads.price} />,
  },
  {
    id: "weeks",
    question: pads.weeks.question,
    answer: (pkg) => <Answer pkg={pkg} big={pkg.weeks} caption={pads.weeks.unit} />,
  },
  { id: "pay", question: pads.pay.question, answer: (pkg) => <Payments pkg={pkg} /> },
  {
    id: "fixes",
    question: pads.fixes.question,
    answer: (pkg) => (
      <Answer pkg={pkg} big={pkg.fixDays} caption={pkg.priorityFixes ? pads.fixes.priority : pads.fixes.unit} />
    ),
  },
  {
    id: "owner",
    question: pads.owner.question,
    answer: (pkg) => <Answer pkg={pkg} long big={pads.owner.answer} caption={pads.owner.unit} />,
  },
];

/** One package's sheet. On the payments, a "from" package says the price they're worked out at. */
function Sheet({ pkg, row }: { pkg: Package; row: Row }) {
  return (
    <div className="pad-slot">
      <article data-pad-sheet suppressHydrationWarning className={cn("pad-sheet", looks[pkg.id].sheet)}>
        <h3 className="pad-name">
          {pkg.name}
          {row.id === "pay" && pkg.priceFrom && (
            <span className="pad-at">
              {pads.pay.at} <OfferAmount id={pkg.id} price={pkg.price} />
            </span>
          )}
        </h3>
        <div className="pad-body">{row.answer(pkg)}</div>
      </article>
    </div>
  );
}

/** How many screens of scroll the pads stay for (PRICING_PRESET.pads). */
const screens = 1 + PRICING_PRESET.pads.step * (rows.length - 1) + PRICING_PRESET.pads.tail;

/*
 * suppressHydrationWarning on what moves: on a full load the head script
 * (first-frame.ts) has already drawn it when React hydrates.
 */

/**
 * "Same questions. Three answers.": three tear-off pads, one per package,
 * the same question on each sheet. Held on screen while you scroll (CSS
 * sticky); sheet by sheet the next answers show underneath (engine.ts
 * pads(), PricingReader). One question under another without it: reduced
 * motion, no JavaScript, a low window (globals.css, "/pricing pads").
 * The floating buttons step aside meanwhile (FLOATS_ASIDE).
 */
export function Pads() {
  return (
    <section aria-labelledby="pads-title" {...{ [FLOATS_ASIDE_ATTR]: "" }} className="pads-section">
      <PricingReader part="pads" className="pads" style={{ "--pads-screens": screens } as CSSProperties}>
        <span aria-hidden="true" data-vh className="pricing-vh" />
        <div className="pads-wall">
          <div aria-hidden="true" className="pads-glow" />
          <Container className="relative h-full">
            <div className="relative mx-auto h-full max-w-[640px] lg:max-w-none">
              {/* The pages left under each pad, and its binding. */}
              <div aria-hidden="true" className="pads-three pads-under">
                {packages.map((pkg) => (
                  <div key={pkg.id} className="pad-slot">
                    <div data-pad-under className={cn("pad-under", looks[pkg.id].under)}>
                      <i suppressHydrationWarning />
                      <i suppressHydrationWarning />
                      <i suppressHydrationWarning />
                      <b className="pad-binding" />
                    </div>
                  </div>
                ))}
              </div>
              {rows.map((row, i) => (
                <div key={row.id} data-pad-row className="pads-row" style={{ zIndex: rows.length - i }}>
                  <h2 id={i === 0 ? "pads-title" : undefined} data-pad-q suppressHydrationWarning className="pads-q">
                    {row.question}
                  </h2>
                  <div className="pads-three">
                    {packages.map((pkg) => (
                      <Sheet key={pkg.id} pkg={pkg} row={row} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </div>
      </PricingReader>
    </section>
  );
}
