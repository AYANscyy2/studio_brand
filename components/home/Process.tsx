import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal, Stagger, Timeline } from "@/components/motion";
import { paymentTerms, processSteps, type PaymentTerm } from "@/content/site";
import { cn } from "@/lib/utils";

export type ProcessStepView = {
  title: string;
  body: string;
  /** The payments due at this step, one chip each ("30% to start"). */
  payments: string[];
};

/** One way of paying, drawn to scale under the steps. */
export type PaymentPlan = {
  /** The package it's for; leave out when there's only one plan. */
  name?: string;
  terms: readonly PaymentTerm[];
};

type ProcessProps = {
  /** Defaults: the brand steps, paid 30/40/30. */
  steps?: ProcessStepView[];
  plans?: PaymentPlan[];
  intro?: string;
};

const brandSteps: ProcessStepView[] = processSteps.map((step) => ({
  title: step.title,
  body: step.body,
  payments: step.payment ? [`${step.payment.percent}% ${step.payment.when}`] : [],
}));

const partsInWords = ["", "one", "two", "three", "four"];

/** How a project runs, step by step, and how it's paid. */
export function Process({
  steps = brandSteps,
  plans = [{ terms: paymentTerms }],
  intro = "You see your design before the build starts, and you pay in three parts.",
}: ProcessProps) {
  return (
    <Section aria-labelledby="process-title">
      <Container>
        <SectionIntro
          id="process-title"
          eyebrow="How it works"
          title="From concept to launch."
          intro={intro}
          align="center"
        />

        <Timeline
          className="mx-auto mt-14 max-w-5xl md:mt-20"
          items={steps.map((step, i) => ({
            id: step.title,
            marker: i + 1,
            body: (
              <>
                <h3 className="text-xl md:text-2xl">{step.title}</h3>
                <p className="mt-2 text-ink/75">{step.body}</p>
                {step.payments.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {step.payments.map((payment) => (
                      <li
                        key={payment}
                        className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-3 py-1 text-sm font-semibold"
                      >
                        <span aria-hidden="true" className="size-1.5 rounded-full bg-wine" />
                        {payment}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ),
          }))}
        />

        {/* Each split, drawn to scale. */}
        <div
          className={cn(
            "mx-auto mt-16 grid max-w-5xl gap-14 md:mt-24",
            plans.length > 1 && "lg:grid-cols-2 lg:gap-10",
          )}
        >
          {plans.map((plan) => (
            <div key={plan.name ?? "payment"}>
              <Reveal>
                <h3 className="font-body text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase">
                  {plan.name ? `${plan.name}: ` : ""}Payment in{" "}
                  {partsInWords[plan.terms.length] ?? plan.terms.length} parts
                </h3>
              </Reveal>
              <Stagger as="ul" className="mt-5 flex gap-2">
                {plan.terms.map((term) => (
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
          ))}
        </div>
      </Container>
    </Section>
  );
}
