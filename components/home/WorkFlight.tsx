import { Fragment } from "react";
import { workFlight, workFlightText, workRing, workWall } from "@/content/site";
import { flightDarkScript } from "./work-flight/dark";
import { FlightControl } from "./work-flight/FlightControl";
import { flightPath } from "./work-flight/layout";

/** The tall box's height in screens, for each layout (the CSS picks one before any code runs). */
const LENGTH = {
  desktop: flightPath("desktop", workFlight).length.toFixed(2),
  phone: flightPath("phone", workFlight).length.toFixed(2),
};

/** "Sites" "we’ve" "built.": one line on desktop, three on phones (the <br>s show only there). */
function Title() {
  const words = workFlightText.title.split(" ");
  return words.map((word, i) => (
    <Fragment key={word}>
      {i > 0 && (
        <>
          {" "}
          <br className="flight-wide:hidden" />
        </>
      )}
      {word}
    </Fragment>
  ));
}

/**
 * The home "Sites we've built": a scroll flight through our work (motion
 * in ./work-flight/engine.ts, numbers in ./work-flight/layout.ts).
 *
 * A tall box with one CSS-sticky stage: ivory with the title, and the ink
 * stage on top, cut to the dot of the "i" with clip-path. The next section
 * (AfterWork in Work.tsx) slides up over the end. This frame is drawn on the
 * server, so the box's height and the title's look are right before any code
 * runs; FlightControl brings in the stage's pieces and the engine when the
 * section is near, so none of that is in the page's first load.
 *
 * Shown only with JavaScript and motion allowed (the `flight:` variant);
 * otherwise <WorkStill> shows. The stage's layers are 100lvh tall but laid
 * out on 100svh, so the dark carries on under a phone's hidden address bar.
 */
export function WorkFlight() {
  return (
    <div className="hidden flight:block">
      <FlightControl projects={workFlight} wall={workWall} ring={workRing} text={workFlightText} />

      <div
        data-f-box
        className="relative h-[calc(var(--flight-len-phone)*100svh)] flight-wide:h-[calc(var(--flight-len-desktop)*100svh)]"
        style={{ "--flight-len-desktop": LENGTH.desktop, "--flight-len-phone": LENGTH.phone } as React.CSSProperties}
      >
        <div data-f-sticky className="sticky top-0 h-svh">
          {/* Ivory, with the title. */}
          <div className="absolute inset-x-0 top-0 h-lvh overflow-hidden bg-ivory">
            <div className="relative h-svh">
              <div
                data-f-title
                aria-hidden="true"
                className="flight-title text-center font-display text-[min(23vw,112px)] leading-[0.94] font-semibold tracking-[-0.05em] text-ink flight-wide:text-[min(150px,10.4vw)] flight-wide:leading-none flight-wide:whitespace-nowrap"
              >
                <Title />
              </div>
            </div>
          </div>

          {/* The ink stage, cut to the dot until it fills the screen. Its pieces arrive with the code (./work-flight/Stage.tsx). */}
          <div data-f-stage className="invisible absolute inset-x-0 top-0 h-lvh overflow-hidden bg-ink text-ivory">
            <div data-f-slot className="relative h-svh" />
          </div>
        </div>
      </div>
      {/* A refresh mid-flight: plain ink from the first frame, until the engine takes over (./work-flight/dark.ts). */}
      <script dangerouslySetInnerHTML={{ __html: flightDarkScript }} />
    </div>
  );
}
