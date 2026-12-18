import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { PackageCard } from "@/components/PackageCard";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal, Stagger } from "@/components/motion";
import { brandPackagePricing, bundled, carePlan, packages } from "@/content/site";
import { formatINR, formatList } from "@/lib/format";

/** Summary of the three packages; the full comparison is on /pricing. */
export function Packages() {
  return (
    // data-offer-zone: the first-visit offer opens a moment after this is reached.
    <Section aria-labelledby="packages-title" data-offer-zone tabIndex={-1}>
      <Container>
        <SectionIntro
          id="packages-title"
          eyebrow="Packages"
          title="Choose your store package."
          intro={`${brandPackagePricing} Every package includes ${formatList(bundled)}.`}
        />

        <Stagger as="ul" variant="card" className="mt-12 grid gap-4 md:mt-16 md:gap-5 lg:grid-cols-3">
          {packages.map((pkg) => (
            <li key={pkg.id}>
              <PackageCard pkg={pkg} />
            </li>
          ))}
        </Stagger>

        <Reveal className="mt-10 flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl text-ink/75">
            After launch, you can add the care plan for {formatINR(carePlan.monthly)} a month or{" "}
            {formatINR(carePlan.yearly)} a year: up to {carePlan.updatesPerMonth} updates a month,{" "}
            {carePlan.minutesPerUpdate} minutes each.
          </p>
          <Button href="/pricing" variant="secondary">
            Compare packages
          </Button>
        </Reveal>
      </Container>
    </Section>
  );
}
