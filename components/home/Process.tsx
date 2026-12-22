import { Fragment } from "react";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { ScrubText } from "@/components/motion";
import { paymentSentence, paymentTerms, processSteps } from "@/content/site";
import { ProcessSteps } from "./ProcessSteps";

/**
 * What follows each part: "," then "and" before the last, "." after it. In
 * the same text node as the part, so SplitText keeps it on that word's line.
 */
const punctuation = (i: number, total: number) =>
  i === total - 1 ? "." : i === total - 2 ? ", and " : ", ";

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

        {/* The payment split as one sentence; its words brighten on scroll,
            like "DM for price". Left edge on the step card's and the
            Packages heading's. */}
        <ScrubText
          as="p"
          className="mt-[4rem] max-w-[1000px] font-display text-[1.8rem] leading-[1.25] font-semibold tracking-[-0.03em] lg:mt-[6.5rem] lg:text-[2.75rem]"
        >
          {`${paymentSentence.lead} `}
          {paymentTerms.map((term, i) => (
            <Fragment key={term.when}>
              <span className="whitespace-nowrap text-wine">{`${term.percent}%`}</span>
              {` ${paymentSentence.when[i]}${punctuation(i, paymentTerms.length)}`}
            </Fragment>
          ))}
          <span className="block text-ink/60">{paymentSentence.after}</span>
        </ScrubText>
      </Container>
    </Section>
  );
}
