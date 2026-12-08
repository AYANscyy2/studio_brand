import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal, Stagger } from "@/components/motion";
import { clients } from "@/content/site";
import { formatHost } from "@/lib/format";
import { cn } from "@/lib/utils";

type CaseStudyGridProps = {
  /** h3 under a section h2 (home), h2 under the page h1 (/work). */
  headingAs?: "h2" | "h3";
  /** Show only these clients (e.g. ["unplan"] on /creators). Default: all. */
  slugs?: string[];
  className?: string;
};

/**
 * The case-study cards (home Work section and /work). The lead client gets
 * the wide card. A screenshot shows once Ayan sends them (content/site.ts).
 */
export function CaseStudyGrid({ headingAs: Heading = "h3", slugs, className }: CaseStudyGridProps) {
  const shown = slugs ? clients.filter((client) => slugs.includes(client.slug)) : clients;
  // A card on its own gets the lead's wide layout rather than half a row.
  const isWide = (lead: boolean) => lead || shown.length === 1;

  return (
    <Stagger as="ul" variant="card" className={cn("grid gap-4 md:gap-5 lg:grid-cols-2", className)}>
      {shown.map((client, i) => {
        const screenshot = client.screenshots[0];
        const wide = isWide(client.lead);
        return (
          <li key={client.slug} className={cn(wide && "lg:col-span-2")}>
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
                    wide ? "aspect-video" : "aspect-4/3",
                  )}
                >
                  <Image
                    src={screenshot.src}
                    alt={screenshot.alt}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover object-top transition-transform duration-1000 group-hover:scale-105"
                  />
                </Reveal>
              )}

              <div className="flex items-center justify-between gap-4 text-sm font-semibold text-ink/70">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span>{client.kind}</span>
              </div>

              <Heading
                className={cn(
                  "mt-10 tracking-[-0.03em] transition-colors duration-500 group-hover:text-wine md:mt-16",
                  wide ? "text-4xl md:text-7xl" : "text-4xl md:text-5xl",
                )}
              >
                {client.name}
              </Heading>
              <p className="mt-3 max-w-xl text-ink/75">{client.summary}</p>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-8 text-sm font-semibold">
                <span className="text-ink/70">{formatHost(client.url)}</span>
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
  );
}
