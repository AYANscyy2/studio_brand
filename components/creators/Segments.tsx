import { Container } from "@/components/Container";
import { Stagger } from "@/components/motion";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { creatorAudience, creatorSegments } from "@/content/site";

/** The three kinds of creators the packages are made for. */
export function Segments() {
  return (
    <Section aria-labelledby="segments-title">
      <Container>
        <SectionIntro
          id="segments-title"
          eyebrow="Who it’s for"
          title="Made for creators with something to sell."
          intro={creatorAudience}
        />

        <Stagger as="ul" variant="card" className="mt-12 grid gap-4 md:mt-16 md:gap-5 lg:grid-cols-3">
          {creatorSegments.map((segment, i) => (
            <li key={segment.id} className="flex flex-col rounded-3xl bg-ink/[0.04] p-6 md:p-8">
              <span aria-hidden="true" className="text-sm font-semibold text-ink/70 tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-10 text-2xl tracking-[-0.02em] md:mt-14 md:text-3xl">{segment.title}</h3>
              <p className="mt-3 text-ink/75">{segment.body}</p>
              <ul className="mt-auto flex flex-wrap gap-2 pt-8" aria-label="For example">
                {segment.examples.map((example) => (
                  <li
                    key={example}
                    className="rounded-full border border-ink/15 px-3 py-1 text-sm font-semibold text-ink/75"
                  >
                    {example}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}
