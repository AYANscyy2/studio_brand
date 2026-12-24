import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { Faq } from "@/components/home/Faq";
import { Reveal, Stagger } from "@/components/motion";
import { CarePlan } from "@/components/pricing/CarePlan";
import { Extras } from "@/components/pricing/Extras";
import { FloatsAside } from "@/components/pricing/FloatsAside";
import { QUOTE_ID } from "@/components/pricing/hooks";
import { Pads } from "@/components/pricing/Pads";
import { Rolls } from "@/components/pricing/Rolls";
import { SampleQuote } from "@/components/pricing/SampleQuote";
import { Section } from "@/components/Section";
import { bundled, creatorPackages, packages, paymentTerms } from "@/content/site";
import { formatINR, formatList } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description: `${packages
    .map((pkg) => `${pkg.name} ${pkg.priceFrom ? "from " : ""}${formatINR(pkg.price)}`)
    .join(", ")}. Fixed scope, paid ${paymentTerms.map((t) => t.percent).join("/")}, with ${formatList(bundled)} included.`,
  path: "/pricing",
});

/** The cheapest creator package, for the line under the cards. */
const creatorFrom = Math.min(...creatorPackages.map((pkg) => pkg.price));

export default function PricingPage() {
  return (
    <>
      {/* The dark part of the page, one block: the navbar stays dark over all
          of it (data-ink-hero) until the ivory below reaches it. overflow-x:
          clip, not hidden, so sticky still works inside. */}
      <div data-ink-hero className="overflow-x-clip bg-ink text-base leading-normal text-ivory lg:text-[17px]">
        <Rolls />
        <Pads />
      </div>
      <FloatsAside />

      {/* The one link to the creators lane: quiet, after the brand packages. */}
      <Section spacing="tight">
        <Container>
          <Reveal>
            <p className="text-ink/75">
              Creator?{" "}
              <Link
                href="/creators"
                className="font-semibold text-wine underline decoration-wine/40 underline-offset-4 transition-colors duration-300 hover:decoration-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Creator packages start at {formatINR(creatorFrom)}.
              </Link>
            </p>
          </Reveal>
        </Container>
      </Section>

      <Extras />

      {/* Each card carries its own h2. Until the quote is built (step 3), "Start a quote with …" lands here. */}
      <Section as="div" id={QUOTE_ID} tabIndex={-1} className="pt-0 md:pt-0">
        <Container>
          <Stagger variant="card" className="grid gap-4 md:gap-5 lg:grid-cols-2">
            <CarePlan />
            <SampleQuote />
          </Stagger>
        </Container>
      </Section>

      <Faq />
    </>
  );
}
