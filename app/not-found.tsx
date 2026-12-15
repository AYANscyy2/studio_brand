import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { Reveal, RevealSequence, RevealText } from "@/components/motion";

export default function NotFound() {
  return (
    <Section spacing="none" className="flex min-h-first-screen items-center py-16">
      <Container>
        <RevealSequence
          trigger="loader"
          delay={0.2}
          className="grid items-end gap-8 lg:grid-cols-[auto_1fr] lg:gap-20"
        >
          {/* Decorative. The italic wine 0 echoes the "2" in the logo. */}
          <Reveal
            aria-hidden="true"
            from={{ opacity: 0, yPercent: 15 }}
            duration={1.1}
            className="font-(family-name:--font-fraunces-upright) text-[clamp(7rem,38vw,18rem)] leading-[0.8] font-normal tracking-[-0.04em] select-none"
          >
            4<span className="font-serif font-light text-wine italic">0</span>4
          </Reveal>

          <div className="flex max-w-xl flex-col items-start gap-6 lg:pb-4">
            <RevealText
              as="h1"
              split="words"
              position="-=0.7"
              className="text-4xl leading-[1.05] md:text-6xl"
            >
              We couldn&apos;t find that page.
            </RevealText>
            <RevealText
              as="p"
              split="lines"
              position="-=0.8"
              className="max-w-md text-lg text-ink/75"
            >
              The link may be old, or the page has moved. Head back home or have a look at our work.
            </RevealText>
            <Reveal position="-=0.5" className="mt-2 flex flex-wrap gap-3">
              <Button href="/">Back to home</Button>
              <Button href="/work" variant="secondary">
                See our work
              </Button>
            </Reveal>
          </div>
        </RevealSequence>
      </Container>
    </Section>
  );
}
