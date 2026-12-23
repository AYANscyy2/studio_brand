"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Fragment, type MouseEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { buttonClasses } from "@/components/Button";
import type { FlightImage, WorkFlightProject, WorkFlightText, WorkRing, WorkWall } from "@/content/site";
import { cn } from "@/lib/utils";
import { SPECS, type FlightLayout } from "./layout";

type PictureProps = {
  image: FlightImage;
  /** Below 900px wide. */
  small?: FlightImage;
  /** Load group (engine.ts load()): nothing loads until the flight asks for it. */
  group: string;
  alt?: string;
  webpOnly?: boolean;
  className?: string;
};

/** AVIF first, WebP as fallback. No src until the flight loads its group. */
function FlightPicture({ image, small, group, alt = "", webpOnly, className }: PictureProps) {
  return (
    <picture>
      {small && (
        <>
          <source media="(width < 900px)" type="image/avif" data-srcset={`${small.src}.avif`} width={small.width} height={small.height} />
          <source media="(width < 900px)" type="image/webp" data-srcset={`${small.src}.webp`} width={small.width} height={small.height} />
        </>
      )}
      {!webpOnly && <source type="image/avif" data-srcset={`${image.src}.avif`} />}
      <img
        data-src={`${image.src}.webp`}
        data-f-load={group}
        alt={alt}
        width={image.width}
        height={image.height}
        decoding="async"
        draggable={false}
        className={className}
      />
    </picture>
  );
}

/** "See all" / "work": the last word on its own line. */
function DotLabel({ text }: { text: WorkFlightText }) {
  const words = text.end.button.split(" ");
  return (
    <>
      {words.slice(0, -1).join(" ")}
      <br />
      {words[words.length - 1]}
    </>
  );
}

export type StageProps = {
  layout: FlightLayout;
  projects: WorkFlightProject[];
  wall: WorkWall;
  ring: WorkRing;
  text: WorkFlightText;
  /** The round window's layer, for the engine. */
  overlayRef: RefObject<HTMLDivElement | null>;
  onOpen: (event: MouseEvent<HTMLAnchorElement>) => void;
  hover: (on: boolean) => () => void;
};

/**
 * What flies: the pieces of one layout, the wall, the words and the button,
 * rendered into the ink stage once the section is near (FlightControl), so
 * none of it is in the page's first load. Moved by ./engine.ts.
 */
