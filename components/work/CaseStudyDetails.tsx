import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { Reveal, RevealText, Stagger } from "@/components/motion";
import { formatHost } from "@/lib/format";
import type { CaseStudy } from "@/types/project";

/** One labelled row: heading on the left from lg, content on the right. */
function Row({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-6 border-t border-ink/10 py-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-20"
    >
      <RevealText
        as="h2"
        id={id}
        split="words"
        className="text-2xl leading-[1.1] tracking-[-0.02em] md:text-4xl"
      >
        {title}
      </RevealText>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** Numbered lines, one after another. */
function List({ items }: { items: string[] }) {
  return (
    <Stagger as="ol" className="divide-y divide-ink/10">
      {items.map((item, i) => (
        <li key={item} className="flex items-baseline gap-5 py-4 first:pt-0 md:py-5 md:first:pt-0">
          <span aria-hidden="true" className="w-6 shrink-0 text-sm font-semibold text-ink/70 tabular-nums">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className="text-lg md:text-xl">{item}</span>
        </li>
      ))}
    </Stagger>
  );
}

/**
 * The body of a case study. Each row shows only when it has content, so
 * nothing invented ever fills a gap; the live site is always there.
 */
export function CaseStudyDetails({ client }: { client: CaseStudy }) {
  const { overview, built, results, url } = client;
  return (
    // No bottom padding: the last row's own padding is the gap before what follows.
    // data-offer-mark: the offer popup opens once this has passed (/work/[slug]).
    <Section as="div" data-offer-mark className="pb-0 md:pb-0">
      <Container>
        {overview.length > 0 && (
          <Row id="overview-title" title="Overview">
            <div className="flex max-w-2xl flex-col gap-5">
              {overview.map((paragraph) => (
                <RevealText
                  key={paragraph}
                  as="p"
                  split="lines"
                  className="text-lg text-pretty text-ink/80 md:text-xl"
                >
                  {paragraph}
                </RevealText>
              ))}
            </div>
          </Row>
        )}

        {built.length > 0 && (
          <Row id="built-title" title="What we built">
            <List items={built} />
          </Row>
        )}

        {results.length > 0 && (
          <Row id="results-title" title="Results">
            <List items={results} />
          </Row>
        )}

        <Row id="live-title" title="Live site">
          <Reveal>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="VISIT"
              className="group inline-flex max-w-full items-center gap-2 font-display text-3xl font-semibold tracking-[-0.03em] break-all transition-colors duration-500 hover:text-wine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink md:gap-3 md:text-5xl"
            >
              {formatHost(url)}
              <span className="sr-only"> (opens in a new tab)</span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-7 shrink-0 transition-[translate] duration-500 ease-kinetic group-hover:translate-x-1 group-hover:-translate-y-1 md:size-11"
              />
            </a>
          </Reveal>
        </Row>
      </Container>
    </Section>
  );
}
