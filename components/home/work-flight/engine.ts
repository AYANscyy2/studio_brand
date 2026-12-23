"use client";

import type Lenis from "lenis";
import { setAtWork } from "@/components/layout/floats";
import { ScrollTrigger } from "@/components/motion/gsap";
import { WORK_FLIGHT_PRESET as P } from "@/components/motion/presets";
import type { PassingPoster, WorkFlightProject } from "@/content/site";
import { FLIGHT_DARK_ATTR, FLIGHT_LIVE_ATTR } from "./dark";
import {
  clamp,
  ENTRY,
  F,
  flightPath,
  fly,
  GAP,
  glide,
  PITCH,
  ramp,
  SITE,
  soft,
  SPECS,
  type FlightLayout,
  type FlightPath,
} from "./layout";

/**
 * The work flight's motion (components/home/WorkFlight.tsx renders the
 * markup). The maths in paint(), place(), enter(), dot() and finale() is the
 * approved design's, copied: don't re-tune it.
 *
 * `p` is how far the tall box has scrolled, in stage heights, from one
 * ScrollTrigger. Every style is written straight to the elements in one
 * paint(), only when something moved: the scroll (Lenis's position as it
 * is; on touch a small glide), the mouse, pointing at the button, the round
 * window. When they stop, nothing runs. Only transform, opacity, visibility
 * and clip-path change from frame to frame.
 *
 * Images load in steps (load()) and each piece stays hidden until its image
 * has decoded, so nothing ever shows as an empty frame.
 */

type Place = {
  w: number;
  x: number;
  y: number;
  ph: number;
  pw: number;
  px: number;
  py: number;
  lx: string;
  ly: string;
  /** Desktop: the words' column. */
  say?: { left: number; width: number };
  /** Phone: the name, line and button, placed one by one. */
  words?: { left: number; top: number; width: number; size: number; edge: number };
};

/** The dot of the "i", from the title's centre. */
type Spot = { x: number; y: number; r: number; flat: number };

export type FlightOptions = {
  layout: FlightLayout;
  /** WorkFlight's root: the box, the stage and everything in it. */
  root: HTMLElement;
  /** The round window (a portal on <body>, over the navbar). */
  overlay: HTMLElement;
  projects: readonly WorkFlightProject[];
  passing: readonly PassingPoster[];
  lenis: () => Lenis | undefined;
  /** The wall has come on screen (prefetch /work). */
  onWall: () => void;
  /** The round window is fully open, all ink (go to /work). */
  onOpened: () => void;
};

const fix = (v: number, digits = 1) => v.toFixed(digits);
/** Jumps (an anchor, Back) land at once instead of gliding through the flight. */
const JUMP_SCREENS = 3;

export class Flight {
  private readonly layout: FlightLayout;
  private readonly spec: (typeof SPECS)[FlightLayout];
  private readonly path: FlightPath;
  private readonly root: HTMLElement;
  private readonly projects: readonly WorkFlightProject[];
  private readonly passing: readonly PassingPoster[];
  private readonly lenisOf: () => Lenis | undefined;
  private readonly onWall: () => void;
  private readonly onOpened: () => void;
  private readonly fine: boolean;
  private readonly touch: boolean;
  private readonly trigger: ScrollTrigger;

  private readonly box: HTMLElement;
  private readonly sticky: HTMLElement;
  private readonly title: HTMLElement;
  private readonly stage: HTMLElement;
  private readonly wins: HTMLElement[];
  private readonly halos: HTMLElement[];
  private readonly rolls: HTMLElement[];
  private readonly phones: HTMLElement[];
  private readonly says: HTMLElement[];
  private readonly sayLinks: (HTMLElement | null)[];
  private readonly bits: HTMLElement[][];
  private readonly passEls: HTMLElement[];
  private readonly wallbox: HTMLElement;
  private readonly wall: HTMLElement;
  private readonly cols: HTMLElement[];
  private readonly posters: HTMLElement[];
  private readonly night: HTMLElement;
  private readonly floor: HTMLElement;
  private readonly ring: HTMLElement;
  private readonly button: HTMLElement;
  private readonly label: HTMLElement;
  private readonly end: HTMLElement;
  private readonly disc: HTMLElement;
  private readonly window: HTMLElement;

  /** Stage size (100svh), the window's height, and the box's top on the page. */
  private W = 0;
  private H = 0;
  private VH = 0;
  private top = 0;
  private lastW = 0;
  private lastH = 0;
  private rest: Place[] = [];
  private spot: Spot = { x: 0, y: 0, r: 1, flat: 1 };

  private now = 0;
  private raf = 0;
  private tick = 0;
  private mx = 0;
  private my = 0;
  private tx = 0;
  private ty = 0;
  /** The round window: 0 shut, 1 open. */
  private q = 0;
  private qTo = 0;
  /** Pointing at the button. */
  private hv = 0;
  private hvTo = 0;
  private lean = 0;
  private cos = 1;
  private sin = 0;
  private cam = 0;
  private out = 0;
  private readonly down: number[] = [];
  private running = false;
  private blooming = false;
  private waker = 0;
  private wallSeen = false;
  private realAsked = false;
  private dark = false;
  private dead = false;
  private lastTitle = "";
  private lastClip = "";
  /** The scroll in screens from the box's top, as last painted (kept across a resize). */
  private lastP = Number.NaN;

