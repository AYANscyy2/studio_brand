import type { ScrollReaderPart as ScrollPart } from "@/components/motion";
import type { PRICING_PRESET } from "@/components/motion/presets";

type Preset = typeof PRICING_PRESET;

/** Hooks in the markup (components/pricing/Rolls.tsx). */
export const ROLL = {
  /** The rolls' box (RollsReader), with the screen-height probe inside. */
  section: "data-rolls-section",
  /** Set on it once the reader draws: the head script stops. */
  live: "data-rolls-live",
} as const;

/**
 * The /pricing motion, as in the approved design (desktop.html / phone.html:
 * rolls(), and later pads() and tilt()). Numbers from PRICING_PRESET.
 *
 * Self-contained on purpose: nothing from outside this function, not even a
 * helper, because the head script (first-frame.ts) inlines it with
 * toString() to draw the first frame before the page's code has loaded. One
 * copy of the maths for both. Keep to plain syntax (no spread, classes or
 * generators) so the build never adds a helper it would need.
 */
export function pricingEngine(P: Preset) {
  function cut(t: number, a: number, b: number) {
    return Math.max(0, Math.min(1, (t - a) / (b - a)));
  }

  /** Top of an element on the page; offsets, so a transform (the tag flight's zoom) doesn't change it. */
  function pageTop(el: HTMLElement) {
    let y = 0;
    for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) y += e.offsetTop;
    return y;
  }

  function shown(el: Element | null) {
    return el !== null && el.getClientRects().length > 0;
  }

  /** Rounded to 0.1 px, so the two halves of a cut move by exactly the same amount. */
  function tenth(n: number) {
    return Math.round(n * 10) / 10;
  }

  /**
   * soft(): each value follows its target a share of the way per 1/60 s
   * (dt > 0), then stops; straight there with dt = 0.
   */
  function follower() {
    const memory: Record<string, number> = {};
    let moving = false;
    return {
      begin() {
        moving = false;
      },
      go(key: string, target: number, settle: number, dt: number) {
        const now = key in memory ? memory[key] : target;
        const share = dt > 0 ? 1 - Math.pow(1 - P.soft.share, dt / P.soft.frame) : 1;
        const next = Math.abs(target - now) < settle ? target : now + (target - now) * share;
        if (next !== target) moving = true;
        memory[key] = next;
        return next;
      },
      moving() {
        return moving;
      },
    };
  }

  type Roll = {
    /** Outer box: clips, and moves up by the cloth still rolled. */
    cut: HTMLElement;
    /** Inner box: the cloth, moved down by the same amount, so it stays put. */
    cloth: HTMLElement;
    tube: HTMLElement;
    /** The phone's roll: its colours, and where each package's cloth starts. */
    colours: HTMLElement[];
    parts: number[];
    height: number;
    top: number;
    last: boolean;
  };

  /**
   * The rolls: as you scroll, each cloth is laid down to `at` of the screen
   * from its roll, which gets thinner as it runs out. Three rolls from
   * 1024px (Launch and Store end in a zigzag cut, Signature's never runs
   * out); one long roll below, which takes the colour of the cloth it's
   * laying down. Two boxes instead of clip-path: transforms only, no repaint.
   */
  function rolls(section: HTMLElement): ScrollPart {
    const soft = follower();
    let wide = true;
    let vh = 0;
    let items: Roll[] = [];

    function clear(el: HTMLElement) {
      el.querySelectorAll<HTMLElement>("[data-roll-cut], [data-roll-cloth], [data-roll-tube], [data-roll-colour]").forEach((e) => {
        e.style.transform = "";
        e.style.opacity = "";
        e.style.top = "";
      });
    }

    return {
      measure() {
        const probe = section.querySelector<HTMLElement>("[data-vh]");
        vh = probe ? probe.offsetHeight : window.innerHeight;
        const box = section.querySelector<HTMLElement>('[data-rolls="wide"]');
        const narrow = section.querySelector<HTMLElement>('[data-rolls="narrow"]');
        const on = shown(box) ? box : shown(narrow) ? narrow : null;
        if (wide !== (on === box)) clear(section);
        wide = on === box;
        items = [];
        if (!on) return;
        const lays = Array.from(on.querySelectorAll<HTMLElement>("[data-roll]"));
        lays.forEach((lay, i) => {
          const cutBox = lay.querySelector<HTMLElement>("[data-roll-cut]");
          const cloth = lay.querySelector<HTMLElement>("[data-roll-cloth]");
          const tube = lay.querySelector<HTMLElement>("[data-roll-tube]");
          if (!cutBox || !cloth || !tube) return;
          items.push({
            cut: cutBox,
            cloth,
            tube,
            colours: Array.from(tube.querySelectorAll<HTMLElement>("[data-roll-colour]")),
            parts: Array.from(cloth.querySelectorAll<HTMLElement>("[data-roll-part]")).map((part) => part.offsetTop),
            height: cloth.offsetHeight,
            top: pageTop(lay),
            last: i === lays.length - 1,
          });
        });
      },

      draw(scrollY, dt) {
        soft.begin();
        const W = P.rolls.wide;
        const N = P.rolls.narrow;
        items.forEach((roll, i) => {
          const top = roll.top - scrollY;
          const H = roll.height;
          const laid = wide
            ? soft.go("r" + i, Math.max(W.min, Math.min(roll.last ? H - W.keep : H, vh * W.at - top)), P.rolls.settle, dt)
            : soft.go("r", Math.max(N.min, Math.min(H - N.keep, vh * N.at - top)), P.rolls.settle, dt);
          const left = tenth(H - laid);
          const size = wide ? W.size[0] + left * W.size[1] : N.size[0] + left * N.size[1];
          roll.cut.style.transform = "translate3d(0," + -left + "px,0)";
          roll.cloth.style.transform = "translate3d(0," + left + "px,0)";
          roll.tube.style.top = "0";
          roll.tube.style.transform =
            "translate3d(0," + tenth(H - left - P.rolls.overlap) + "px,0) scaleY(" + (size / 100).toFixed(4) + ")";
          if (wide) roll.tube.style.opacity = roll.last ? "1" : String(cut(left, W.fade[0], W.fade[1]));
          else
            roll.colours.forEach((colour, j) => {
              colour.style.opacity = j === 0 || H - left > roll.parts[j] + N.colour ? "1" : "0";
            });
        });
        return soft.moving();
      },

      reset() {
        clear(section);
      },
    };
  }

  return { rolls };
}
