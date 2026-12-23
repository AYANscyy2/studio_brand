import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal, Stagger } from "@/components/motion";
import { clients, ownBuildLabel, ownBuilds, type OwnBuild } from "@/content/site";
import type { CaseStudy } from "@/types/project";
import { formatHost } from "@/lib/format";
import { cn } from "@/lib/utils";

type CaseStudyGridProps = {
  /** h3 under a section h2 (home), h2 under the page h1 (/work). */
  headingAs?: "h2" | "h3";
  /** Show only these clients (e.g. ["unplan"] on /creators). Default: all. */
  slugs?: string[];
  /** Add d2a's own builds after the clients (/work only): labelled, no case study. */
  withOwnBuilds?: boolean;
  className?: string;
};

export function CaseStudyGrid({ headingAs, slugs, withOwnBuilds, className }: CaseStudyGridProps) {
  const shown = slugs ? clients.filter((client) => slugs.includes(client.slug)) : clients;

  return (
    <Stagger as="ul" variant="card" className={cn("grid gap-5 md:grid-cols-2 md:gap-6", className)}>
      {shown.map((client, index) => {
        const wide = client.lead || shown.length === 1;
        return (
          <li key={client.slug} className={cn("min-w-0", wide && "md:col-span-2")}>
            <Tile client={client} index={index} wide={wide} headingAs={headingAs} />
          </li>
        );
      })}
      {withOwnBuilds &&
        ownBuilds.map((build, index) => (
          <li key={build.slug} className="min-w-0">
            <OwnTile build={build} index={shown.length + index} headingAs={headingAs} />
          </li>
        ))}
    </Stagger>
  );
}

type TileProps = {
  client: CaseStudy;
  index: number;
  wide: boolean;
  headingAs?: "h2" | "h3";
};

function Tile({ client, index, wide, headingAs: Heading = "h3" }: TileProps) {
  const screenshot = client.screenshots[0];

  return (
    <Link
      href={`/work/${client.slug}`}
      data-cursor="VIEW WORK"
      className={cn(
        "group flex h-full flex-col rounded-3xl gap-5 bg-ink/[0.04] p-4 sm:gap-6 sm:p-6 transition-colors duration-500 ease-kinetic hover:bg-ink/[0.07] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink",
        wide && screenshot && "md:grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center lg:gap-10",
      )}
    >
      {screenshot && (
        <Reveal
          variant="image"
          className="relative aspect-square w-full overflow-hidden rounded-2xl bg-ink/10 sm:aspect-[16/10]"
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

      <div className={cn("flex min-w-0 flex-1 flex-col", wide && "md:py-2")}>
        <div className="flex items-baseline justify-between gap-4 text-sm font-semibold text-ink/70">
          <span>{String(index + 1).padStart(2, "0")}</span>
          <span className="text-right">{client.kind}</span>
        </div>
        <Heading
          className={cn(
            "tracking-[-0.03em] transition-colors duration-500 group-hover:text-wine",
            "mt-4 text-3xl lg:text-4xl",
            wide && "lg:text-5xl",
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

type OwnTileProps = {
  build: OwnBuild;
  index: number;
  headingAs?: "h2" | "h3";
};

/** One of d2a's own builds: the same card, but not a link (no case study yet). */
function OwnTile({ build, index, headingAs: Heading = "h3" }: OwnTileProps) {
  const { image } = build;

  return (
    <article className="flex h-full flex-col gap-5 rounded-3xl bg-ink/[0.04] p-4 sm:gap-6 sm:p-6">
      <Reveal
        variant="image"
        className="relative aspect-square w-full overflow-hidden rounded-2xl bg-ink/10 sm:aspect-[16/10]"
      >
        <picture>
          <source type="image/avif" srcSet={`${image.src}.avif`} width={image.width} height={image.height} />
          <img
            src={`${image.src}.webp`}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover object-left-top"
          />
        </picture>
      </Reveal>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-baseline justify-between gap-4 text-sm font-semibold text-ink/70">
          <span>{String(index + 1).padStart(2, "0")}</span>
          <span className="text-right">{ownBuildLabel}</span>
        </div>
        <Heading className="mt-4 text-3xl tracking-[-0.03em] lg:text-4xl">{build.name}</Heading>
        <p className="mt-3 max-w-xl text-ink/75">{build.summary}</p>
      </div>
    </article>
  );
}
