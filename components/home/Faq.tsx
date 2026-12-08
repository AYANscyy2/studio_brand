import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Accordion, Reveal } from "@/components/motion";
import { contact, faq, type FaqItem } from "@/content/site";

/** The questions: brands by default, `creatorFaq` on /creators. */
export function Faq({ items = faq }: { items?: FaqItem[] }) {
  return (
    <Section aria-labelledby="faq-title">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="flex flex-col gap-8 lg:sticky lg:top-[calc(var(--spacing-nav)+2rem)] lg:self-start">
          <SectionIntro id="faq-title" eyebrow="FAQ" title="Questions, answered." />
          <Reveal>
            <p className="text-lg text-ink/75">
              Still unsure?{" "}
              <a
                href={contact.whatsapp.urlWithMessage}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-wine underline decoration-wine/40 underline-offset-4 transition-colors duration-300 hover:decoration-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Message us on WhatsApp
              </a>
              .
            </p>
          </Reveal>
        </div>

        <Accordion items={items} />
      </Container>
    </Section>
  );
}
