import { Container } from "@/components/Container";
import { PaymentPlans } from "@/components/PaymentPlans";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { paymentTerms, processSteps } from "@/content/site";
import { ProcessSteps } from "./ProcessSteps";

/** Home "How it works": the steps with their videos, then how it's paid. */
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

        <ProcessSteps steps={processSteps} />

        <PaymentPlans plans={[{ terms: paymentTerms }]} className="mt-16 md:mt-24" />
      </Container>
    </Section>
  );
}
