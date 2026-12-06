import { Check } from "lucide-react";
import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal, Stagger } from "@/components/motion";
import { bundled, carePlan, packages } from "@/content/site";
import { formatINR, formatList } from "@/lib/format";

/** How many inclusions a card lists before "+ N more". */
const SHOWN = 5;

/** Summary of the three packages; the full comparison is on /pricing. */
export function Packages() {
  return (
    <Section aria-labelledby="packages-title">
      <Container>
        <SectionIntro
          id="packages-title"
          eyebrow="Packages"
          title="Fixed price. Fixed scope."
          intro={`Choose the package that fits your catalogue. Every package includes ${formatList(bundled)}.`}
        />

        <Stagger as="ul" variant="card" className="mt-12 grid gap-4 md:mt-16 md:gap-5 lg:grid-cols-3">
          {packages.map((pkg) => {
            const more = pkg.includes.length - SHOWN;
            return (
              <li key={pkg.id} className="flex flex-col rounded-3xl bg-ink/[0.04] p-6 md:p-8">
                <h3 className="text-2xl">{pkg.name}</h3>
                <p className="mt-4 flex items-baseline gap-2">
                  {pkg.priceFrom && <span className="text-sm font-semibold text-ink/70">from</span>}
                  <span className="font-display text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
                    {formatINR(pkg.price)}
                  </span>
                </p>
                <p className="mt-2 text-sm font-semibold text-ink/70">Usually {pkg.timeline}</p>
                <p className="mt-4 text-ink/75">{pkg.summary}</p>

                <ul className="mt-6 flex flex-col gap-2.5 border-t border-ink/10 pt-6 text-[15px]">
                  {pkg.includes.slice(0, SHOWN).map((item) => (
                    <li key={item} className="flex gap-3">
                      <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-wine" />
                      {item}
                    </li>
                  ))}
                  {more > 0 && <li className="pl-7 text-ink/70">+ {more} more</li>}
                </ul>
              </li>
            );
          })}
        </Stagger>

        <Reveal className="mt-10 flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl text-ink/75">
            After launch, you can add the care plan for {formatINR(carePlan.monthly)} a month or{" "}
            {formatINR(carePlan.yearly)} a year: up to {carePlan.updatesPerMonth} updates a month.
          </p>
          <Button href="/pricing" variant="secondary">
            Compare packages
          </Button>
        </Reveal>
      </Container>
    </Section>
  );
}
