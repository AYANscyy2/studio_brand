import { Container } from "@/components/Container";
import { PaymentPlans, type PaymentPlan } from "@/components/PaymentPlans";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Timeline } from "@/components/motion";

export type ProcessStepView = {
  title: string;
  body: string;
  /** The payments due at this step, one chip each ("Creator Site: 50% to start"). */
  payments: string[];
};

type CreatorProcessProps = {
  steps: ProcessStepView[];
  plans: PaymentPlan[];
  intro: string;
};

/**
 * /creators "How it works": the steps on a line, then each package's split.
 * (Home uses the sticky version in components/home/Process.tsx. Its step
 * videos show a three-part payment, so they don't fit Creator Site's two.)
 */
export function CreatorProcess({ steps, plans, intro }: CreatorProcessProps) {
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

        <PaymentPlans plans={plans} className="mt-16 md:mt-24" />
      </Container>
    </Section>
  );
}
