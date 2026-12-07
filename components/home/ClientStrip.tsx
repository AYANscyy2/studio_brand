import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { Reveal, Stagger } from "@/components/motion";
import { clients } from "@/content/site";

/**
 * Proof strip: the real clients, each linked to its case study. Under the
 * home hero, and on /about (where `className` trims the top padding).
 */
export function ClientStrip({ className }: { className?: string }) {
  return (
    <Section spacing="tight" aria-labelledby="clients-title" className={className}>
      <Container className="flex flex-col gap-6 md:flex-row md:items-center md:gap-12">
        <Reveal className="shrink-0">
          <h2
            id="clients-title"
            className="font-body text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase"
          >
            Recent clients
          </h2>
        </Reveal>

        <Stagger
          as="ul"
          className="flex-1 divide-y divide-ink/10 border-y border-ink/10 md:grid md:grid-cols-3 md:divide-x md:divide-y-0 md:border-y-0"
        >
          {clients.map((client) => (
            <li key={client.slug}>
              <Link
                href={`/work/${client.slug}`}
                data-cursor="VIEW WORK"
                className="group flex items-center justify-between gap-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:px-6 md:py-1"
              >
                <span className="flex flex-col">
                  <span className="font-display text-xl font-semibold tracking-tight transition-colors duration-300 group-hover:text-wine">
                    {client.name}
                  </span>
                  <span className="text-sm text-ink/70">{client.kind}</span>
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-5 shrink-0 text-ink/40 transition-[translate,color] duration-500 ease-kinetic group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-wine"
                />
              </Link>
            </li>
          ))}
        </Stagger>
      </Container>
    </Section>
  );
}
