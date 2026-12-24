import { PRICING_PRESET } from "@/components/motion/presets";
import { pricingEngine, ROLL } from "./engine";

/**
 * /pricing on a full load (a refresh, a link from outside): the server's
 * HTML has the rolls fully open, and the page's code takes a moment to
 * arrive. Without this, the rolls would show open and then snap to where
 * the scroll puts them.
 *
 * This head script (app/layout.tsx, beside the navbar's and the work
 * flight's) draws them for the scroll the browser has put back, from the
 * first frame: each frame until the page has loaded, then on each scroll,
 * until the reader is live (ROLL.live). It runs the same maths as the
 * reader: pricingEngine, inlined with toString(). A page without the rolls
 * stops at load. Not when the page is laid out flat (PRICING_PRESET.query).
 *
 * A client-side visit (the menu, the tag flight, Back) doesn't need it: the
 * reader draws before that page's first paint.
 */
export const pricingFirstFrameScript = `(() => {
  try {
    if (!matchMedia(${JSON.stringify(PRICING_PRESET.query)}).matches) return;
    const engine = (${pricingEngine.toString()})(${JSON.stringify(PRICING_PRESET)});
    let section = null;
    let frame = 0;
    let loaded = false;
    const stop = () => {
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
    const draw = () => {
      frame = 0;
      section = section || document.querySelector("[${ROLL.section}]");
      if (!section) {
        if (loaded) stop();
        else schedule();
        return;
      }
      if (section.hasAttribute("${ROLL.live}") || !section.isConnected) return stop();
      const rolls = engine.rolls(section);
      rolls.measure();
      rolls.draw(scrollY, 0);
      if (!loaded) schedule();
    };
    function schedule() {
      frame = frame || requestAnimationFrame(draw);
    }
    schedule();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    addEventListener("load", () => {
      loaded = true;
      schedule();
    }, { once: true });
  } catch {}
})();`;
