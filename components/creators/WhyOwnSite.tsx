import { Container } from "@/components/Container";
import { Stagger } from "@/components/motion";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { creatorWhy } from "@/content/site";

/** The money argument for a site of your own, in three plain points. */
export function WhyOwnSite() {
  return (
    <Section aria-labelledby="why-title">
      <Container>
        <SectionIntro
          id="why-title"
          eyebrow="Why your own site"
          title="Built on what you own."
          intro="Apps change their rules. Your own site keeps your brand deals, your sales and your list in one place that’s yours."
        />

        <Stagger as="ol" className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-3 lg:gap-8">
          {creatorWhy.map((point, i) => (
            <li key={point.title} className="flex flex-col gap-4 border-t border-ink/15 pt-6">
              <span aria-hidden="true" className="font-display text-sm font-semibold text-wine tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-2xl leading-[1.1] tracking-[-0.02em] md:text-3xl">{point.title}</h3>
              <p className="text-lg text-ink/75">{point.body}</p>
            </li>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}
