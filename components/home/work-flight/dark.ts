/**
 * A refresh in the middle of the home work flight: the browser puts the
 * scroll back before the flight's code has run, so the frame drawn on the
 * server would show the ivory title there. This inline script (placed right
 * after the flight's box, WorkFlight.tsx) marks <html> from the first frame,
 * and on each scroll until the engine is live:
 *
 *   data-flight-dark="cover"  the dark fills the screen: plain ink stage, no floating buttons
 *   data-flight-dark="under"  the next section is sliding up over it: plain ink stage
 *
 * (globals.css, "Work flight"). The engine sets FLIGHT_LIVE_ATTR when it
 * starts and clears the mark in the same frame as its first paint. Same
 * thresholds as engine.ts paint() and cover(). Not under reduced motion,
 * where the still layout shows.
 */
export const FLIGHT_DARK_ATTR = "data-flight-dark";
export const FLIGHT_LIVE_ATTR = "data-flight-live";

export const flightDarkScript = `(() => {
  try {
    if (!matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const root = document.documentElement;
    const box = document.querySelector("[data-f-box]");
    const sticky = box && box.querySelector("[data-f-sticky]");
    if (!sticky) return;
    let frame = 0;
    const set = () => {
      frame = 0;
      if (root.hasAttribute("${FLIGHT_LIVE_ATTR}")) return removeEventListener("scroll", schedule);
      const H = sticky.clientHeight;
      const r = box.getBoundingClientRect();
      const look = -r.top / H >= 0.98 && r.bottom > H ? (r.bottom > 1.9 * H ? "cover" : "under") : "";
      if (look) root.setAttribute("${FLIGHT_DARK_ATTR}", look);
      else root.removeAttribute("${FLIGHT_DARK_ATTR}");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(set);
    };
    set();
    addEventListener("scroll", schedule, { passive: true });
  } catch {}
})();`;
