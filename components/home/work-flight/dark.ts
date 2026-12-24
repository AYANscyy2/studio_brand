/**
 * A refresh in the middle of the home work flight: the browser puts the
 * scroll back before the flight's code has run, so the frame drawn on the
 * server would show the ivory title there. This head script (app/layout.tsx,
 * beside the navbar's) marks <html> from the first frame, and on each scroll
 * until the engine is live:
 *
 *   data-flight-dark="cover"  the dark fills the screen: plain ink stage, no floating buttons
 *   data-flight-dark="under"  the next section is sliding up over it: plain ink stage
 *
 * (globals.css, "Work flight"). It looks for the flight's box each frame
 * until the page has loaded; a page without one stops there. The engine sets
 * FLIGHT_LIVE_ATTR when it starts and clears the mark in the same frame as
 * its first paint. Same thresholds as engine.ts paint() and cover(). Not
 * under reduced motion, where the still layout shows.
 *
 * In <head>, not after the box in WorkFlight.tsx: a <script> in a component
 * is built again on the client when you come back to the home page, and
 * React warns about it (it never runs there anyway).
 */
export const FLIGHT_DARK_ATTR = "data-flight-dark";
export const FLIGHT_LIVE_ATTR = "data-flight-live";

export const flightDarkHeadScript = `(() => {
  try {
    if (!matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const root = document.documentElement;
    let box = null;
    let sticky = null;
    let frame = 0;
    let loaded = false;
    const stop = () => removeEventListener("scroll", schedule);
    const set = () => {
      frame = 0;
      if (root.hasAttribute("${FLIGHT_LIVE_ATTR}")) return stop();
      if (!sticky) {
        box = document.querySelector("[data-f-box]");
        sticky = box && box.querySelector("[data-f-sticky]");
        if (!sticky) return loaded ? stop() : schedule();
      }
      if (!box.isConnected) {
        root.removeAttribute("${FLIGHT_DARK_ATTR}");
        return stop();
      }
      const H = sticky.clientHeight;
      const r = box.getBoundingClientRect();
      const look = -r.top / H >= 0.98 && r.bottom > H ? (r.bottom > 1.9 * H ? "cover" : "under") : "";
      if (look) root.setAttribute("${FLIGHT_DARK_ATTR}", look);
      else root.removeAttribute("${FLIGHT_DARK_ATTR}");
    };
    const schedule = () => {
      frame = frame || requestAnimationFrame(set);
    };
    schedule();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("load", () => {
      loaded = true;
      schedule();
    }, { once: true });
  } catch {}
})();`;
