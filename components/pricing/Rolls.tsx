import { buttonClasses } from "@/components/Button";
import { Container } from "@/components/Container";
import { HERO_PRESET, RevealSequence, RevealText } from "@/components/motion";
import { OfferLine } from "@/components/offer/OfferLine";
import { OfferAmount } from "@/components/offer/OfferSwap";
import { packages, pricingPage, type Package, type RollRow } from "@/content/site";
import { cn } from "@/lib/utils";
import { QUOTE_ID, START_QUOTE_ATTR } from "./hooks";
import { PricingReader } from "./PricingReader";

const { hero, rolls } = pricingPage;

/** Each package's cloth. Signature is plum with foil lettering. */
const looks = {
  launch: { cloth: "cloth-launch", tube: "roll-launch", text: "text-ink", line: "border-ink/13", same: "text-ink/62", soft: "text-ink/75", offer: "text-wine-dark", tone: "ink" },
  store: { cloth: "cloth-store", tube: "roll-store", text: "text-ink", line: "border-ink/13", same: "text-ink/62", soft: "text-ink/75", offer: "text-wine-dark", tone: "ink" },
  signature: { cloth: "cloth-signature", tube: "roll-signature", text: "text-ivory", line: "border-ivory/16", same: "text-ivory/70", soft: "text-ivory/80", offer: "text-wine-light", tone: "ivory" },
} as const satisfies Record<Package["id"], Record<string, string>>;

const order = (id: Package["id"]) => packages.findIndex((pkg) => pkg.id === id);

/** The rows on a package's roll, and whether a smaller package has each one too (greyed). */
function rowsOf(pkg: Package) {
  return rolls.rows
    .filter((row) => row.in.includes(pkg.id))
    .map((row) => ({ row, same: row.in.some((id) => order(id) < order(pkg.id)) }));
}

/** The rows the phone's roll lists under a package: those no smaller package has. */
function newRowsOf(pkg: Package): RollRow[] {
  return rowsOf(pkg)
    .filter(({ same }) => !same)
    .map(({ row }) => row);
}

const foilOf = (pkg: Package) => (pkg.id === "signature" ? "pricing-foil" : undefined);

/** "₹14,999", "from ₹54,999" (₹13,499… once the first-visit offer is claimed). */
function Price({ pkg, className, fromClassName }: { pkg: Package; className: string; fromClassName: string }) {
  return (
    // leading-none after the size: tailwind-merge drops a line height that comes before a font size.
    <p className={cn("font-display font-semibold tracking-[-0.055em] whitespace-nowrap", className, "leading-none")}>
      {pkg.priceFrom && (
        <span className={cn("font-body font-semibold tracking-normal", looks[pkg.id].soft, fromClassName)}>from </span>
      )}
      <span className={foilOf(pkg)}>
        <OfferAmount id={pkg.id} price={pkg.price} />
      </span>
    </p>
  );
}

/** "25 products, with size and colour variants" / "Unlimited products". */
function Products({ pkg, long, row, count }: { pkg: Package; long: boolean; row: string; count: string }) {
  const unlimited = pkg.products === null;
  return (
    <li className={row}>
      <b className={cn("font-display font-semibold tracking-[-0.05em]", count, "leading-none", unlimited && "pricing-foil")}>
        {unlimited ? rolls.products.unlimited : pkg.products}
      </b>
      <span>{long && !unlimited ? rolls.products.label : rolls.products.short}</span>
    </li>
  );
}

/** "Start a quote with Store": a link to the quote, so it still goes there without JavaScript. */
function StartQuote({ pkg, tone, className }: { pkg: Package; tone: "ink" | "ivory"; className: string }) {
  return (
    <a
      href={`#${QUOTE_ID}`}
      {...{ [START_QUOTE_ATTR]: pkg.id }}
      className={buttonClasses({ variant: "secondary", tone, className: cn("h-[52px] px-[26px] text-base", className) })}
    >
      {rolls.startQuote} {pkg.name}
    </a>
  );
}