  private readonly ready = new WeakSet<HTMLImageElement>();
  private readonly loaded = new Map<string, Promise<unknown>>();
  private readonly shown = new WeakMap<HTMLElement, boolean>();
  private readonly mainImg = new WeakMap<HTMLElement, HTMLImageElement | null>();
  private readonly discrete = new WeakMap<HTMLElement, string>();

  constructor(o: FlightOptions) {
    this.layout = o.layout;
    this.spec = SPECS[o.layout];
    this.path = flightPath(o.layout, o.projects);
    this.root = o.root;
    this.projects = o.projects;
    this.passing = o.passing;
    this.lenisOf = o.lenis;
    this.onWall = o.onWall;
    this.onOpened = o.onOpened;
    this.fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    this.touch = matchMedia("(pointer: coarse)").matches;

    const one = (sel: string, from: ParentNode = o.root) => from.querySelector<HTMLElement>(sel)!;
    const all = (sel: string) => Array.from(o.root.querySelectorAll<HTMLElement>(sel));
    this.box = one("[data-f-box]");
    this.sticky = one("[data-f-sticky]");
    this.title = one("[data-f-title]");
    this.stage = one("[data-f-stage]");
    this.wins = all("[data-f-win]");
    this.halos = all("[data-f-halo]");
    this.rolls = all("[data-f-roll]");
    this.phones = all("[data-f-phone]");
    this.says = all("[data-f-say]");
    this.sayLinks = this.says.map((say) => say.querySelector<HTMLElement>("a"));
    this.bits = o.projects.map((_, i) => all(`[data-f-bit="${i}"]`));
    this.passEls = all("[data-f-pass]");
    this.wallbox = one("[data-f-wallbox]");
    this.wall = one("[data-f-wall]");
    this.cols = all("[data-f-col]");
    this.posters = all("[data-f-poster]");
    this.night = one("[data-f-night]");
    this.floor = one("[data-f-floor]");
    this.ring = one("[data-f-ring]");
    this.button = one("[data-f-dot]");
    this.label = one("[data-f-label]");
    this.end = one("[data-f-end]");
    this.disc = one("[data-f-disc]", o.overlay);
    this.window = one("[data-f-window]", o.overlay);

    this.now = window.scrollY;
    this.lastW = window.innerWidth;
    this.lastH = window.innerHeight;
    this.measure();

    this.trigger = ScrollTrigger.create({
      trigger: this.box,
      start: "top bottom",
      end: "bottom top",
      onUpdate: this.onScroll,
      onRefresh: this.onRefresh,
    });
    this.readTop();

    window.addEventListener("resize", this.onResize, { passive: true });
    if (this.fine) window.addEventListener("pointermove", this.onPointer, { passive: true });

    // The dot again once Epilogue is in (it was measured in the fallback face).
    const family = getComputedStyle(this.title).fontFamily;
    document.fonts?.load(`600 100px ${family}`).then(
      () => {
        if (this.dead) return;
        this.spot = this.dot();
        this.kick();
      },
      () => {},
    );

    this.load("0");
    this.step();
    // Painted: the first-frame mark of a refresh (dark.ts) is no longer needed.
    const html = document.documentElement;
    html.setAttribute(FLIGHT_LIVE_ATTR, "");
    html.removeAttribute(FLIGHT_DARK_ATTR);
  }

  destroy() {
    this.dead = true;
    document.documentElement.removeAttribute(FLIGHT_LIVE_ATTR);
    cancelAnimationFrame(this.raf);
    clearTimeout(this.waker);
    this.trigger.kill();
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("pointermove", this.onPointer);
    setAtWork(false);
    if (this.qTo) this.lenisOf()?.start();
  }

  /** "See all work", a plain click: the round window opens, then onOpened. */
  open() {
    if (this.qTo) return;
    this.hvTo = 0;
    this.qTo = 1;
    this.bloom(true);
    this.lenisOf()?.stop();
    this.kick();
  }

  /** Pointing at the button (fine pointers only): every poster turns to its real colours, from the centre out. */
  hover(on: boolean) {
    if (!this.fine) return;
    this.hvTo = on ? 1 : 0;
    if (on) this.bloom(true);
    else if (!this.qTo) this.bloom(false);
    this.kick();
  }

  /**
   * The keyboard's way through (the list of links before the stage): focus
   * goes straight to that project's stop, or to the wall, and its button on
   * screen shows the focus ring. "Skip to all our work" focuses the wall's.
   */
  focusOn(target: number | "wall", on: boolean) {
    const wall = target === "wall";
    const el = wall ? this.button : this.sayLinks[target];
    el?.toggleAttribute("data-focus", on);
    if (wall) this.hover(on);
    if (!on) return;
    const t = wall ? this.path.end : this.path.hold[target] + 0.04;
    const y = this.top + (ENTRY + t) * this.H;
    const lenis = this.lenisOf();
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
    this.now = window.scrollY;
    this.paint();
  }

