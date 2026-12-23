import type { ReactNode } from "react";
import { workFlightText } from "@/content/site";
import { WorkFlight } from "./WorkFlight";
import { WorkStill } from "./WorkStill";

/**
 * "Sites we've built": the work flight (JavaScript on, motion allowed) or
 * the still layout, chosen in CSS (the `flight:` variant) so nothing jumps
 * on load. The h2 is the title in the still layout; in the flight it's for
 * screen readers (the title you see flies away).
 */
export function Work() {
  return (
    // id="work": /about links to /#work.
    <section id="work" aria-labelledby="work-title" className="relative flight:z-1">
      <h2
        id="work-title"
        className="px-5 py-16 text-center text-[min(23vw,112px)] leading-[0.94] tracking-[-0.05em] md:py-24 md:text-[min(150px,10.4vw)] md:leading-none flight:sr-only"
      >
        {workFlightText.title}
      </h2>
      <WorkFlight />
      <WorkStill />
    </section>
  );
}

/**
 * The section after the work flight: it starts one screen early and slides
 * up over the dark stage, with rounded top corners. Without the flight it's
 * a plain wrapper. Its inside is the section's own.
 */
export function AfterWork({ children }: { children: ReactNode }) {
  return (
    <div className="flight:relative flight:z-2 flight:-mt-[100svh] flight:overflow-clip flight:rounded-t-[28px] flight:bg-ivory flight-wide:rounded-t-[40px]">
      {children}
    </div>
  );
}
