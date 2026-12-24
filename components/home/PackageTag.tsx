import { Check } from "lucide-react";
import { OfferLine } from "@/components/offer/OfferLine";
import { OfferAmount, OfferSwap } from "@/components/offer/OfferSwap";
import { offer, type Package } from "@/content/site";
import { cn } from "@/lib/utils";

/** How many features the tag shows before "+ N more". The full lists are on /pricing. */
const SHOWN = 4;

/** Paper of each tag. Only Signature, the custom one, is plum with foil lettering. */
const looks = {
  launch: { paper: "bg-tag-paper", ink: "text-ink", soft: "text-ink/75", tick: "text-wine", ring: "border-ink", dash: "border-ink/35", thread: "text-wine" },
  store: { paper: "bg-ivory-deep", ink: "text-ink", soft: "text-ink/75", tick: "text-wine", ring: "border-ink", dash: "border-ink/35", thread: "text-wine" },
  signature: { paper: "tag-plum", ink: "text-ivory", soft: "text-ivory/80", tick: "text-foil", ring: "border-foil", dash: "border-ivory/35", thread: "text-foil" },
} as const satisfies Record<Package["id"], Record<string, string>>;

/**
 * One package as a swing tag: the paper (cut corners and a real hole, from a
 * CSS mask, so it can be any size), its eyelet, and a thread that goes over
 * the pole, behind the tag and out through the hole. Type is sized in cqi, so
 * it follows the tag's width. Everything a visitor reads is server HTML.
 */
export function PackageTag({ pkg }: { pkg: Package }) {
  const look = looks[pkg.id];
  const foil = pkg.id === "signature" ? "tag-foil" : undefined;
  // "Everything in Launch, plus" introduces the list rather than being an item.
  const [first, ...rest] = pkg.includes;
  const [lead, items] = first.endsWith(", plus") ? [first, rest] : [null, pkg.includes];
  const more = items.length - SHOWN;

  return (
    <div className="tag">
      <svg aria-hidden="true" viewBox="0 0 60 106" className={cn("tag-thread", look.thread)}>
        <path d="M34 5C40 30 38 66 31 95" />
      </svg>

      <div className="tag-shadow" aria-hidden="true">
        <div className={cn("tag-paper", look.paper)} />
      </div>
      <span aria-hidden="true" className={cn("tag-eyelet", look.ring)} />

      <div className={cn("tag-text", look.ink)}>
        <h3 className={cn("tag-name", foil)}>{pkg.name}</h3>
        <p className={cn("mt-1 text-[17px]", look.soft)}>{pkg.tagline}</p>

        <p className="tag-price">
          {pkg.priceFrom && <span className={cn("mr-2 font-body text-base font-semibold tracking-normal", look.soft)}>from</span>}
          <span className={foil}>
            {/* ₹13,499 instead once the first-visit offer is claimed. */}
            <OfferAmount id={pkg.id} price={pkg.price} />
          </span>
        </p>
        {/* With the offer claimed: "10% off applied · till 16 Jan · no GST added", always one line. */}
        <OfferLine id={pkg.id} className={cn("mt-1 text-[min(0.875rem,4.3cqi)] leading-5 whitespace-nowrap", pkg.id === "signature" ? "text-foil" : "text-wine-dark")} />
        <p className="mt-2 font-semibold">
          <OfferSwap id={pkg.id} full={`${pkg.timeline}, ${offer.priceLine.noGst}`} offer={pkg.timeline} />
        </p>
        <p className={cn("mt-2.5 leading-normal", look.soft)}>{pkg.summary}</p>

        <div aria-hidden="true" className={cn("mt-7 border-t-[1.5px] border-dashed", look.dash)} />
        {lead && <p className={cn("mt-5 font-semibold", look.soft)}>{lead}</p>}
        {/* Side by side the tags are about the same height; a shorter list spreads out to fill its tag. */}
        <ul className={cn("flex flex-1 flex-col justify-between gap-2.5 leading-[1.38]", lead ? "mt-3" : "mt-5")}>
          {items.slice(0, SHOWN).map((item) => (
            <li key={item} className="flex gap-2.5">
              <Check aria-hidden="true" className={cn("mt-[3px] size-[17px] shrink-0", look.tick)} />
              <span className="text-balance">{item}</span>
            </li>
          ))}
          {more > 0 && <li className={cn("pl-[27px]", look.soft)}>+ {more} more</li>}
        </ul>
      </div>

      <svg aria-hidden="true" viewBox="0 0 60 106" className={cn("tag-thread", look.thread)}>
        <path d="M30 91C20 66 21 28 26 5C27 0 33 0 34 5" />
      </svg>
    </div>
  );
}
