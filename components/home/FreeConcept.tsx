import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal, Stagger } from "@/components/motion";
import { freeConcept, nav } from "@/content/site";

const points = [
  { term: "What it is", detail: freeConcept.what },
  { term: "Who it’s for", detail: freeConcept.whoFor },
  { term: "No obligation", detail: freeConcept.noObligation },
];

export function FreeConcept() {
  return (
    <Section aria-labelledby="concept-title">
      <Container>
        <div className="grid gap-10 rounded-[2rem] bg-ink/[0.04] p-6 py-10 md:p-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:p-16">
          <div className="flex flex-col items-start gap-8">
            <SectionIntro
              id="concept-title"
              eyebrow="Free concept"
              title="See your store before you pay anything."
            />
            <Reveal>
              <Button href={nav.cta.href}>{nav.cta.label}</Button>
            </Reveal>
          </div>

          <Stagger as="dl" className="flex flex-col gap-6 md:gap-8">
            {points.map((point) => (
              <div key={point.term} className="border-t border-ink/15 pt-5">
                <dt className="font-display text-xl font-semibold tracking-tight">{point.term}</dt>
                <dd className="mt-2 text-ink/75">{point.detail}</dd>
              </div>
            ))}
          </Stagger>
        </div>
      </Container>
    </Section>
  );
}
