import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal, Stagger } from "@/components/motion";
import { clients } from "@/content/site";
import type { CaseStudy } from "@/types/project";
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
 * The case-study bento (home Work section and /work). On desktop the lead
 * client takes a tall tile on the left and the others stack beside it.
 * Phones get one column. Screenshots and their mobile crops come from
 * content/site.ts.
 */
export function CaseStudyGrid({ headingAs, slugs, className }: CaseStudyGridProps) {
  const shown = slugs ? clients.filter((client) => slugs.includes(client.slug)) : clients;
  const lead = shown.length > 1 ? shown.find((client) => client.lead) : undefined;
  const rest = shown.filter((client) => client !== lead);

  return (
    <Stagger
      as="ul"
      variant="card"
      className={cn("grid gap-4 md:gap-5", lead && "lg:grid-cols-12", className)}
    >
      {lead && (
        <li className="lg:col-span-7 lg:row-span-2">
          <Tile client={lead} index={shown.indexOf(lead)} size="lead" headingAs={headingAs} />
        </li>
      )}
      {rest.map((client) => (
        <li key={client.slug} className={cn(lead && "lg:col-span-5")}>
          <Tile
            client={client}
            index={shown.indexOf(client)}
            size={lead ? "small" : "solo"}
            headingAs={headingAs}
          />
        </li>
      ))}
    </Stagger>
  );
}

type TileProps = {
  client: CaseStudy;
  index: number;
  /** lead: the tall tile. small: stacked beside it. solo: a card on its own row. */
  size: "lead" | "small" | "solo";
  headingAs?: "h2" | "h3";
};

function Tile({ client, index, size, headingAs: Heading = "h3" }: TileProps) {
  const screenshot = client.screenshots[0];
  const big = size !== "small";

  return (
    <Link
      href={`/work/${client.slug}`}
      data-cursor="VIEW WORK"
      className={cn(
        "group flex h-full flex-col rounded-3xl bg-ink/[0.04] p-5 transition-colors duration-500 ease-kinetic hover:bg-ink/[0.07] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink",
        big ? "md:p-8" : "md:p-6",
      )}
    >
      <div className="flex items-center justify-between gap-4 text-sm font-semibold text-ink/70">
        <span>{String(index + 1).padStart(2, "0")}</span>
        <span>{client.kind}</span>
      </div>

      {screenshot && (
        <Reveal
          variant="image"
          className={cn(
            "relative mt-5 w-full overflow-hidden rounded-2xl bg-ink/10",
            "aspect-[4/5] sm:aspect-[16/10]",
            size === "lead" && "lg:aspect-auto lg:min-h-[24rem] lg:flex-1",
          )}
        >
          <div className="absolute inset-0 transition-[scale] duration-1000 ease-kinetic motion-safe:group-hover:scale-[1.03]">
            <picture>
              {screenshot.mobileCard && (
                <source
                  media="(max-width: 639px)"
                  srcSet={screenshot.mobileCard.src}
                  width={screenshot.mobileCard.width}
                  height={screenshot.mobileCard.height}
                />
              )}
              <Image
                src={screenshot.src}
                alt={screenshot.alt}
                width={screenshot.width}
                height={screenshot.height}
                className="absolute inset-0 size-full object-cover object-left-top"
              />
            </picture>
          </div>
        </Reveal>
      )}

      <div className={cn("flex flex-col", size !== "lead" && "flex-1")}>
        <Heading
          className={cn(
            "tracking-[-0.03em] transition-colors duration-500 group-hover:text-wine",
            big ? "mt-8 text-4xl md:mt-10 md:text-6xl" : "mt-6 text-3xl md:text-4xl",
          )}
        >
          {client.name}
        </Heading>
        <p className="mt-3 max-w-xl text-ink/75">{client.summary}</p>

        {/* One item would only repeat the summary. */}
        {client.built.length > 1 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {client.built.map((item) => (
              <li
                key={item}
                className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-3 py-1 text-sm font-semibold"
              >
                <span aria-hidden="true" className="size-1.5 rounded-full bg-wine" />
                {item}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-8">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-ink/15 pt-5 text-sm font-semibold">
            <span className="text-ink/70">{formatHost(client.url)}</span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-500 group-hover:text-wine">
              Read the case study
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-[translate] duration-500 ease-kinetic group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
