import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal, Stagger, Timeline } from "@/components/motion";
import { paymentTerms, processSteps } from "@/content/site";

/** How a project runs, step by step, and the 30/40/30 payment split. */
export function Process() {
  return (
    <Section aria-labelledby="process-title">
      <Container>
        <SectionIntro
          id="process-title"
          eyebrow="How it works"
          title="From concept to launch."
          intro="You see your design before the build starts, and you pay in three parts."
          align="center"
        />

        <Timeline
          className="mx-auto mt-14 max-w-5xl md:mt-20"
          items={processSteps.map((step, i) => ({
            id: step.title,
            marker: i + 1,
            body: (
              <>
                <h3 className="text-xl md:text-2xl">{step.title}</h3>
                <p className="mt-2 text-ink/75">{step.body}</p>
                {step.payment && (
                  <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-ink/15 px-3 py-1 text-sm font-semibold">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-wine" />
                    {step.payment.percent}% {step.payment.when}
                  </p>
                )}
              </>
            ),
          }))}
        />

        {/* The split, drawn to scale. */}
        <div className="mx-auto mt-16 max-w-5xl md:mt-24">
          <Reveal>
            <h3 className="font-body text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase">
              Payment in three parts
            </h3>
          </Reveal>
          <Stagger as="ul" className="mt-5 flex gap-2">
            {paymentTerms.map((term) => (
              <li
                key={term.when}
                style={{ flexGrow: term.percent, flexBasis: 0 }}
                className="flex min-w-0 flex-col gap-3"
              >
                <span aria-hidden="true" className="h-2 rounded-full bg-wine" />
                <span className="font-display text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
                  {term.percent}%
                </span>
                <span className="text-sm text-ink/75 md:text-base">{term.when}</span>
              </li>
            ))}
          </Stagger>
        </div>
      </Container>
    </Section>
  );
}
