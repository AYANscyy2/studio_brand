import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { SectionIntro } from "@/components/SectionIntro";
import { Reveal, Stagger } from "@/components/motion";
import { clients } from "@/content/site";
import { cn } from "@/lib/utils";

const host = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** Case-study cards. Screenshots show once Ayan sends them (TODO in content/site.ts). */
export function Work() {
  return (
    // id="work": /about links to /#work.
    <Section id="work" aria-labelledby="work-title">
      <Container>
        <SectionIntro
          id="work-title"
          eyebrow="Work"
          title="Sites we’ve built."
          intro="Real projects for real brands. Each one has the full story behind it."
        />

        <Stagger as="ul" variant="card" className="mt-12 grid gap-4 md:mt-16 md:gap-5 lg:grid-cols-2">
          {clients.map((client, i) => {
            const screenshot = client.screenshots[0];
            return (
              <li key={client.slug} className={cn(client.lead && "lg:col-span-2")}>
                <Link
                  href={`/work/${client.slug}`}
                  data-cursor="VIEW WORK"
                  className="group flex h-full flex-col rounded-3xl bg-ink/[0.04] p-6 transition-colors duration-500 ease-kinetic hover:bg-ink/[0.07] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink md:p-10"
                >
                  {screenshot && (
                    <Reveal
                      variant="image"
                      className={cn(
                        "relative mb-8 w-full overflow-hidden rounded-2xl",
                        client.lead ? "aspect-video" : "aspect-4/3",
                      )}
                    >
                      <Image
                        src={screenshot}
                        alt={`${client.name} website`}
                        fill
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        className="object-cover transition-transform duration-1000 group-hover:scale-105"
                      />
                    </Reveal>
                  )}

                  <div className="flex items-center justify-between gap-4 text-sm font-semibold text-ink/70">
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span>{client.kind}</span>
                  </div>

                  <h3
                    className={cn(
                      "mt-10 tracking-[-0.03em] transition-colors duration-500 group-hover:text-wine md:mt-16",
                      client.lead ? "text-4xl md:text-7xl" : "text-4xl md:text-5xl",
                    )}
                  >
                    {client.name}
                  </h3>
                  <p className="mt-3 max-w-xl text-ink/75">{client.summary}</p>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-8 text-sm font-semibold">
                    <span className="text-ink/70">{host(client.url)}</span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      Read the case study
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-4 transition-[translate] duration-500 ease-kinetic group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </Stagger>

        <Reveal className="mt-10">
          <Button href="/work" variant="secondary">
            See all work
          </Button>
        </Reveal>
      </Container>
    </Section>
  );
}
