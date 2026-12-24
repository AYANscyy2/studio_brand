"use client";

import { useRef } from "react";
import { PACKAGE_TAGS_PRESET } from "@/components/motion";
import { gsap, ScrollTrigger, useGSAP } from "@/components/motion/gsap";
import type { Package } from "@/content/site";
import { PackageTag } from "./PackageTag";

const P = PACKAGE_TAGS_PRESET;
/** One step of the swing maths, in ms. Fixed, so 60 Hz and 120 Hz screens move alike. */
const STEP = 1000 / 60;

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
/** Where p is between a and b, 0 to 1, eased in and out. */
const between = (p: number, [a, b]: readonly [number, number] = [0, 1]) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * One tag's position. x: 1 in the bunch, 0 in its place; it follows the
 * scroll on a soft spring. a: how far it hangs off straight, in degrees, as a
 * pendulum that swings when x speeds up or slows down, or when the mouse
 * brushes past.
 */
type Swing = { x: number; xv: number; a: number; av: number };

/**
 * The packages as three swing tags on a pole.
 *
 * Desktop: the tags hang together from the middle of one pole, like on new
 * clothes, and spread out to their places as you scroll. Phone and tablet:
 * each tag has its own pole; the next ones wait behind the first (CSS
 * sticky), and scrolling lifts the front tag away until the one behind
 * catches its pole. Both follow the scroll, forwards and back.
 *
 * Nothing is pinned, only transforms change, and nothing runs once the
 * scroll stops and the tags hang still. Without JS and under reduced motion
 * the tags simply hang in their places.
 */
