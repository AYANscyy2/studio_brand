import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Reveal, Stagger } from "@/components/motion";
import { PackageCard } from "@/components/PackageCard";
import { CarePlan } from "@/components/pricing/CarePlan";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { creatorCarePlan, creatorCredit, creatorPackages, pricingNotes } from "@/content/site";

/** The two creator packages, the d2a credit and the creator care plan. */
export function CreatorPackages() {
  return (
    // id: the hero's "See packages" button. data-offer-zone: the first-visit offer opens a moment after this is reached.
    <Section id="creator-packages" aria-labelledby="creator-packages-title" data-offer-zone tabIndex={-1}>
      <Container>
        <SectionIntro
          id="creator-packages-title"
          eyebrow="Packages"
          title="Two packages. Fixed prices."
          intro="Start with a site brands can open. Add a store when you’re ready to sell."
        />

        <Stagger as="ul" variant="card" className="mt-12 grid gap-4 md:mt-16 md:gap-5 lg:grid-cols-2">
          {creatorPackages.map((pkg) => (
            <li key={pkg.id}>
              <PackageCard pkg={pkg} detail="full">
                <Button href="#creator-concept" variant="secondary" className="w-full">
                  Get a free concept
                </Button>
              </PackageCard>
            </li>
          ))}
        </Stagger>

        <Reveal className="mt-8 md:mt-10">
          <p className="max-w-2xl border-l-2 border-wine pl-4 text-ink/75">
            {creatorCredit} {pricingNotes.prices}
          </p>
        </Reveal>

        <Reveal className="mt-12 md:mt-16">
          <CarePlan plan={creatorCarePlan} headingAs="h3" />
        </Reveal>
      </Container>
    </Section>
  );
}
