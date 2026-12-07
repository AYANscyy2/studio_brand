import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Stagger } from "@/components/motion";
import { about } from "@/content/site";

/**
 * The principles behind every project. Same layout as /pricing's terms.
 * No top padding: the section before it already ends with its own.
 */
export function HowWeWork() {
  return (
    <Section aria-labelledby="how-title" className="pt-0 md:pt-0">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <SectionIntro
          id="how-title"
          eyebrow="How we work"
          title="What you can count on."
          className="lg:sticky lg:top-[calc(var(--spacing-nav)+2rem)] lg:self-start"
        />

        <Stagger as="dl" className="flex flex-col gap-6 md:gap-8">
          {about.principles.map((point) => (
            <div key={point.title} className="border-t border-ink/15 pt-5">
              <dt className="font-display text-xl font-semibold tracking-tight">{point.title}</dt>
              <dd className="mt-2 text-ink/75">{point.body}</dd>
            </div>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}