export function PackageRail({ packages, labelledBy }: { packages: readonly Package[]; labelledBy: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const slots = gsap.utils.toArray<HTMLElement>("[data-slot]", root);
      const tags = gsap.utils.toArray<HTMLElement>("[data-tag]", root);
      const mm = gsap.matchMedia();

      mm.add(
        { wide: P.wideQuery, narrow: P.narrowQuery, still: "(prefers-reduced-motion: reduce)" },
        (context) => {
          const { wide, still } = context.conditions as Record<"wide" | "still", boolean>;
          if (still) return;

          const swings: Swing[] = tags.map(() => ({ x: 1, xv: 0, a: 0, av: 0 }));
          const poles = gsap.utils.toArray<HTMLElement>(wide ? "[data-pole-wide]" : "[data-pole]", root);
          const drawn = poles.map(() => 0);
          /** Desktop: how far each tag is from the middle of the pole, in px. */
          let far = tags.map(() => 0);
          let running = false;
          /** ScrollTrigger calls back while it's being created; nothing moves before the first paint. */
          let ready = false;
          let owed = 0;

          root.dataset.live = "";

          /* Measured when the layout changes, never while scrolling. */
          const measure = () => {
            if (wide) {
              far = slots.map((slot) => root.clientWidth / 2 - (slot.offsetLeft + slot.offsetWidth / 2));
              return;
            }
            // How far above its own pole each tag starts: at the first pole.
            const gap = parseFloat(getComputedStyle(slots[0].parentElement as HTMLElement).rowGap) || 0;
            let lift = 0;
            slots.forEach((slot, i) => {
              slot.style.setProperty("--lift", `${lift}px`);
              lift += tags[i].offsetHeight + gap;
            });
          };
          measure();

          const span = (trigger: Element, [start, end]: readonly [number, number]) =>
            ScrollTrigger.create({
              trigger,
              start: `top ${start}%`,
              end: `top ${end}%`,
              onUpdate: () => run(),
              onRefresh: () => run(),
            });
          const spread = wide
            ? [span(root, P.wide.spread)]
            : poles.map((pole) => span(pole, P.narrow.catch));
          const open = span(wide ? root : poles[0], (wide ? P.wide : P.narrow).fan);
          const draw = wide ? [] : poles.map((pole) => span(pole, P.narrow.pole));

          /** Where each tag and pole should be for the current scroll position. */
          const goal = (i: number) =>
            wide ? 1 - between(spread[0].progress, P.wide.tags[i]) : i === 0 ? 0 : 1 - between(spread[i].progress);
          const poleGoal = (i: number) =>
            wide ? P.wide.poleFrom + (1 - P.wide.poleFrom) * between(spread[0].progress, P.wide.pole) : draw[i].progress;

          const paint = () => {
            const fan = P.fanFrom + (1 - P.fanFrom) * between(open.progress);
            swings.forEach((s, i) => {
              const angle = s.a + s.x * fan * (wide ? P.wide : P.narrow).angles[i];
              const shift = wide ? s.x * far[i] : 0;
              tags[i].style.transform =
                shift || angle ? `translate3d(${shift.toFixed(1)}px,0,0) rotate(${angle.toFixed(3)}deg)` : "";
            });
            poles.forEach((pole, i) => {
              pole.style.transform = drawn[i] === 1 ? "" : `scaleX(${drawn[i].toFixed(4)})`;
            });
          };

          /** One step of the maths. Returns whether anything still moves. */
          const step = () => {
            let moving = false;
            poles.forEach((_, i) => {
              const left = poleGoal(i) - drawn[i];
              if (Math.abs(left) > 0.0005) {
                drawn[i] += left * P.poleFollow;
                moving = true;
              } else drawn[i] = poleGoal(i);
            });
            swings.forEach((s, i) => {
              const to = goal(i);
              const before = s.xv;
              s.xv += (to - s.x) * P.spring.pull - s.xv * P.spring.drag;
              s.x += s.xv;
              // Speeding up or slowing down along the pole is what makes a tag swing.
              const push = (s.xv - before) * (wide ? far[i] * P.wide.push : P.narrow.push * (i % 2 ? 1 : -1));
              const weight = P.pendulum.weight[i];
              s.av = (s.av - s.a * weight + clamp(push, -P.pendulum.max, P.pendulum.max) * weight) * P.pendulum.keep;
              s.a += s.av;
              const still =
                Math.abs(to - s.x) < 0.0003 && Math.abs(s.xv) < 0.0002 && Math.abs(s.av) < 0.004 && Math.abs(s.a) < 0.05;
              if (still) {
                s.x = to;
                s.xv = s.a = s.av = 0;
              } else moving = true;
            });
            return moving;
          };

          const tick = (_time: number, delta: number) => {
            owed = Math.min(owed + delta, STEP * 4);
            let moving = true;
            while (owed >= STEP) {
              owed -= STEP;
              moving = step();
            }
            paint();
            if (!moving) {
              gsap.ticker.remove(tick);
              running = false;
            }
          };
          function run() {
            if (!ready || running) return;
            running = true;
            owed = STEP;
            gsap.ticker.add(tick);
          }

          // First frame: straight to where the scroll already is, no catching up.
          const settle = () => {
            measure();
            swings.forEach((s, i) => Object.assign(s, { x: goal(i), xv: 0, a: 0, av: 0 }));
            poles.forEach((_, i) => {
              drawn[i] = poleGoal(i);
            });
            paint();
          };
          settle();
          ready = true;

          // Fonts, the offer line or a new width change the tags' heights.
          const observer = new ResizeObserver(() => {
            measure();
            run();
          });
          (wide ? slots : tags).forEach((el) => observer.observe(el));

          // A mouse passing by makes the tags sway; the light on the foil follows it.
          let lastX: number | null = null;
          const onMove = (event: PointerEvent) => {
            if (event.pointerType === "touch") return;
            const box = root.getBoundingClientRect();
            const x = event.clientX;
            if (lastX !== null) {
              const moved = x - lastX;
              swings.forEach((s, i) => {
                if (s.x > 0.02) return;
                const middle = box.left + slots[i].offsetLeft + slots[i].offsetWidth / 2;
                const near = clamp(1 - Math.abs(x - middle) / P.mouse.reach);
                s.av = clamp(s.av - moved * near * P.mouse.push, -P.mouse.max, P.mouse.max);
              });
            }
            lastX = x;
            root.style.setProperty("--foil-x", `${(((x - box.left) / box.width) * 100).toFixed(1)}%`);
            run();
          };
          const onLeave = () => {
            lastX = null;
          };
          if (wide) {
            root.addEventListener("pointermove", onMove);
            root.addEventListener("pointerleave", onLeave);
          }

          return () => {
            gsap.ticker.remove(tick);
            observer.disconnect();
            root.removeEventListener("pointermove", onMove);
            root.removeEventListener("pointerleave", onLeave);
            root.style.removeProperty("--foil-x");
            delete root.dataset.live;
            slots.forEach((slot) => slot.style.removeProperty("--lift"));
            [...tags, ...poles].forEach((el) => {
              el.style.transform = "";
            });
          };
        },
      );

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    // data-offer-prices: the first-visit offer's "See the prices" lands here, tags spread out.
    <div ref={ref} role="group" aria-labelledby={labelledBy} data-offer-prices tabIndex={-1} className="tag-rail">
      {/* The offer opens a moment after this is reached: the tags have spread by then. */}
      <span aria-hidden="true" data-offer-zone className="tag-offer-zone" />
      <span aria-hidden="true" data-pole-wide className="tag-pole tag-pole-wide" />
      <ul className="tag-list">
        {packages.map((pkg) => (
          <li key={pkg.id} data-slot className="tag-slot">
            <span aria-hidden="true" data-pole className="tag-pole tag-pole-own" />
            <div className="tag-stay">
              <div data-tag className="tag-hang">
                <PackageTag pkg={pkg} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
