import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Faq } from "@/components/home/Faq";
import { FinalCta } from "@/components/home/FinalCta";
import { Reveal, Stagger } from "@/components/motion";
import { PackageCard } from "@/components/PackageCard";
import { Offer } from "@/components/offer/Offer";
import { OfferNote } from "@/components/offer/OfferNote";
import { PageHero } from "@/components/PageHero";
import { CarePlan } from "@/components/pricing/CarePlan";
import { Comparison } from "@/components/pricing/Comparison";
import { Extras } from "@/components/pricing/Extras";
import { PricingTerms } from "@/components/pricing/PricingTerms";
import { SampleQuote } from "@/components/pricing/SampleQuote";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { brandPackagePricing, bundled, creatorPackages, nav, packages, paymentTerms } from "@/content/site";
import { formatINR, formatList } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { videos } from "@/content/videos";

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
      <PageHero
        id="pricing-title"
        video={videos.pricing}
        eyebrow="Pricing"
        title={
          <>
            Know the{" "}
            {/* nowrap keeps the word and what follows together once SplitText splits them. */}
            <span className="whitespace-nowrap">
              {/* The page's one Fraunces accent word. wine-light: 6.2:1 on ink. */}
              <span className="font-serif font-light text-wine-light italic">price</span> first.
            </span>
          </>
        }
        intro={`${brandPackagePricing} Every package includes ${formatList(bundled)}.`}
      />

      <Section aria-labelledby="packages-title">
        <Container>
          <SectionIntro
            id="packages-title"
            eyebrow="Packages"
            title="Pick the one that fits."
            intro="Start with the size of your catalogue and how you take orders today."
          />

          {/* With a saved first-visit offer: their code, once, above the cards. */}
          <OfferNote className="mt-10 md:mt-12" />

          <Stagger
            as="ul"
            variant="card"
            className="mt-12 grid gap-4 md:mt-16 md:gap-5 lg:grid-cols-3"
          >
            {packages.map((pkg) => (
              <li key={pkg.id}>
                <PackageCard pkg={pkg} detail="full">
                  <Button href={nav.cta.href} variant="secondary" className="w-full">
                    {nav.cta.label}
                  </Button>
                </PackageCard>
              </li>
            ))}
          </Stagger>

          {/* The one link to the creators lane: quiet, after the brand packages. */}
          <Reveal className="mt-8 md:mt-10">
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

      <Comparison />
      <Extras />
      <PricingTerms />

      {/* Each card carries its own h2. */}
      <Section as="div" className="pt-0 md:pt-0">
        <Container>
          <Stagger variant="card" className="grid gap-4 md:gap-5 lg:grid-cols-2">
            <CarePlan />
            <SampleQuote />
          </Stagger>
        </Container>
      </Section>

      <Faq />
      <FinalCta />
      <Offer trigger={{ on: "exit" }} />
    </>
  );
}
