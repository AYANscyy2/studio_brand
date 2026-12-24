"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLenis } from "lenis/react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { WORK_FLIGHT_PRESET as P } from "@/components/motion/presets";
import type { WorkFlightProject, WorkFlightText, WorkRing, WorkWall } from "@/content/site";
import { watchFlightDark } from "./dark";
import type { Flight } from "./engine";
import type { FlightLayout } from "./layout";
import type { StageProps } from "./Stage";

function subscribe(onChange: () => void) {
  const queries = [P.query, P.phoneQuery].map((q) => window.matchMedia(q));
  queries.forEach((mql) => mql.addEventListener("change", onChange));
  return () => queries.forEach((mql) => mql.removeEventListener("change", onChange));
}

function currentLayout(): FlightLayout | null {
  if (!window.matchMedia(P.query).matches) return null;
  return window.matchMedia(P.phoneQuery).matches ? "phone" : "desktop";
}

/** Which flight to render: none on the server, during hydration, or without motion (the still layout shows). */
function useFlightLayout(): FlightLayout | null {
  return useSyncExternalStore(subscribe, currentLayout, () => null);
}

type Loaded = { Stage: ComponentType<StageProps>; Flight: typeof Flight };

type FlightControlProps = {
  projects: WorkFlightProject[];
  wall: WorkWall;
  ring: WorkRing;
  text: WorkFlightText;
};

/**
 * The part of the work flight that is in the page's first load: the links
 * (skip, the list for assistive tech and the keyboard, "See all work") and a
 * watch on the section. About 1.5 screens before it, the stage's pieces
 * (./Stage.tsx) and the engine (./engine.ts) load, the stage renders into
 * the frame WorkFlight.tsx drew, and the engine starts.
 */
export function FlightControl({ projects, wall, ring, text }: FlightControlProps) {
  const layout = useFlightLayout();
  const skipRef = useRef<HTMLAnchorElement>(null);
  const wallRef = useRef<HTMLAnchorElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Flight | null>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const router = useRouter();
  const lenis = useLenis();
  const lenisRef = useRef(lenis);

  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  // Back to the home page from another page: plain ink and no floating
  // buttons from the first frame if the scroll comes back mid-flight, until
  // the engine is live (./dark.ts; on a full load the head script does it).
  useLayoutEffect(() => {
    const box = skipRef.current?.parentElement?.querySelector<HTMLElement>("[data-f-box]");
    const sticky = box?.querySelector<HTMLElement>("[data-f-sticky]");
    if (!box || !sticky || !window.matchMedia(P.query).matches) return;
    return watchFlightDark(box, sticky);
  }, []);

  // The stage and the engine once the section is ~1.5 screens away.
  useEffect(() => {
    const root = skipRef.current?.parentElement;
    const box = root?.querySelector("[data-f-box]");
    if (!layout || loaded || !root || !box) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void Promise.all([import("./Stage"), import("./engine")]).then(([stage, engine]) => {
          if (cancelled) return;
          setSlot(root.querySelector<HTMLElement>("[data-f-slot]"));
          setLoaded({ Stage: stage.default, Flight: engine.Flight });
        });
      },
      { rootMargin: `0px 0px ${P.loadAhead * 100}% 0px` },
    );
    observer.observe(box);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [layout, loaded]);

  // The engine, once the stage of this layout is in the page (a rotation renders the other one).
  useEffect(() => {
    const root = skipRef.current?.parentElement;
    const overlay = overlayRef.current;
    if (!layout || !loaded || !root || !overlay) return;
    const engine = new loaded.Flight({
      layout,
      root,
      overlay,
      projects,
      passing: wall[layout].passing,
      lenis: () => lenisRef.current,
      onWall: () => router.prefetch(text.end.href),
      onOpened: () => router.push(text.end.href),
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [layout, loaded, projects, wall, text, router]);

  const onOpen = (event: MouseEvent<HTMLAnchorElement>) => {
    // Ctrl/cmd, shift, alt and middle clicks open a new tab or window as usual.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const engine = engineRef.current;
    if (!engine) return;
    event.preventDefault();
    engine.open();
  };

  const onSkip = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!engineRef.current) return;
    event.preventDefault();
    // Focusing the list's "See all work" flies to the wall (focusOn below).
    wallRef.current?.focus();
  };

  const hover = (on: boolean) => () => engineRef.current?.hover(on);
  // The list's links: focus flies to that project (or the wall) and rings its button on screen.
  const focusOn = (target: number | "wall", on: boolean) => () => engineRef.current?.focusOn(target, on);

  const { Stage } = loaded ?? {};

  return (
    <>
      <a
        ref={skipRef}
        href="#work-wall"
        onClick={onSkip}
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-60 focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-ivory focus:outline-2 focus:outline-offset-4 focus:outline-wine-light"
      >
        {text.skip}
      </a>

      {/* What assistive tech and the keyboard use: the projects, then "See all work". The flight's
          own words and button are their picture (aria-hidden); focusing a link here flies there
          and rings the button on screen. */}
      <ul className="sr-only">
        {projects.map((project, i) => (
          <li key={project.name}>
            <h3>{project.name}</h3>
            <p>{project.line}</p>
            {project.href && (
              <Link href={project.href} onFocus={focusOn(i, true)} onBlur={focusOn(i, false)}>
                {text.button}: {project.name}
              </Link>
            )}
          </li>
        ))}
      </ul>
      <p className="sr-only">
        {text.end.title} {text.end.line}
      </p>
      <Link
        ref={wallRef}
        href={text.end.href}
        prefetch={false}
        id="work-wall"
        onClick={onOpen}
        onFocus={focusOn("wall", true)}
        onBlur={focusOn("wall", false)}
        className="sr-only"
      >
        {text.end.button}
      </Link>

      {layout &&
        Stage &&
        slot &&
        createPortal(
          <Stage
            key={layout}
            layout={layout}
            projects={projects}
            wall={wall}
            ring={ring}
            text={text}
            overlayRef={overlayRef}
            onOpen={onOpen}
            hover={hover}
          />,
          slot,
        )}
    </>
  );
}
