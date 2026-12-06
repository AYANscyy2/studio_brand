import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { WhatsAppIcon } from "@/components/layout/WhatsAppButton";
import { Reveal, RevealText } from "@/components/motion";
import { contact, nav } from "@/content/site";

export function FinalCta() {
  return (
    <Section tone="ink" aria-labelledby="cta-title" className="border-b border-ivory/10">
      <Container className="flex flex-col items-start gap-8 md:py-12">
        <RevealText
          as="h2"
          id="cta-title"
          split="words"
          className="max-w-5xl text-[clamp(2.5rem,8vw,6.5rem)] leading-[1] tracking-[-0.04em]"
        >
          Ready to sell beyond the DMs?
        </RevealText>
        <RevealText as="p" split="lines" className="max-w-xl text-lg text-ivory/75 md:text-xl">
          Tell us about your brand. If it’s a good fit, we’ll design a concept homepage for you,
          free.
        </RevealText>

        <Reveal className="flex flex-wrap gap-3">
          <Button href={nav.cta.href} tone="ivory">
            {nav.cta.label}
          </Button>
          <Button
            href={contact.whatsapp.urlWithMessage}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            tone="ivory"
          >
            <WhatsAppIcon className="size-5" />
            Chat on WhatsApp
          </Button>
        </Reveal>

        <Reveal>
          <p className="text-ivory/70">
            Or email{" "}
            <a
              href={`mailto:${contact.email}`}
              className="font-semibold text-ivory underline decoration-ivory/40 underline-offset-4 transition-colors duration-300 hover:text-wine-light hover:decoration-wine-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
            >
              {contact.email}
            </a>
          </p>
        </Reveal>
      </Container>
    </Section>
  );
}