  // ── The loop ──────────────────────────────────────────────────────────

  private kick = () => {
    if (!this.raf && !this.dead) this.raf = requestAnimationFrame(this.step);
  };

  /** No Lenis (touch, or not started yet): the view glides after the scroll. */
  private glides() {
    return !this.lenisOf();
  }

  /** ScrollTrigger's update (once a frame): paint now, or glide on. */
  private onScroll = () => {
    if (this.glides()) this.kick();
    else if (!this.raf) this.step();
  };

  // Also runs inside ScrollTrigger.create, before this.trigger is set: use the trigger it passes.
  private onRefresh = (self: ScrollTrigger) => {
    this.readTop(self);
    this.measure();
    this.kick();
  };

  private onPointer = (e: PointerEvent) => {
    if (!this.trigger.isActive) return;
    this.tx = (e.clientX / this.W) * 2 - 1;
    this.ty = (e.clientY / this.H) * 2 - 1;
    this.kick();
  };

  /** Measure on resize only. Touch: a height change under P.addressBar px alone is the address bar. */
  private onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (this.touch && w === this.lastW && Math.abs(h - this.lastH) < P.addressBar) return;
    // The box is sized in screens: the same scroll offset is somewhere else now, so keep the place
    // (from the last frame painted: the browser may already have moved the scroll for the new size).
    const place = this.where(this.lastP);
    this.lastW = w;
    this.lastH = h;
    this.measure();
    this.top = this.box.getBoundingClientRect().top + window.scrollY;
    if (place) {
      window.scrollTo(0, this.scrollFor(place));
      this.now = window.scrollY;
    }
    this.kick();
  };

  /** Where in the flight p is: in the way in, along the path (a share of it), or in the tail. Null outside the box. */
  private where(p: number): { part: "in" | "path" | "tail"; at: number } | null {
    const { end, length } = this.path;
    if (!(p >= -1 && p <= length)) return null; // also before the first paint (NaN)
    if (p <= ENTRY) return { part: "in", at: p };
    if (p - ENTRY <= end) return { part: "path", at: (p - ENTRY) / end };
    return { part: "tail", at: p - ENTRY - end };
  }

  /** The scroll for that place now, on this screen's layout (a rotation can switch it; that one's engine takes over from here). */
  private scrollFor({ part, at }: { part: "in" | "path" | "tail"; at: number }) {
    const layout: FlightLayout = matchMedia(P.phoneQuery).matches ? "phone" : "desktop";
    const { end } = layout === this.layout ? this.path : flightPath(layout, this.projects);
    const p = part === "in" ? at : part === "path" ? ENTRY + at * end : ENTRY + end + at;
    return this.top + p * this.H;
  }

  private step = () => {
    this.raf = 0;
    if (this.dead) return;
    const target = window.scrollY;
    const d = target - this.now;
    this.now =
      !this.glides() || Math.abs(d) < 0.4 || Math.abs(d) > JUMP_SCREENS * this.H ? target : this.now + d * P.glide;
    const ex = this.tx - this.mx;
    const ey = this.ty - this.my;
    const live = Math.abs(ex) + Math.abs(ey) > 0.004;
    if (live) {
      this.mx += ex * P.mouse;
      this.my += ey * P.mouse;
    }
    const time = performance.now();
    const dt = Math.min(50, time - (this.tick || time));
    this.tick = time;
    const h = this.hvTo - this.hv;
    let more = Math.abs(h) > 0.004;
    this.hv = more ? this.hv + h * P.hover : this.hvTo;
    if (this.q !== this.qTo) {
      const up = this.qTo > this.q;
      this.q = clamp(this.q + (up ? dt / P.openMs : -dt / 900));
      more = this.q !== this.qTo;
      if (!more && up) this.onOpened();
    }
    this.paint();
    if (live || more || this.now !== target) this.kick();
    else this.tick = 0;
  };

  // ── Measuring (on resize, refresh and once the font is in) ────────────

  private readTop(trigger = this.trigger) {
    const { start, end } = trigger;
    // start = top − window height, end = top + box height.
    this.top = end > start ? start + (end - start - this.box.offsetHeight) : this.box.getBoundingClientRect().top + window.scrollY;
  }

  private measure() {
    this.W = this.sticky.clientWidth;
    this.H = this.sticky.clientHeight;
    this.VH = window.innerHeight;
    this.rest = this.projects.map((_, i) => this.place(i));
    this.fit();
    this.spot = this.dot();
  }

  /**
   * Where project i rests on this screen: desktop size and centre, phone
   * from the desktop's centre, the light, the words. Even projects have the
   * words on the left, odd ones on the right.
   */
  private place(i: number): Place {
    const { W, H } = this;
    if (this.layout === "phone") {
      // Desktop on top, phone over its lower corner, the words in the space beside the phone, the button across the bottom.
      const m = 20;
      const top = Math.max(56, H * 0.1);
      const foot = H - 104;
      const ww = Math.min(W - 2 * m, 500, (foot - top) * 0.84);
      const h = ww * 0.625;
      const drop = h * 0.7;
      const ph = Math.min(foot - top - drop, ww * 1.16);
      const pw = (ph - 10) * 0.496 + 10;
      const y0 = top + Math.max(0, foot - top - drop - ph) * 0.4;
      const left = (W - ww) / 2;
      const flip = i % 2;
      const room = ww - pw - 14;
      const wx = flip ? left + pw + 14 : left;
      const wy = y0 + h + 24;
      const size = Math.min(40, room / 4.7);
      return {
        w: ww,
        x: 0,
        y: y0 + h / 2 - H * 0.47,
        ph,
        pw,
        px: ((flip ? -1 : 1) * (ww - pw + 8)) / 2,
        py: drop + ph / 2 - h / 2,
        lx: flip ? "66%" : "34%",
        ly: "0%",
        words: { left: wx, top: wy, width: room, size, edge: left },
      };
    }
    const m = Math.max(40, W * 0.044, (W - 1640) / 2);
    const col = Math.min(360, (W - 2 * m) * 0.235);
    const room = W - 2 * m - col - W * 0.034;
    const ww = Math.min(room / 1.17, H * 0.72 * 1.6);
    const h = ww * 0.625;
    const ph = h * 1.05;
    const pw = (ph - 14) * 0.496 + 14;
    const all = ww + pw * 0.53;
    const left = i % 2 ? m + (room - all) * 0.5 : W - m - all - (room - all) * 0.5;
    return {
      w: ww,
      x: left + ww / 2 - W / 2,
      y: H * 0.03 - h * 0.03,
      ph,
      pw,
      px: ww / 2 + pw * 0.03,
      py: h * 0.11,
      lx: i % 2 ? "66%" : "30%",
      ly: "0%",
      say: { left: i % 2 ? W - m - col : m, width: col },
    };
  }

  private fit() {
    const px = (v: number) => `${Math.round(v)}px`;
    this.rest.forEach((S, i) => {
      this.wins[i].style.width = px(S.w);
      this.phones[i].style.width = px(S.pw);
      this.phones[i].style.height = px(S.ph);
      const say = this.says[i];
      if (S.say) {
        say.style.left = px(S.say.left);
        say.style.width = px(S.say.width);
      }
      if (S.words) {
        const [name, line, button] = Array.from(say.children) as HTMLElement[];
        const w = S.words;
        const lines = this.projects[i].name.split(" ").length;
        Object.assign(name.style, { left: px(w.left), top: px(w.top), width: px(w.width), fontSize: px(w.size) });
        Object.assign(line.style, { left: px(w.left), top: px(w.top + w.size * lines + 12), width: px(w.width) });
        if (button) Object.assign(button.style, { left: px(w.edge), right: px(w.edge) });
      }
      this.halos[i].style.left = S.lx;
      this.halos[i].style.top = S.ly;
    });
  }

  /** Fly into the dot of the "i" in "built": the title grows around it until the dot is the whole sky. */
  private dot(): Spot {
    const el = this.title;
    const style = getComputedStyle(el);
    const size = parseFloat(style.fontSize);
    const c = document.createElement("canvas");
    c.width = c.height = 300;
    const x = c.getContext("2d", { willReadFrequently: true });
    if (!x) return this.spot;
    x.font = `600 200px ${style.fontFamily}`;
    x.textBaseline = "alphabetic";
    x.fillText("i", 60, 220);
    const d = x.getImageData(0, 0, 300, 300).data;
    const on = (px: number, py: number) => d[(py * 300 + px) * 4 + 3] > 128;
    let y0 = -1;
    let y1 = -1;
    let x0 = 300;
    let x1 = 0;
    for (let py = 0; py < 300; py++) {
      let hit = false;
      for (let px = 0; px < 300; px++)
        if (on(px, py)) {
          hit = true;
          if (y1 < 0) {
            x0 = Math.min(x0, px);
            x1 = Math.max(x1, px);
          }
        }
      if (hit && y0 < 0) y0 = py;
      if (!hit && y0 >= 0 && y1 < 0) {
        y1 = py;
        break;
      }
    }
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode() as Text | null;
    let n: Node | null;
    while ((n = walker.nextNode())) if ((n as Text).data.includes("i")) node = n as Text;
    if (!node || y0 < 0) return this.spot;
    const at = node.data.lastIndexOf("i");
    const g = document.createRange();
    g.setStart(node, at);
    g.setEnd(node, at + 1);
    el.style.transform = "translate(-50%, -50%)";
    this.lastTitle = "";
    this.lastClip = "";
    const b = g.getBoundingClientRect();
    const o = el.getBoundingClientRect();
    const m = x.measureText("i");
    const k = size / 200;
    // the baseline sits one ascent below the top of the letter's box
    const base = b.top - o.top + m.fontBoundingBoxAscent * k;
    return {
      x: b.left - o.left + ((x0 + x1 + 1) / 2 - 60) * k - o.width / 2,
      y: base - (220 - (y0 + y1) / 2) * k - o.height / 2,
      r: ((x1 - x0 + 1) / 2) * k,
      flat: (y1 - y0) / (x1 - x0 + 1),
    };
  }

  // ── Images ────────────────────────────────────────────────────────────

  /**
   * Groups: "0", "1", … (each project), "wine" (the wall's posters, the
   * passing ones and the ring), "real" (the posters' real colours).
   */
  private load(group: string) {
    if (this.loaded.has(group)) return;
    const imgs = Array.from(this.root.querySelectorAll<HTMLImageElement>(`img[data-f-load="${group}"]`));
    this.loaded.set(group, Promise.allSettled(imgs.map((img) => this.fetch(img))));
  }

  private fetch(img: HTMLImageElement) {
    img.parentElement?.querySelectorAll("source").forEach((source) => {
      const set = source.dataset.srcset;
      if (set && !source.srcset) source.srcset = set;
    });
    if (img.dataset.src && !img.getAttribute("src")) img.src = img.dataset.src;
    return img.decode().then(() => {
      if (this.dead) return;
      this.ready.add(img);
      // A poster's frame shows once its wine version is in (opacity: it sits in the wall's visibility).
      if (img.dataset.fLoad === "wine") {
        const poster = img.closest<HTMLElement>("[data-f-poster]");
        if (poster) poster.style.opacity = "1";
      }
      this.kick();
    });
  }

  /** The piece's own image has decoded (or it has none). */
  private isReady(el: HTMLElement) {
    let img = this.mainImg.get(el);
    if (img === undefined) {
      img = el.querySelector("img");
      this.mainImg.set(el, img);
    }
    return !img || this.ready.has(img);
  }

  private realImg(poster: HTMLElement) {
    return poster.querySelector<HTMLImageElement>('img[data-f-load="real"]');
  }

  // ── Painting ──────────────────────────────────────────────────────────

  private show(el: HTMLElement, on: boolean) {
    if (this.shown.get(el) === on) return;
    this.shown.set(el, on);
    el.style.visibility = on ? "visible" : "hidden";
  }

  /** A style that changes only at a threshold (z-index, pointer events). */
  private once(el: HTMLElement, prop: "zIndex" | "pointerEvents", value: string) {
    const key = `${prop}:${value}`;
    if (this.discrete.get(el) === key) return;
    this.discrete.set(el, key);
    el.style[prop] = value;
  }

  private cover(on: boolean) {
    if (on === this.dark) return;
    this.dark = on;
    setAtWork(on);
  }

  /** A piece at distance d, x/y off the path: hidden when out of view, or until its image is in. */
  private put(el: HTMLElement, d: number, x: number, y: number, o: number, more = ""): boolean {
    const s = F / Math.max(40, d);
    if (d < 60 || o <= 0.003 || !this.isReady(el)) {
      this.show(el, false);
      return false;
    }
    const X = (x * this.cos - y * this.sin) * s;
    const Y = (x * this.sin + y * this.cos) * s;
    this.show(el, true);
    el.style.opacity = fix(o, 3);
    el.style.transform = `translate(-50%,-50%) translate(${fix(X)}px,${fix(Y)}px) scale(${fix(s, 4)}) rotate(${fix(this.lean, 2)}deg)${more}`;
    return true;
  }

  private words(i: number, cam: number, a: number, b: number, c: number, d: number) {
    const say = Math.min(ramp(cam, a, b), ramp(cam, d, c));
    const el = this.says[i];
    this.show(el, say > 0.01);
    if (say <= 0.01) return;
    el.style.opacity = fix(say, 3);
    el.style.transform = `translateY(${fix((1 - say) * (cam < b ? 40 : -40))}px)`;
  }

  /** The way in: the title grows round the dot of its "i" until the dot (the ink stage, cut to it) is the whole screen. */
  private enter(p: number) {
    const { W, H } = this;
    const s = this.spot;
    const el = this.title;
    const k = ramp(p, 0.02, 0.98);
    const need = (Math.hypot(W / 2, H * 0.53) / s.r) * 1.02;
    const z = Math.exp(Math.log(need) * Math.pow(k, 1.25));
    const pull = 1 - Math.pow(1 - Math.min(1, k * 1.25), 3);
    const dx = s.x * (1 - pull);
    const dy = s.y * (1 - pull);
    const big = s.r * z > Math.max(H * 0.3, W * 0.27);
    this.show(el, !big);
    if (!big) {
      const title = `translate(-50%, -50%) translate(${fix(dx - s.x * z, 2)}px,${fix(dy - s.y * z, 2)}px) scale(${fix(z, 4)})`;
      if (title !== this.lastTitle) el.style.transform = this.lastTitle = title;
    }
    const clip =
      p >= 0.98
        ? "none"
        : `ellipse(${fix(s.r * z * 1.05, 2)}px ${fix(s.r * z * 1.05 * (s.flat + (1 - s.flat) * ramp(z, 6, 24)), 2)}px at ${fix(W / 2 + dx, 2)}px ${fix(H * 0.47 + dy, 2)}px)`;
    if (clip !== this.lastClip) this.stage.style.clipPath = this.lastClip = clip;
  }

  private paint() {
    const { W, H, spec, layout } = this;
    const { stops, hold, fin, end } = this.path;
    const N = this.projects.length;
    const p = (this.now - this.top) / H;
    this.lastP = p;
    const t = clamp(p - ENTRY, 0, end + 0.5);
    const out = ramp(p, ENTRY + end + 0.12, ENTRY + end + 1.12);
    if (p < -1.05 || out >= 1) {
      this.show(this.stage, false);
      if (this.running && !this.q) {
        this.running = false;
        clearTimeout(this.waker);
        this.wallbox.removeAttribute("data-run");
        this.ring.removeAttribute("data-run");
        this.show(this.wallbox, false);
        this.show(this.night, false);
      }
      this.cover(this.q > 0);
      if (this.q === 0) return;
    }
    this.show(this.stage, true);
    this.out = out;
    this.enter(p);
    this.cover((p > 0.9 && out < 0.1) || this.q > 0);

    // Each next project at the stop before it; the wall's posters and the ring at the last one.
    for (let i = 1; i < N; i++) if (t >= hold[i - 1]) this.load(String(i));
    if (t >= hold[N - 1]) this.load("wine");

    const cam = fly(stops, t);
    // Between two rests the camera swings out, leans into the turn, and comes back level.
    const leg = clamp(Math.floor((cam + GAP - SITE + 985) / GAP), 0, N);
    const go = ramp(cam, leg ? (leg - 1) * GAP + SITE - 985 : -2700, leg === N ? fin - 1035 : leg * GAP + SITE - 1035);
    const swing = Math.sin(go * Math.PI) * (leg % 2 ? 1 : -1);
    this.lean = swing * -spec.lean;
    this.cos = Math.cos(this.lean / 57.3);
    this.sin = Math.sin(this.lean / 57.3);
    const cx = swing * spec.swing + this.mx * 26;
    const cy = Math.sin(go * Math.PI * 2) * -spec.bob + this.my * 16;
    const phone = layout === "phone";
    const u = phone ? clamp(W / 390, 0.9, 1.7) : clamp(W / 1440, 0.8, 1.25);
    const v = clamp(H / 844, 0.72, 1.1);
    this.cam = cam;
    this.finale(cam, cx, cy);

    for (let i = 0; i < N; i++) {
      const S = this.rest[i];
      const project = this.projects[i];
      const z = i * GAP;
      const zw = z + SITE - cam;
      const gate = i ? ramp(cam, z - 2560, z - 2080) : ramp(cam, -2900, -2200);
      project.pieces[layout].forEach((b, j) => {
        const d = z + b.depth - cam;
        const o = Math.min(gate, ramp(d, 3000, 2350), ramp(d, 200, 420));
        const el = this.bits[i][j];
        if (phone) {
          this.put(el, d, b.x * u - cx, b.y * v - cy, o, ` perspective(700px) rotateY(${b.x < 0 ? 24 : -24}deg) rotateX(${b.y < 0 ? -14 : 14}deg)`);
          return;
        }
        const flat = Math.abs(b.y) > 380;
        this.put(
          el,
          d,
          b.x * u - cx,
          b.y * (flat ? H / 900 : u) - cy,
          o,
          flat ? ` perspective(1400px) rotateX(${b.y < 0 ? -38 : 38}deg)` : ` perspective(1400px) rotateY(${b.x < 0 ? 30 : -30}deg)`,
        );
      });

      // Desktop screen, its light behind it, and its page scrolling on by one screen.
      const gone = ramp(zw, 400, 760);
      const near = ramp(zw, 1500, 1060);
      const winOn = this.put(
        this.wins[i],
        zw,
        S.x - cx,
        S.y - cy,
        Math.min(gate, ramp(zw, 3500, 2500), gone),
        ` perspective(1600px) rotateY(${fix(this.mx * 2.4 * near, 2)}deg) rotateX(${fix(this.my * -1.6 * near, 2)}deg)`,
      );
      const halo = this.halos[i];
      const lit = winOn && gone > 0.003 && zw <= 3500 && near > 0.01;
      this.show(halo, lit);
      if (lit) {
        halo.style.opacity = fix(near, 3);
        halo.style.transform = `translateX(${fix((i % 2 ? -1 : 1) * spec.haloShift * soft(ramp(t, hold[i] - 0.1, hold[i] + 0.5)))}px) scale(${fix(0.55 + 0.45 * soft(near), 3)})`;
      }
      const roll = this.rolls[i];
      const second = project.second && this.ready.has(roll.querySelectorAll("img")[1]) ? 1 : 0;
      const down = second * soft(ramp(t, hold[i] + spec.roll[0], hold[i] + spec.roll[1]));
      if (down !== this.down[i]) {
        this.down[i] = down;
        roll.style.transform = down ? `translateY(${fix(-50 * down, 2)}%)` : "none";
      }

      // Phone: comes from the side, turned away and close to you, then settles in its place.
      const a = 1 - soft(ramp(zw, 2350, 1080));
      const d = zw - 130 - a * 620;
      const pq = 0.87;
      const side = i % 2 ? -1 : 1;
      const x = phone
        ? (S.x + S.px) * pq + side * a * W * 0.5 - cx * (1 + (1 - a) * 0.3)
        : (S.x + S.px) * pq + a * S.w * 0.34 - cx * (1 + (1 - a) * 0.3);
      const turnY = (phone ? side : 1) * -58 * a;
      const turnZ = (phone ? side : 1) * 7 * a;
      this.put(
        this.phones[i],
        d,
        x,
        (S.y + S.py) * pq - a * 60 - cy,
        Math.min(gate, ramp(zw, 2700, 2300), gone),
        ` scale(${pq}) perspective(1200px) rotateY(${fix(turnY + this.mx * 4 * near, 2)}deg) rotateZ(${fix(turnZ, 2)}deg)`,
      );
      this.words(i, cam, z + spec.wordsIn[0], z + spec.wordsIn[1], z + SITE - 975, z + SITE - 880);
    }
  }

  /** Moonrise. d0 is how far away the last stop still is: the moon comes first, then its light opens over the wall. */
  private finale(cam: number, cx: number, cy: number) {
    const { W, H, spec } = this;
    const { fin } = this.path;
    const d0 = fin - cam;
    const q = this.q;
    const hv = this.hv;
    const k = spec.wallScale(W, H);
    const size = clamp(Math.min(W / 1440, H / 880), 0.74, 1.15);
    const s = 1010 / Math.max(d0, 600);
    const open = soft(ramp(d0, spec.open, 1040));
    const there = ramp(d0, 3330, 2780);
    const seen = there > 0.002 && q < 1;
    const run = seen && !(this.out > 0.16);
    if (run !== this.running) {
      this.running = run;
      this.wallbox.toggleAttribute("data-run", run);
      this.ring.toggleAttribute("data-run", run);
      if (run) this.wake(P.wakeFirst);
      else clearTimeout(this.waker);
    }
    if (seen && !this.wallSeen) {
      this.wallSeen = true;
      this.onWall();
    }
    // Real colours after the wine ones, once the wall is on screen.
    if (seen && !this.realAsked) {
      this.realAsked = true;
      void (this.loaded.get("wine") ?? Promise.resolve()).then(() => {
        if (!this.dead) this.load("real");
      });
    }

    // The button. It sways and leans with the camera on the way in.
    const grow = size * s;
    const calm = 1 - glide(ramp(q, 0.06, 1));
    const px = calm * (this.mx * (6 + hv * 10) - (cx - this.mx * 26) * s);
    const py = calm * (this.my * (4 + hv * 8) - (cy - this.my * 16) * s);
    const turn = calm * this.lean;
    const e = glide(ramp(q, 0.06, 1));
    const r0 = 106 * grow;
    const full = Math.hypot(W / 2, Math.max(H * 0.53, this.VH - H * 0.47)) * 1.03;
    const rad = r0 + (full - r0) * e;
    const button = this.button;
    const far0 = d0 > 2780;
    this.show(button, seen && q < 0.3);
    this.once(button, "pointerEvents", d0 < 1700 ? "auto" : "none");
    this.once(button, "zIndex", far0 ? "6" : "45");
    this.once(this.ring, "zIndex", far0 ? "5" : "44");
    if (seen) {
      button.style.opacity = fix(there, 3);
      button.style.transform = `translate(-50%,-50%) translate(${fix(px)}px,${fix(py)}px) rotate(${fix(turn, 2)}deg) scale(${fix(grow * (1 + hv * 0.035), 4)})`;
      this.label.style.opacity = fix(1 - ramp(q, 0, 0.1), 3);
    }
    const ringOn = seen && this.isReady(this.ring);
    this.show(this.ring, ringOn);
    if (ringOn) {
      this.ring.style.opacity = fix(Math.min(there, 1 - ramp(q, 0.3, 0.75)) * (0.86 + hv * 0.14), 3);
      this.ring.style.transform = `translate(${fix(px)}px,${fix(py)}px) scale(${fix(q ? rad / 106 : grow * (1 + hv * 0.035), 4)})`;
    }
    this.passing.forEach((b, j) => {
      const d = d0 - b.ahead;
      this.put(
        this.passEls[j],
        d,
        b.x * spec.passSpread(W) - cx,
        (b.y * H) / 900 - cy,
        Math.min(ramp(d0, 3100, 2700), ramp(d, 2600, 2000), ramp(d, 180, 380)),
        ` perspective(1200px) rotateY(${b.x < 0 ? 22 : -22}deg)`,
      );
    });

    // The wall comes with the button: a small lit part of it first, the rest as you arrive.
    this.show(this.wallbox, seen);
    this.show(this.night, seen);
    if (seen) {
      this.wallbox.style.opacity = fix(there, 3);
      const far = 1 - open;
      const zz = k * s * (1 + hv * 0.012 + e * 0.5);
      this.wall.style.transform = `translate(${fix(px)}px,${fix(py)}px) rotate(${fix(turn, 2)}deg) scale(${fix(zz, 4)})`;
      const tilt = `rotateX(${fix(this.my * -1.4, 2)}deg) rotateY(${fix(this.mx * 2.4, 2)}deg)`;
      const bend = 6.4 - far * 2.6;
      const R = PITCH / (bend / 57.2958);
      const C = this.cols.length;
      this.cols.forEach((col, j) => {
        const n = j - (C - 1) / 2;
        const an = (n * bend) / 57.2958;
        col.style.transform = `${tilt} translate3d(${fix(Math.sin(an) * R + n * e * 90)}px,${fix(far * 46 * (Math.abs(n) % 2 ? 1 : -1))}px,${fix((1 - Math.cos(an)) * R - 70 - far * Math.abs(n) * 60 + e * 120)}px) rotateY(${fix(-n * bend, 2)}deg)`;
      });
      this.night.style.transform = `translate(${fix(px)}px,${fix(py)}px) scale(${fix(k * s * (spec.pool + open * (4.32 - spec.pool) + hv * 0.7 + e * 3), 4)})`;
    }
    const last = Math.min(ramp(cam, fin - 1420, fin - 1060), 1 - ramp(q, 0, 0.16));
    this.show(this.end, last > 0.01);
    if (last > 0.01) {
      this.end.style.opacity = fix(last, 3);
      this.end.style.transform = `translateY(${fix((1 - last) * 40)}px)`;
    }
    this.floor.style.opacity = fix(soft(ramp(d0, 1900, 1100)) * (1 - ramp(q, 0, 0.5)), 3);

    // Click: the moon turns into a round window with a thin lit edge, onto ink; then /work.
    this.show(this.disc, q > 0 && q < 1);
    this.show(this.window, q > 0);
    if (q > 0) {
      const ox = W / 2 + px;
      const oy = H * 0.47 + py;
      this.disc.style.opacity = fix(ramp(q, 0, 0.1), 3);
      this.disc.style.transform = `translate(${fix(ox - 200)}px,${fix(oy - 200)}px) scale(${fix((rad + 2.5 + e * 5) / 200, 4)})`;
      this.window.style.opacity = fix(ramp(q, 0.02, 0.2), 3);
      this.window.style.clipPath = q >= 1 ? "none" : `circle(${fix(rad)}px at ${fix(ox)}px ${fix(oy)}px)`;
    }
  }

  /** Real colours: the posters light up outwards from the moon. */
  private bloom(on: boolean) {
    if (this.blooming === on) return;
    this.blooming = on;
    const b = this.sticky.getBoundingClientRect();
    const x = b.left + b.width / 2;
    const y = b.top + this.H * 0.47;
    clearTimeout(this.waker);
    this.posters.forEach((poster) => {
      const real = this.realImg(poster);
      if (on && !(real && this.ready.has(real))) return;
      const c = poster.getBoundingClientRect();
      const far = Math.hypot(c.left + c.width / 2 - x, c.top + c.height / 2 - y);
      if (real) real.style.transitionDelay = `${fix(on ? far * 0.7 : Math.max(0, 260 - far * 0.3), 0)}ms`;
      poster.toggleAttribute("data-on", on);
    });
    if (!on) this.wake(P.wakeAfterBloom);
  }

  /** Without pointing at it, one poster at a time wakes by itself. */
  private wake(wait: number) {
    clearTimeout(this.waker);
    this.waker = window.setTimeout(() => {
      if (this.dead || !this.running || this.blooming) return;
      const b = this.sticky.getBoundingClientRect();
      const ok = this.posters.filter((poster) => {
        const real = this.realImg(poster);
        if (poster.hasAttribute("data-on") || !real || !this.ready.has(real)) return false;
        const c = poster.getBoundingClientRect();
        const x = (c.left + c.width / 2 - b.left) / b.width;
        const y = (c.top + c.height / 2 - b.top) / this.H;
        return x > 0.06 && x < 0.94 && y > 0.1 && y < 0.66 && Math.abs(x - 0.5) > 0.12;
      });
      const poster = ok[Math.floor(Math.random() * ok.length)];
      if (poster && this.path.fin - this.cam < 1300) {
        const real = this.realImg(poster);
        if (real) real.style.transitionDelay = "0ms";
        poster.setAttribute("data-on", "");
        window.setTimeout(() => {
          if (!this.blooming) poster.removeAttribute("data-on");
        }, P.wakeFor);
      }
      this.wake(P.wakeEvery);
    }, wait);
  }
}
