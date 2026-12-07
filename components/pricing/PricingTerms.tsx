import Link from "next/link";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal, Stagger } from "@/components/motion";
import { bundled, nav, paymentTerms, pricingNotes } from "@/content/site";
import { capitalize, formatList } from "@/lib/format";

const [termsLink] = nav.legal;

const [first, ...rest] = paymentTerms;
const payment = `${first.percent}% ${first.when}, ${new Intl.ListFormat("en-IN", { type: "conjunction" }).format(
  rest.map((term) => `${term.percent}% ${term.when}`),
)}.`;

const points = [
  { term: "Paid in three parts", detail: `${payment} Nothing is due after.` },
  { term: "Final prices", detail: pricingNotes.prices },
  { term: "A written quote first", detail: pricingNotes.quotes },
  { term: "The clock starts with your content", detail: pricingNotes.timelineStart },
  { term: "Included in every package", detail: `${capitalize(formatList(bundled))}.` },
  { term: "Running costs at cost", detail: pricingNotes.thirdParty },
  { term: "You own everything", detail: pricingNotes.ownership },
];

/** Payment terms and the plain facts behind every price. */
export function PricingTerms() {
  return (
    <Section aria-labelledby="terms-title">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <SectionIntro
          id="terms-title"
          eyebrow="How it works"
          title="No surprises."
          intro="What you pay, when you pay it, and what’s yours at the end."
          className="lg:sticky lg:top-[calc(var(--spacing-nav)+2rem)] lg:self-start"
        />

        <div className="flex flex-col gap-8">
          <Stagger as="dl" className="flex flex-col gap-6 md:gap-8">
            {points.map((point) => (
              <div key={point.term} className="border-t border-ink/15 pt-5">
                <dt className="font-display text-xl font-semibold tracking-tight">{point.term}</dt>
                <dd className="mt-2 text-ink/75">{point.detail}</dd>
              </div>
            ))}
          </Stagger>
          <Reveal>
            <p className="text-ink/75">
              Design changes, cancelling and the care plan are in{" "}
              <Link
                href={termsLink.href}
                className="font-semibold text-wine underline decoration-wine/40 underline-offset-4 transition-colors duration-300 hover:decoration-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                the full terms
              </Link>
              .
            </p>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
