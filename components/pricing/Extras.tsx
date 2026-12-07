import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal, Stagger } from "@/components/motion";
import { designRounds, extras, pricingNotes } from "@/content/site";
import { formatINR } from "@/lib/format";

/** One-time extras that go on any package (rate card page 4). */
export function Extras() {
  return (
    <Section aria-labelledby="extras-title" className="pt-0 md:pt-0">
      <Container>
        <SectionIntro
          id="extras-title"
          eyebrow="Extras"
          title="Built for how you sell."
          intro="Extras made for Instagram brands. Add them to any package; each is a one-time charge."
        />

        <div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-2 lg:gap-16">
          {extras.map((group) => (
            <div key={group.title}>
              <Reveal>
                <h3 className="border-b border-ink pb-3 font-body text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase">
                  {group.title}
                </h3>
              </Reveal>
              <Stagger as="dl" className="flex flex-col">
                {group.items.map((extra) => (
                  <div key={extra.id} className="border-b border-ink/10 py-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="font-display text-lg font-semibold tracking-tight">
                        {extra.name}
                      </dt>
                      <dd className="font-semibold whitespace-nowrap">
                        {extra.priceFrom && (
                          <span className="text-sm font-normal text-ink/70">from </span>
                        )}
                        {formatINR(extra.price)}
                        {extra.per && (
                          <span className="text-sm font-normal text-ink/70"> / {extra.per}</span>
                        )}
                      </dd>
                    </div>
                    <dd className="mt-1.5 text-ink/75">{extra.body}</dd>
                  </div>
                ))}
              </Stagger>
            </div>
          ))}
        </div>

        <Reveal>
          <p className="mt-10 max-w-2xl text-ink/75">
            Something else? {pricingNotes.scope} Extra design rounds are{" "}
            {formatINR(designRounds.extraPrice)} each.
          </p>
        </Reveal>
      </Container>
    </Section>
  );
}