export default function Stage({ layout, projects, wall, ring, text, overlayRef, onOpen, hover }: StageProps) {
  const phone = layout === "phone";

  return (
    <>
      {projects.map((project, i) => (
        <Fragment key={project.name}>
          <div data-f-win className="flight-mid invisible aspect-[1.6]" style={{ zIndex: 20 - i * 3 }}>
            <div
              data-f-halo
              aria-hidden="true"
              className={cn(
                "flight-halo invisible absolute",
                phone ? "-mt-[230px] -ml-[410px] h-[460px] w-[820px]" : "-mt-[380px] -ml-[850px] h-[760px] w-[1700px]",
              )}
            />
            <div
              className={cn(
                "absolute inset-0 overflow-hidden bg-ink shadow-[0_28px_60px_rgb(0_0_0/0.5)]",
                phone ? "rounded-xl" : "rounded-[18px]",
              )}
            >
              <div data-f-roll>
                <FlightPicture
                  image={project.home}
                  small={project.homeSmall}
                  group={String(i)}
                  alt={`${project.name}’s website on a computer`}
                  className="block aspect-[1.6] h-auto w-full object-cover object-top"
                />
                {project.second && (
                  <FlightPicture
                    image={project.second}
                    group={String(i)}
                    className="block aspect-[1.6] h-auto w-full object-cover object-top"
                  />
                )}
              </div>
            </div>
          </div>
          <div
            data-f-phone
            className={cn(
              "flight-mid invisible box-border bg-bezel shadow-[0_22px_50px_rgb(0_0_0/0.7)]",
              phone ? "rounded-[28px] p-[5px]" : "rounded-[34px] p-[7px]",
            )}
            style={{ zIndex: 21 - i * 3 }}
          >
            <div className={cn("size-full overflow-hidden", phone ? "rounded-[23px]" : "rounded-[28px]")}>
              <FlightPicture
                image={project.phone}
                group={String(i)}
                alt={`${project.name}’s website on a phone`}
                className="block size-full object-cover object-top"
              />
            </div>
          </div>
          {project.pieces[layout].map((piece, j) => (
            <div
              key={j}
              data-f-bit={i}
              aria-hidden="true"
              className="flight-mid invisible overflow-hidden"
              style={{ zIndex: 21 - i * 3, width: piece.width, height: piece.height, borderRadius: piece.corner }}
            >
              <FlightPicture image={piece.image} group={String(i)} className="block size-full object-cover object-top" />
            </div>
          ))}
        </Fragment>
      ))}

      {/* The wall: columns of posters, bent softly round you. Perspective on the wall, each column moved on its own. */}
      <div data-f-wallbox aria-hidden="true" className="flight-wallbox pointer-events-none invisible absolute inset-0 z-2">
        <div data-f-wall className="flight-wall">
          {wall[layout].columns.map((column, j) => (
            <div key={j} data-f-col className="flight-col">
              <div
                className={cn("flight-track", j % 2 === 1 && "flight-track-down")}
                style={{ animationDuration: `${SPECS[layout].columnSeconds[j]}s` }}
              >
                {/* Twice over, so the drift loops seamlessly. */}
                {[...column, ...column].map((poster, k) => (
                  <div key={k} data-f-poster className="flight-poster opacity-0">
                    <FlightPicture image={poster.wine} group="wine" />
                    <FlightPicture image={poster.real} group="real" className="flight-real" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div
        data-f-night
        aria-hidden="true"
        className="flight-night pointer-events-none invisible absolute top-[47%] left-1/2 z-3 -mt-[1500px] -ml-[1500px] size-[3000px] will-change-transform"
      />
      <div
        data-f-floor
        aria-hidden="true"
        className={cn("flight-floor pointer-events-none absolute inset-x-0 bottom-0 z-4 opacity-0", phone ? "h-[52%]" : "h-[46%]")}
      />
      {wall[layout].passing.map((pass, j) => (
        <div
          key={j}
          data-f-pass
          aria-hidden="true"
          className="flight-mid invisible z-12 overflow-hidden rounded-[14px]"
          style={{ width: pass.width, height: Math.round((pass.width * 4) / 3) }}
        >
          <FlightPicture image={pass.poster.wine} group="wine" className="block size-full object-cover object-top" />
        </div>
      ))}
      <div
        data-f-ring
        aria-hidden="true"
        className="flight-mid flight-ring pointer-events-none invisible z-44 -mt-[320px] -ml-[320px] size-[640px]"
      >
        <FlightPicture image={ring} group="wine" webpOnly className="flight-turn block size-full" />
      </div>

      {/* The words: the projects, then the end. Each shows only at its stop. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-40">
        <ul>
          {projects.map((project) => (
            <li
              key={project.name}
              data-f-say
              className={cn(
                "invisible absolute",
                phone ? "inset-0" : "inset-y-0 flex flex-col items-start justify-center",
              )}
            >
              <h3
                className={cn(
                  "font-display font-semibold tracking-[-0.045em]",
                  phone ? "absolute m-0 leading-none" : "-ml-[0.04em] text-[min(4.9vw,88px)] leading-[0.98]",
                )}
              >
                {project.name}
              </h3>
              <p className={cn("text-ivory/90", phone ? "absolute text-[15px]" : "mt-[22px] max-w-[300px] text-[17px]", "leading-[1.45]")}>
                {project.line}
              </p>
              {project.href && (
                <Link
                  href={project.href}
                  tabIndex={-1}
                  className={buttonClasses({
                    tone: "ivory",
                    className: cn(
                      // data-focus: the list's link for it has the focus.
                      "pointer-events-auto data-focus:outline-2 data-focus:outline-offset-4 data-focus:outline-ivory",
                      phone ? "absolute right-5 bottom-7 left-5 h-[52px] text-base" : "mt-[30px] h-[54px] px-7 text-[17px]",
                    ),
                  })}
                >
                  {text.button}
                </Link>
              )}
            </li>
          ))}
        </ul>
        <div
          data-f-end
          className={cn(
            "invisible absolute",
            phone
              ? "right-5 bottom-9 left-5"
              : "right-[max(32px,4.4vw)] bottom-[max(36px,4.6svh)] left-[max(32px,4.4vw)] flex items-end justify-between gap-10",
          )}
        >
          <h3
            className={cn(
              // One line, as designed: on phones it can run a few px into the side margin.
              "font-display font-semibold tracking-[-0.045em] whitespace-nowrap",
              phone ? "text-[min(11vw,52px)]" : "text-[64px]",
              // After the size: cn() drops a line height that comes before a font size.
              "leading-none",
            )}
          >
            {text.end.title}
          </h3>
          <p className={cn("text-ivory/90", phone ? "mt-3 max-w-[270px] text-base" : "max-w-[300px] text-[17px]", "leading-[1.45]")}>
            {text.end.line}
          </p>
        </div>
      </div>

      {/* The button: a wine moon in front of the wall. Its link for the keyboard is in the list above. */}
      <Link
        href={text.end.href}
        prefetch={false}
        tabIndex={-1}
        aria-hidden="true"
        data-f-dot
        data-cursor-plain
        onClick={onOpen}
        onPointerEnter={hover(true)}
        onPointerLeave={hover(false)}
        className="flight-mid flight-dot group invisible z-45 box-border flex size-[212px] items-center justify-center rounded-full text-center font-display text-[30px] leading-[1.02] font-semibold tracking-[-0.03em] text-ivory data-focus:outline-2 data-focus:outline-offset-[14px] data-focus:outline-ivory"
      >
        <span data-f-label className="relative flex flex-col items-center gap-3">
          <span>
            <DotLabel text={text} />
          </span>
          <ArrowRight
            aria-hidden="true"
            strokeWidth={2}
            className="size-[26px] transition-transform duration-400 ease-kinetic group-hover:translate-x-1.5"
          />
        </span>
      </Link>

      {/* The round window onto ink, over everything (navbar too): a portal on <body>. */}
      {createPortal(
        <div ref={overlayRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-60">
          <div data-f-disc className="flight-disc invisible absolute top-0 left-0 size-[400px] rounded-full will-change-transform" />
          <div data-f-window className="pointer-events-auto invisible absolute inset-0 touch-none bg-ink" />
        </div>,
        document.body,
      )}
    </>
  );
}