/** One of the three rolls (1024px and up). */
function WideRoll({ pkg, last }: { pkg: Package; last: boolean }) {
  const look = looks[pkg.id];
  const end = rolls.ends[pkg.id];
  const row = cn("flex min-h-[72px] items-center gap-[14px] border-t text-[17px] leading-[1.35] font-medium text-balance", look.line);
  return (
    <div className="@container relative">
      <div data-roll className="relative">
        <div data-roll-cut suppressHydrationWarning className="roll-cut">
          <div data-roll-cloth suppressHydrationWarning className={cn("roll-cloth", look.text)}>
            <div aria-hidden="true" className={cn("cloth", look.cloth)} />
            <div className={cn("relative px-[min(30px,7.8cqw)]", last ? "pb-[60px]" : "pb-[34px]")}>
              <div className="pt-7 pb-[26px]">
                <div className="flex items-baseline justify-between gap-x-3 gap-y-1 @max-[360px]:flex-col">
                  <h2 className={cn("text-[34px] leading-none tracking-[-0.045em]", foilOf(pkg))}>{pkg.name}</h2>
                  <span className="text-sm font-semibold whitespace-nowrap">{pkg.tagline}</span>
                </div>
                <Price pkg={pkg} className="mt-5 text-[min(88px,19.9cqw)]" fromClassName="text-[17px]" />
                <OfferLine id={pkg.id} className={cn("mt-2", look.offer)} />
              </div>
              <ul>
                <Products pkg={pkg} long row={row} count={pkg.products === null ? "text-[min(30px,9.6cqw)]" : "text-[38px]"} />
                {rowsOf(pkg).map(({ row: item, same }) => (
                  <li key={item.text} className={cn(row, same && ["font-normal", look.same])}>
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div aria-hidden="true" data-roll-tube suppressHydrationWarning className={cn("roll-tube", look.tube, !last && "roll-tube-ends")} />
      </div>
      {/* data-offer-zone: the offer pop-up may open from here, never on the first screen. */}
      <div data-offer-zone className="roll-end">
        <h3 className="text-[31px] leading-[1.12] tracking-[-0.04em]">
          {end.question}
          <br />
          {end.wide}
        </h3>
        {/* Under the roll, on the page's ink. */}
        <StartQuote pkg={pkg} tone="ivory" className="mt-6 border-ivory" />
      </div>
    </div>
  );
}

/** One package's part of the phone's long roll. */
function NarrowPart({ pkg, first, last }: { pkg: Package; first: boolean; last: boolean }) {
  const look = looks[pkg.id];
  const end = rolls.ends[pkg.id];
  const row = cn("flex min-h-[58px] items-center gap-3 border-t text-base leading-[1.35] font-medium", look.line);
  return (
    <div
      data-roll-part
      // The pop-up and the phone's pill: from Store on, never on the first screen.
      {...(first ? {} : { "data-offer-zone": "" })}
      className={cn("roll-part relative", look.text)}
    >
      <div aria-hidden="true" className={cn("cloth", look.cloth)} />
      <div className="relative px-[22px]">
        <div className={cn(first ? "pt-[26px]" : "pt-[38px]", "pb-5")}>
          <div className="flex items-baseline justify-between gap-x-3 gap-y-1.5 max-[387px]:flex-col">
            <h2 className={cn("text-[28px] leading-none tracking-[-0.045em]", foilOf(pkg))}>{pkg.name}</h2>
            <span className="text-sm font-semibold whitespace-nowrap">{pkg.tagline}</span>
          </div>
          <Price pkg={pkg} className="mt-4 text-[min(68px,17.4vw)]" fromClassName="text-[15px]" />
          <OfferLine id={pkg.id} className={cn("mt-2", look.offer)} />
          {!first && <p className={cn("mt-3 font-semibold", look.soft)}>{rolls.plus}</p>}
        </div>
        <ul>
          <Products pkg={pkg} long={first} row={row} count={pkg.products === null ? "text-[30px]" : "text-[34px]"} />
          {newRowsOf(pkg).map((item) => (
            <li key={item.text} className={row}>
              {item.text}
            </li>
          ))}
        </ul>
        <div className={cn("border-t pt-6", look.line, last ? "pb-[70px]" : "pb-11")}>
          {/* -mr-1: the site's (variable) Epilogue sets "Is the website the brand?" 2px
              wider than the design's file; 4px of the cloth's padding keeps it on one line at 390px. */}
          <h3 className="-mr-1 text-[25px] leading-[1.16] tracking-[-0.04em]">
            {end.question}
            <br />
            {end.narrow}
          </h3>
          <StartQuote pkg={pkg} tone={look.tone} className="mt-[18px] w-full border-current" />
        </div>
      </div>
    </div>
  );
}

/*
 * suppressHydrationWarning on the boxes that move: on a full load the head
 * script (first-frame.ts) has already set their transforms when React
 * hydrates, and they should stay as they are.
 */

/**
 * "How far each price goes.": the hero of /pricing. Three strips of cloth
 * unroll as you scroll, the longer the roll, the more is in it (1024px and
 * up); below that, one long roll with three places to cut it, under the
 * three prices. Both layouts are in the HTML; CSS shows one. Every word and
 * amount is from content/site.ts (pricingPage.rolls, packages).
 *
 * The heading comes in with HERO_PRESET and waits for the loader, like the
 * other heroes (and the flight through a price tag). The cloth is cut to
 * length by PricingReader (components/pricing/engine.ts); laid out fully open
 * without it (globals.css, "/pricing").
 */
export function Rolls() {
  return (
    <RevealSequence
      as="section"
      trigger="loader"
      delay={HERO_PRESET.delay}
      aria-labelledby="pricing-title"
      className="pricing-hero relative"
    >
      <div aria-hidden="true" className="pricing-glow" />
      <Container className="relative">
        <div className="mx-auto max-w-[640px] lg:max-w-none">
          <div className="lg:flex lg:items-end lg:justify-between lg:gap-[clamp(28px,3.3vw,48px)]">
            <RevealText
              as="h1"
              id="pricing-title"
              split="words"
              {...HERO_PRESET.heading}
              className="text-[clamp(48px,14.6vw,96px)] leading-none tracking-[-0.055em] lg:text-[min(8.9vw,138px,15.5svh)] lg:tracking-[-0.045em] lg:whitespace-nowrap"
            >
              {hero.title.lines[0]}
              <br />
              {hero.title.lines[1]}{" "}
              {/* The first of the page's three Fraunces words (one per part). */}
              <span className="font-serif font-light tracking-[-0.03em] italic">{hero.title.accent}</span>
            </RevealText>
            <RevealText
              as="p"
              split="lines"
              {...HERO_PRESET.intro}
              className="mt-4 text-[17px] leading-normal text-ivory/85 lg:hidden"
            >
              {hero.lead.narrow}
            </RevealText>
            <RevealText
              as="p"
              split="lines"
              {...HERO_PRESET.intro}
              className="hidden w-[clamp(224px,21vw,300px)] flex-none pb-[14px] text-lg text-balance text-ivory/85 lg:block"
            >
              {hero.lead.wide}
            </RevealText>
          </div>

          {/* data-offer-prices: where the offer's "See the prices" lands. */}
          <PricingReader part="rolls" data-offer-prices tabIndex={-1} className="relative">
            <span aria-hidden="true" data-vh className="pricing-vh" />

            <div data-rolls="wide" className="mt-[52px] hidden grid-cols-3 gap-[clamp(22px,2.4vw,34px)] lg:grid">
              {packages.map((pkg, i) => (
                <WideRoll key={pkg.id} pkg={pkg} last={i === packages.length - 1} />
              ))}
            </div>

            <div data-rolls="narrow" className="lg:hidden">
              <ul className="mt-6 text-[17px] font-semibold">
                {packages.map((pkg) => (
                  <li key={pkg.id} className="flex items-baseline justify-between gap-4 border-t border-ivory/18 py-[7px]">
                    <span className={pkg.id === "signature" ? "text-foil" : undefined}>{pkg.name}</span>
                    <span>
                      {pkg.priceFrom && "from "}
                      <OfferAmount id={pkg.id} price={pkg.price} />
                    </span>
                  </li>
                ))}
              </ul>
              <div data-roll className="relative mt-[22px]">
                <div data-roll-cut suppressHydrationWarning className="roll-cut">
                  <div data-roll-cloth suppressHydrationWarning className="roll-cloth">
                    {packages.map((pkg, i) => (
                      <NarrowPart key={pkg.id} pkg={pkg} first={i === 0} last={i === packages.length - 1} />
                    ))}
                  </div>
                </div>
                <div aria-hidden="true" data-roll-tube suppressHydrationWarning className="roll-tube roll-tube-narrow">
                  {packages.map((pkg) => (
                    <i key={pkg.id} data-roll-colour suppressHydrationWarning className={cn("roll-colour", looks[pkg.id].tube)} />
                  ))}
                </div>
              </div>
            </div>
          </PricingReader>
        </div>
      </Container>
    </RevealSequence>
  );
}
