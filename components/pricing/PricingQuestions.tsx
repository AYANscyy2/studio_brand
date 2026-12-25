import Link from "next/link";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { Accordion, RevealText } from "@/components/motion";
import { creatorPackages, creatorTeaser, pricingFaq, pricingPage } from "@/content/site";
import { formatINR } from "@/lib/format";

const { questions } = pricingPage;

/** The cheapest creator package. */
const creatorFrom = Math.min(...creatorPackages.map((pkg) => pkg.price));

/**
 * Under the quote, on ivory: three questions (the first open), what running
 * costs are, and the way to the creator packages. On phones the two notes
 * come after the questions; from 1024px they sit under the heading.
 */
export function PricingQuestions() {
  return (
    <Section spacing="none" aria-labelledby="questions-title" className="pt-[80px] pb-[84px] text-base leading-normal lg:pt-[96px] lg:pb-[104px] lg:text-[17px]">
      <Container>
        <div className="mx-auto max-w-[640px] lg:grid lg:max-w-none lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr] lg:gap-x-[clamp(40px,5vw,72px)]">
          <RevealText
            as="h2"
            id="questions-title"
            className="text-[48px] leading-none tracking-[-0.05em] lg:text-[clamp(52px,5vw,72px)] lg:tracking-[-0.045em]"
          >
            {questions.title}
          </RevealText>
          <Accordion items={pricingFaq} defaultOpen={0} className="mt-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0" />
          <div className="mt-[30px] text-ink-soft lg:col-start-1 lg:row-start-2 lg:mt-[26px]">
            <p className="lg:max-w-[390px]">{questions.running}</p>
            <p className="mt-4">
              {questions.creator.lead}{" "}
              <Link
                href={creatorTeaser.href}
                className="font-semibold text-ink underline underline-offset-[5px] transition-colors duration-300 hover:text-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {questions.creator.link} {formatINR(creatorFrom)}
              </Link>
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
