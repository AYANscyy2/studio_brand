import type { ScrollReaderPart as ScrollPart } from "@/components/motion";
import type { PRICING_PRESET } from "@/components/motion/presets";

type Preset = typeof PRICING_PRESET;

/**
 * The parts of /pricing that move with the scroll, each in its own box
 * (PricingReader) with a screen-height probe ([data-vh]) inside. `section`
 * marks the box; `live` is set on it once its reader draws, and the head
 * script stops.
 */
export const PARTS = {
  /** The rolls (Rolls.tsx). */
  rolls: { section: "data-rolls-section", live: "data-rolls-live" },
  /**
   * The pads (Pads.tsx). The engine also sets data-pads-on while it lays
   * them out on screen (globals.css keys the pinned layout on it).
   */
  pads: { section: "data-pads-section", live: "data-pads-live" },
  /**
   * The quote (Quote.tsx). The engine also sets data-quote-on while it
   * draws it (the paper held beside the choices, the phone's bar).
   */
  quote: { section: "data-quote-section", live: "data-quote-live" },
} as const;

export type PartName = keyof typeof PARTS;

/**
 * The /pricing motion, as in the approved design (desktop.html / phone.html:
 * rolls(), pads() and tilt()). Numbers from PRICING_PRESET.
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

  type Row = { question: HTMLElement | null; sheets: HTMLElement[] };

  /**
   * The pads: one question at a time over three pads, held on screen
   * (CSS sticky) while you scroll. Each sheet lets go at the right, swings,
   * then drops, pad after pad, showing the next answers underneath; the
   * question goes up as its sheets go and the next rises in. Scrolling back
   * puts them on again. The pages left under each pad thin out as you go.
   * Their sizes are CSS; data-pads-on switches it to this layout (without it,
   * all laid out flat: so a page whose code never ran still reads).
   */
  function pads(section: HTMLElement): ScrollPart {
    const soft = follower();
    let wide = true;
    let vh = 0;
    let top = 0;
    let rows: Row[] = [];
    let under: HTMLElement[][] = [];

    function clear() {
      section.querySelectorAll<HTMLElement>("[data-pad-q], [data-pad-sheet], [data-pad-under] i").forEach((e) => {
        e.style.transform = "";
        e.style.opacity = "";
      });
    }

    return {
      measure() {
        section.setAttribute("data-pads-on", "");
        const probe = section.querySelector<HTMLElement>("[data-vh]");
        vh = probe ? probe.offsetHeight : window.innerHeight;
        wide = window.matchMedia(P.wideQuery).matches;
        top = pageTop(section);
        rows = Array.from(section.querySelectorAll<HTMLElement>("[data-pad-row]")).map((row) => ({
          question: row.querySelector<HTMLElement>("[data-pad-q]"),
          sheets: Array.from(row.querySelectorAll<HTMLElement>("[data-pad-sheet]")),
        }));
        under = Array.from(section.querySelectorAll<HTMLElement>("[data-pad-under]")).map((pad) =>
          Array.from(pad.querySelectorAll<HTMLElement>("i")),
        );
      },

      draw(scrollY, dt) {
        soft.begin();
        const D = P.pads;
        const Q = D.question;
        const S = D.sheet;
        const n = rows.length;
        if (n === 0 || vh === 0) return false;
        const s = soft.go("s", Math.max(0, Math.min(n - 1, (scrollY - top) / (vh * D.step) - D.lead)), D.settle, dt);
        const swing = wide ? S.swing.wide : S.swing.narrow;
        rows.forEach((row, i) => {
          const rise = i ? cut(s, i - Q.in[0], i - Q.in[1]) : 1;
          const go = i === n - 1 ? 0 : cut(s, i + Q.out[0], i + Q.out[1]);
          row.sheets.forEach((sheet, c) => {
            const from = i + S.start + c * S.stagger;
            const t = i === n - 1 ? 0 : cut(s, from, from + S.length);
            const peel = Math.min(1, t / S.peel);
            const fall = Math.max(0, (t - S.fall) / (1 - S.fall));
            const f = fall * fall;
            sheet.style.transform =
              "translate3d(" + (-S.drift * f).toFixed(1) + "px," + (f * vh * S.drop).toFixed(1) + "px,0) rotate(" +
              (peel * swing + f * (S.turn[0] + c * S.turn[1])).toFixed(2) + "deg)";
            // Gone, or still far under: opacity, not visibility, so nothing is re-laid out.
            sheet.style.opacity = t >= 1 || i > s + D.ahead ? "0" : "1";
          });
          if (row.question) {
            row.question.style.opacity = String(rise * (1 - go));
            row.question.style.transform = "translate3d(0," + ((1 - rise) * Q.rise - go * Q.rise).toFixed(1) + "px,0)";
          }
        });
        under.forEach((pages) =>
          pages.forEach((page, j) => {
            page.style.opacity = n - 1 - s > pages.length - 1 - j ? "1" : "0";
          }),
        );
        return soft.moving();
      },

      reset() {
        section.removeAttribute("data-pads-on");
        clear();
      },
    };
  }

  /**
   * The quote: the paper lies tilted and straightens as it comes up the
   * screen. From 1024px it's held beside the choices (CSS sticky, its top
   * worked out from --qh, the height set here); on phones a bar with the
   * total stays at the bottom of the screen until the paper is in sight.
   * Where the paper is comes from what's measured, not read on each scroll.
   */
  function quote(section: HTMLElement): ScrollPart {
    const soft = follower();
    let vh = 0;
    let tilt = 0;
    let paper: HTMLElement | null = null;
    let bar: HTMLElement | null = null;
    /** Held (sticky): where on the screen, and the page's scroll between which it's held. */
    let held = false;
    let holdAt = 0;
    let top = 0;
    let end = 0;

    return {
      measure() {
        section.setAttribute("data-quote-on", "");
        const probe = section.querySelector<HTMLElement>("[data-vh]");
        vh = probe ? probe.offsetHeight : window.innerHeight;
        tilt = window.matchMedia(P.wideQuery).matches ? P.quote.tilt.wide : P.quote.tilt.narrow;
        const side = section.querySelector<HTMLElement>("[data-quote-side]");
        paper = section.querySelector<HTMLElement>("[data-quote-paper]");
        bar = section.querySelector<HTMLElement>("[data-quote-bar]");
        if (!side || !paper) return;
        section.style.setProperty("--qh", side.offsetHeight + "px");
        const css = window.getComputedStyle(side);
        const grid = side.parentElement;
        held = css.position === "sticky" && grid !== null;
        if (held && grid) {
          // The side starts at the top of its grid row, and is held until its bottom meets the grid's.
          holdAt = parseFloat(css.top) || 0;
          top = pageTop(grid);
          end = top + grid.offsetHeight - side.offsetHeight;
        } else top = pageTop(paper);
      },

      draw(scrollY, dt) {
        if (!paper || vh === 0) return false;
        soft.begin();
        const Q = P.quote;
        const y = held ? Math.min(Math.max(top - scrollY, holdAt), end - scrollY) : top - scrollY;
        const p = soft.go("t", cut(y, vh * Q.straight[0], vh * Q.straight[1]), Q.settle, dt);
        paper.style.transform = "rotate(" + (tilt * (1 - p)).toFixed(3) + "deg)";
        if (bar) bar.style.visibility = y < vh - Q.bar ? "hidden" : "visible";
        return soft.moving();
      },

      reset() {
        section.removeAttribute("data-quote-on");
        section.style.removeProperty("--qh");
        section.querySelectorAll<HTMLElement>("[data-quote-paper], [data-quote-bar]").forEach((e) => {
          e.style.transform = "";
          e.style.visibility = "";
        });
      },
    };
  }

  return { rolls, pads, quote };
}
