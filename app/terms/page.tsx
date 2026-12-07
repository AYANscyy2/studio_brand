import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { WhatsAppIcon } from "@/components/layout/WhatsAppButton";
import { Reveal } from "@/components/motion";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { contact, studio } from "@/content/site";
import { terms } from "@/content/terms";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Terms",
  description: `How working with ${studio.name} works: payment, timelines, design changes, ownership, costs and the care plan, in plain words.`,
  path: "/terms",
});

// For the links in the tinted "Questions?" box: wine is 4.4:1 on that tint
// (fails AA), wine-dark is 6.0:1.
const linkClass =
  "font-semibold text-wine-dark underline decoration-wine/40 underline-offset-4 transition-colors duration-300 hover:decoration-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

const number = (i: number) => String(i + 1).padStart(2, "0");

export default function TermsPage() {
  return (
    <>
      <PageHero
        id="terms-title"
        eyebrow="Terms"
        title={
          <>
            The terms, in{" "}
            {/* nowrap keeps the word and what follows together once SplitText splits them. */}
            <span className="whitespace-nowrap">
              {/* The page's one Fraunces accent word. wine-light: 6.2:1 on ink. */}
              <span className="font-serif font-light text-wine-light italic">plain</span> words.
            </span>
          </>
        }
        intro={
          <>
            What you pay, what you get and what’s yours. Last updated{" "}
            <time dateTime={terms.updated}>{formatDate(terms.updated)}</time>.
          </>
        }
      />

      <Section>
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20">
          <nav
            aria-labelledby="toc-title"
            className="hidden lg:sticky lg:top-[calc(var(--spacing-nav)+2rem)] lg:block lg:self-start"
          >
            <h2
              id="toc-title"
              className="font-body text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase"
            >
              On this page
            </h2>
            <ol className="mt-5 flex flex-col gap-2">
              {terms.sections.map((section, i) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="group flex gap-3 py-1 text-ink/75 transition-colors duration-300 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <span className="w-6 shrink-0 text-ink/60 tabular-nums" aria-hidden="true">
                      {number(i)}
                    </span>
                    <span className="underline decoration-transparent underline-offset-4 transition-colors duration-300 group-hover:decoration-ink/40">
                      {section.title}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="flex max-w-2xl flex-col gap-12 md:gap-16">
            {terms.sections.map((section, i) => (
              <Reveal
                as="section"
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className="scroll-mt-8 border-t border-ink/15 pt-6"
              >
                <h2
                  id={`${section.id}-title`}
                  className="flex items-baseline gap-4 text-2xl leading-tight tracking-[-0.02em] md:text-3xl"
                >
                  <span className="font-body text-sm font-semibold text-ink/60 tabular-nums" aria-hidden="true">
                    {number(i)}
                  </span>
                  {section.title}
                </h2>
                <div className="mt-4 flex flex-col gap-3 text-lg text-ink/75">
                  {section.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </Reveal>
            ))}

            <Reveal
              as="section"
              aria-labelledby="questions-title"
              className="rounded-[2rem] bg-ink/[0.04] p-6 md:p-10"
            >
              <h2 id="questions-title" className="text-2xl leading-tight tracking-[-0.02em] md:text-3xl">
                Questions?
              </h2>
              <p className="mt-4 text-lg text-ink/75">
                Ask us anything before you start. Message us on{" "}
                <a
                  href={contact.whatsapp.urlWithMessage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  <WhatsAppIcon className="mr-1 inline size-[1.1em] -translate-y-px" />
                  WhatsApp
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>{" "}
                or email{" "}
                <a href={`mailto:${contact.email}`} className={linkClass}>
                  {contact.email}
                </a>
                .
              </p>
            </Reveal>
          </div>
        </Container>
      </Section>
    </>
  );
}
