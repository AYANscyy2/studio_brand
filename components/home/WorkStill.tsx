import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonClasses } from "@/components/Button";
import { Container } from "@/components/Container";
import { workFlight, workFlightText, workWall, type FlightImage, type WallPoster } from "@/content/site";
import { cn } from "@/lib/utils";

const TEXT = workFlightText;

/** AVIF first, WebP as fallback, loaded as it nears the screen. */
function Picture({ image, small, alt = "", className }: { image: FlightImage; small?: FlightImage; alt?: string; className?: string }) {
  return (
    <picture>
      {small && (
        <>
          <source media="(width < 900px)" type="image/avif" srcSet={`${small.src}.avif`} width={small.width} height={small.height} />
          <source media="(width < 900px)" type="image/webp" srcSet={`${small.src}.webp`} width={small.width} height={small.height} />
        </>
      )}
      <source type="image/avif" srcSet={`${image.src}.avif`} />
      <img
        src={`${image.src}.webp`}
        alt={alt}
        width={image.width}
        height={image.height}
        loading="lazy"
        decoding="async"
        className={className}
      />
    </picture>
  );
}

/** Rows of posters, read across the columns (the wall's own order). */
function rows(columns: WallPoster[][], count: number) {
  return Array.from({ length: count }, (_, r) => columns.map((column) => column[r % column.length])).flat();
}

/**
 * The work section without motion (reduced motion, or JavaScript off): the
 * title (Work.tsx) on ivory, then on ink the projects one under another,
 * each with its desktop and phone together, its name, line and button,
 * then a still wall of posters with the button. Hidden while the flight
 * runs (`flight:hidden`), so none of its images load then.
 */
export function WorkStill() {
  return (
    <div className="flight:hidden">
      <div className="overflow-clip bg-ink pt-16 text-ivory md:pt-24">
        <Container>
          <ul className="flex flex-col gap-20 md:gap-28">
            {workFlight.map((project, i) => {
              const flip = i % 2 === 1;
              return (
                <li
                  key={project.name}
                  className={cn(
                    "grid items-center gap-10 md:gap-14 lg:gap-20",
                    flip ? "md:grid-cols-[minmax(0,12fr)_minmax(0,5fr)]" : "md:grid-cols-[minmax(0,5fr)_minmax(0,12fr)]",
                  )}
                >
                  <div className={cn("md:row-start-1", flip ? "md:col-start-2" : "md:col-start-1")}>
                    <h3 className="text-[clamp(2.5rem,4.9vw,5.5rem)] leading-[0.98] tracking-[-0.045em]">{project.name}</h3>
                    <p className="mt-5 max-w-[300px] text-[17px] leading-[1.45] text-ivory/90">{project.line}</p>
                    {project.href && (
                      <Link href={project.href} className={buttonClasses({ tone: "ivory", className: "mt-8 h-[54px] px-7 text-[17px]" })}>
                        {TEXT.button}
                      </Link>
                    )}
                  </div>

                  {/* The desktop and phone together, one warm light behind them. */}
                  <div className={cn("relative order-first pb-[10%] md:order-none md:row-start-1", flip ? "md:col-start-1" : "md:col-start-2")}>
                    <div
                      aria-hidden="true"
                      className="flight-halo pointer-events-none absolute top-0 left-1/2 h-[460px] w-[820px] -translate-x-1/2 -translate-y-1/2 md:h-[760px] md:w-[1700px]"
                    />
                    <div className={cn("relative w-[86%] overflow-hidden rounded-xl bg-ink shadow-[0_28px_60px_rgb(0_0_0/0.5)] md:rounded-[18px]", flip && "ml-auto")}>
                      <Picture
                        image={project.home}
                        small={project.homeSmall}
                        alt={`${project.name}’s website on a computer`}
                        className="block aspect-[1.6] h-auto w-full object-cover object-top"
                      />
                    </div>
                    <div
                      className={cn(
                        "absolute bottom-0 w-[26%] rounded-[22px] bg-bezel p-[4px] shadow-[0_22px_50px_rgb(0_0_0/0.7)] md:rounded-[34px] md:p-[7px]",
                        flip ? "left-0" : "right-0",
                      )}
                    >
                      <div className="aspect-[1/2.05] overflow-hidden rounded-[18px] md:rounded-[28px]">
                        <Picture
                          image={project.phone}
                          alt={`${project.name}’s website on a phone`}
                          className="block size-full object-cover object-top"
                        />
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Container>

        {/* A still wall of posters, the button in the middle. */}
        <div className="relative mt-20 md:mt-28">
          <div aria-hidden="true" className="grid grid-cols-3 gap-3 md:hidden">
            {rows(workWall.phone.columns, 3).map((poster, k) => (
              <Poster key={k} poster={poster} />
            ))}
          </div>
          <div aria-hidden="true" className="hidden grid-cols-7 gap-4 md:grid">
            {rows(workWall.desktop.columns, 2).map((poster, k) => (
              <Poster key={k} poster={poster} />
            ))}
          </div>
          <div aria-hidden="true" className="flight-still-night pointer-events-none absolute inset-0" />
          <div aria-hidden="true" className="flight-floor pointer-events-none absolute inset-x-0 bottom-0 h-[52%] md:h-[46%]" />

          <Link
            href={TEXT.end.href}
            className="flight-dot group absolute top-[42%] left-1/2 flex size-[170px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-center font-display text-2xl leading-[1.02] font-semibold tracking-[-0.03em] text-ivory focus-visible:outline-2 focus-visible:outline-offset-[14px] focus-visible:outline-ivory md:size-[212px] md:text-[30px]"
          >
            <span className="flex flex-col items-center gap-3">
              {TEXT.end.button}
              <ArrowRight aria-hidden="true" strokeWidth={2} className="size-[26px] transition-transform duration-400 ease-kinetic group-hover:translate-x-1.5" />
            </span>
          </Link>

          <Container className="absolute inset-x-0 bottom-8 md:bottom-10 md:flex md:items-end md:justify-between md:gap-10">
            <h3 className="text-[min(11vw,52px)] leading-none tracking-[-0.045em] md:text-[64px]">{TEXT.end.title}</h3>
            <p className="mt-3 max-w-[300px] text-base leading-[1.45] text-ivory/90 md:mt-0 md:text-[17px]">{TEXT.end.line}</p>
          </Container>
        </div>
      </div>
    </div>
  );
}

function Poster({ poster }: { poster: WallPoster }) {
  return (
    <div className="aspect-[3/4] overflow-hidden rounded-[14px] bg-poster">
      <Picture image={poster.wine} className="block size-full object-cover" />
    </div>
  );
}
