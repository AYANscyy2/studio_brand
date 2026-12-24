import { PRICING_PRESET } from "@/components/motion/presets";
import { PARTS, pricingEngine } from "./engine";

/**
 * /pricing on a full load (a refresh, a link from outside): the server's
 * HTML has everything laid out flat (the rolls fully open, the pads one
 * under another), and the page's code takes a moment to arrive. Without
 * this, the page would show them flat and then snap to where the scroll
 * puts them.
 *
 * This head script (app/layout.tsx, beside the navbar's and the work
 * flight's) draws each part (PARTS) for the scroll the browser has put
 * back, from the first frame: each frame until the page has loaded, then on
 * each scroll, until that part's reader is live. It runs the same maths as
 * the readers: pricingEngine, inlined with toString(). A page without them
 * stops at load. Not when the page is laid out flat (PRICING_PRESET.query).
 *
 * A client-side visit (the menu, the tag flight, Back) doesn't need it: the
 * readers draw before that page's first paint.
 */
export const pricingFirstFrameScript = `(() => {
  try {
    if (!matchMedia(${JSON.stringify(PRICING_PRESET.query)}).matches) return;
    const engine = (${pricingEngine.toString()})(${JSON.stringify(PRICING_PRESET)});
    const parts = ${JSON.stringify(Object.entries(PARTS).map(([name, attrs]) => ({ name, ...attrs })))};
    let frame = 0;
    let loaded = false;
    const stop = () => {
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
    const draw = () => {
      frame = 0;
      let mine = false;
      parts.forEach((part) => {
        if (part.done) return;
        part.el = part.el || document.querySelector("[" + part.section + "]");
        if (!part.el) {
          if (loaded) part.done = true;
          else mine = true;
          return;
        }
        if (part.el.hasAttribute(part.live) || !part.el.isConnected) {
          part.done = true;
          return;
        }
        const drawn = engine[part.name](part.el);
        drawn.measure();
        drawn.draw(scrollY, 0);
        mine = true;
      });
      if (!mine) return stop();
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
