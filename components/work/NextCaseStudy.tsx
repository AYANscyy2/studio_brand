import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { Reveal, RevealText } from "@/components/motion";
import type { CaseStudy } from "@/types/project";

/** "Next case study" at the foot of a case study, plus a way back to /work. */
export function NextCaseStudy({ client }: { client: CaseStudy }) {
  return (
    <Section aria-labelledby="next-title" className="pt-0 md:pt-0">
      <Container>
        <div className="flex flex-col items-start gap-8 border-t border-ink/10 pt-12 md:pt-16">
          <Reveal>
            <h2
              id="next-title"
              className="font-body text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase"
            >
              Next case study
            </h2>
          </Reveal>

          <Link
            href={`/work/${client.slug}`}
            data-cursor="NEXT"
            className="group flex w-full items-end justify-between gap-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <span className="flex min-w-0 flex-col gap-3">
              <RevealText
                as="span"
                split="words"
                className="block text-[clamp(2.5rem,9vw,6rem)] leading-[1] font-display font-semibold tracking-[-0.04em] transition-colors duration-500 group-hover:text-wine"
              >
                {client.name}
              </RevealText>
              <span className="text-ink/70">{client.kind}</span>
            </span>
            <ArrowRight
              aria-hidden="true"
              className="mb-9 size-8 shrink-0 transition-[translate,color] duration-500 ease-kinetic group-hover:translate-x-2 group-hover:text-wine md:size-14"
            />
          </Link>

          <Reveal>
            <Button href="/work" variant="secondary">
              See all work
            </Button>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
