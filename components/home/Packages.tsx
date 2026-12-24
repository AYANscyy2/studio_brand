import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { Reveal, RevealText } from "@/components/motion";
import { bundled, carePlan, packages } from "@/content/site";
import { formatINR, formatList } from "@/lib/format";
import { PackageRail } from "./PackageRail";

/** Summary of the three packages as swing tags; the full comparison is on /pricing. */
export function Packages() {
  return (
    // overflow-x-clip: a swinging tag may pass the screen edge on phones (clip, not
    // hidden, which would break the sticky tags).
    <Section aria-labelledby="packages-title" className="overflow-x-clip">
      <Container className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <div>
          <Reveal as="span" className="block text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase">
            Packages
          </Reveal>
          <RevealText
            as="h2"
            id="packages-title"
            split="words"
            className="mt-5 text-[2.5rem] leading-[1.05] tracking-[-0.035em] text-balance md:text-6xl xl:text-7xl"
          >
            The price is on the tag.
          </RevealText>
        </div>
        <RevealText as="p" split="lines" className="max-w-[23rem] text-[17px] text-pretty text-ink/75">
          {`Every package includes ${formatList(bundled)}.`}
        </RevealText>
      </Container>

      <PackageRail packages={packages} labelledBy="packages-title" />

      <Container>
        <Reveal className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl text-ink/75">
            After launch, you can add the care plan for {formatINR(carePlan.monthly)} a month or{" "}
            {formatINR(carePlan.yearly)} a year: up to {carePlan.updatesPerMonth} updates a month,{" "}
            {carePlan.minutesPerUpdate} minutes each.
          </p>
          {/* Flies through the hole in a price tag into /pricing (through-tag/ThroughTag.tsx). */}
          <Button href="/pricing" variant="secondary" data-through-tag>
            Compare packages
          </Button>
        </Reveal>
      </Container>
    </Section>
  );
}
