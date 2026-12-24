import { OFFER_FLOAT } from "@/components/layout/floats";
import { WHATSAPP_FLOAT } from "@/components/layout/WhatsAppButton";
import { drawTag, type Drawing } from "./drawing";

export type Point = { x: number; y: number };

/** The parts of a price tag (components/home/PackageTag.tsx, PackageRail.tsx; styles in globals.css). */
export const TAG = {
  hang: "[data-tag]",
  eyelet: ".tag-eyelet",
  words: ".tag-text",
  thread: ".tag-thread",
} as const;

/** The radius of the hole in a tag (the .tag-paper mask in globals.css: transparent to 8.5px, paper from 9.5px). */
export const HOLE = { inner: 8.5, outer: 9.5 } as const;

/**
 * Hooks other code looks up across the whole document (the offer, the navbar's
 * head script, the work flight's, the floating buttons, this flight's link):
 * the copy has none of them, so nothing finds it instead of the page.
 */
const HOOKS = [
  "data-offer-zone",
  "data-offer-prices",
  "data-ink-hero",
  "data-nav",
  "data-whatsapp-float",
  "data-offer-float",
  "data-footer-scene",
  "data-announcement-bar",
  "data-f-box",
  "data-through-tag",
];

/** What a hover, a focus ring or the navbar's look (html[data-nav-look]) changes: held as it is now. */
const LOOK = [
  "color",
  "background-color",
  "border-top-color",
  "border-right-color",
  "border-bottom-color",
  "border-left-color",
  "box-shadow",
  "opacity",
  "outline-color",
  "outline-style",
  "outline-width",
  "outline-offset",
  "text-decoration-color",
  "fill",
  "stroke",
  "scale",
];

/** Page-wide sizes that change when the new page comes in (globals.css): the copy keeps today's. */
const ROOT_SIZES = ["--nav-offset", "--banner-offset"];

export type Copy = {
  layer: HTMLDivElement;
  /** The camera: everything below is one ready-made layer, only moved and scaled. */
  cam: HTMLDivElement;
  /** Under the hole until the new page is in: what's behind the tag, then ink fading in. */
  under: HTMLDivElement;
  ink: HTMLDivElement;
  /** The tags' shadows (box-shadows in the copy, so they can fade). */
  shadows: HTMLElement[];
  /** The flown tag's words. */
  words: HTMLElement | null;
  /** The flat drawing of the tag that takes over from the copy at high zoom. */
  drawing: Drawing;
  /** Still copies of the floating buttons; the hole is cut out of them as it passes. */
  floats: HTMLDivElement;
  /** The thin ring on the hole's edge. */
  ring: SVGSVGElement;
  hoop: SVGCircleElement;
  /** The hole's centre, and the screen's size and centre, in screen px. */
  hole: Point;
  size: { w: number; h: number };
  centre: Point;
};

const px = (n: number) => `${n.toFixed(2)}px`;

function div(style: Partial<CSSStyleDeclaration>): HTMLDivElement {
  const el = document.createElement("div");
  Object.assign(el.style, style);
  return el;
}

function visible(el: Element): DOMRect | null {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight ? r : null;
}

/** "drop-shadow(c x y b) drop-shadow(…)" as a box-shadow, or null if the filter is anything else. */
function shadowOf(filter: string): string | null {
  const parts = filter.match(/drop-shadow\((?:[^()]|\([^()]*\))*\)/g);
  if (!parts || parts.join(" ") !== filter.trim()) return null;
  return parts.map((p) => p.slice("drop-shadow(".length, -1)).join(", ");
}

/** The colour behind an element: its own, or the nearest ancestor's that isn't see-through. */
function backdropOf(el: Element | null): string {
  for (let node = el; node; node = node.parentElement) {
    const bg = getComputedStyle(node).backgroundColor;
    if (bg && bg !== "transparent" && !/rgba\([^)]*,\s*0\)$/.test(bg)) return bg;
  }
  return getComputedStyle(document.body).backgroundColor;
}

type Sticky = { copy: HTMLElement; rect: DOMRect };

/** How far below what the camera can see a part must start before it's left out of the copy (px): room for decorations that reach up. */
const UNSEEN = 200;

/**
 * Copies `orig` into `copy` (a deep clone of it), walking both trees side by
 * side: hooks and ids out, live media as still pictures, the look of
 * anything hovered or focused (and the navbar) held, sticky elements noted
 * so they can be put where the real ones are, drop-shadow filters swapped
 * for box-shadows. A part that starts below `unseen` (screen px), where the
 * camera never looks, goes in empty and unrendered, at its own size: a
 * copy of a whole section would cost a phone a slow first frame. Only below,
 * so nothing that shows can move. Reads the live page only; writes only to
 * the copy.
 */
function copyTree(
  orig: Element,
  copy: Element,
  hold: Element | null,
  out: { stickies: Sticky[]; shadows: HTMLElement[] },
  unseen = Infinity,
) {
  const later: (() => void)[] = [];
  const visit = (o: Element, c: Element, holding: boolean) => {
    for (const hook of HOOKS) c.removeAttribute(hook);
    if (c.id) c.id = `through-tag-${c.id}`;
    if (c.hasAttribute("name")) c.removeAttribute("name");

    if (o !== orig && o instanceof HTMLElement && c instanceof HTMLElement && o.getBoundingClientRect().top > unseen) {
      const { offsetWidth, offsetHeight } = o;
      c.replaceChildren();
      Object.assign(c.style, { contentVisibility: "hidden", boxSizing: "border-box", width: px(offsetWidth), height: px(offsetHeight) });
      return;
    }

    const cs = getComputedStyle(o);
    const style = (c as HTMLElement).style as CSSStyleDeclaration | undefined;
    const holdHere = holding || o === hold;
    if (holdHere && style) for (const prop of LOOK) style.setProperty(prop, cs.getPropertyValue(prop));

    if (cs.position === "sticky" && o !== orig && c instanceof HTMLElement) out.stickies.push({ copy: c, rect: o.getBoundingClientRect() });

    if (cs.filter.includes("drop-shadow") && c instanceof HTMLElement) {
      const shadow = shadowOf(cs.filter);
      if (shadow) {
        const radius = o.firstElementChild ? getComputedStyle(o.firstElementChild).borderRadius : cs.borderRadius;
        const static_ = cs.position === "static";
        later.push(() => {
          c.style.filter = "none";
          if (static_) c.style.position = "relative";
          const box = div({ position: "absolute", inset: "0", borderRadius: radius, boxShadow: shadow, willChange: "opacity" });
          c.prepend(box);
          out.shadows.push(box);
        });
      }
    }

    if (o instanceof HTMLImageElement && c instanceof HTMLImageElement) {
      // In the memory cache: drawn at once. Not loaded yet: not fetched for the copy.
      if (o.complete && o.naturalWidth > 0) {
        c.loading = "eager";
        c.decoding = "sync";
      } else {
        c.removeAttribute("src");
        c.removeAttribute("srcset");
      }
    } else if (o instanceof HTMLSourceElement && c instanceof HTMLSourceElement) {
      const img = o.parentElement?.querySelector("img");
      if (!img || !img.complete || img.naturalWidth === 0) c.removeAttribute("srcset");
    } else if (o instanceof HTMLVideoElement) {
      // The frame on screen now, as a picture (no video in the copy).
      later.push(() => {
        const still = document.createElement("canvas");
        still.className = c.getAttribute("class") ?? "";
        still.style.cssText = c.getAttribute("style") ?? "";
        if (o.readyState >= 2 && o.videoWidth > 0) {
          still.width = o.videoWidth;
          still.height = o.videoHeight;
          try {
            still.getContext("2d")?.drawImage(o, 0, 0);
          } catch {
            /* a frame it may not read: the canvas stays empty */
          }
        }
        c.replaceWith(still);
      });
    } else if (o instanceof HTMLCanvasElement && c instanceof HTMLCanvasElement) {
      later.push(() => {
        try {
          c.getContext("2d")?.drawImage(o, 0, 0);
        } catch {
          /* not a 2D canvas */
        }
      });
    }

    for (let i = 0; i < o.children.length; i++) visit(o.children[i], c.children[i], holdHere);
  };
  visit(orig, copy, false);
  later.forEach((run) => run());
}

/**
 * The lifeless copy of the screen the flight through a price tag flies
 * through (./flight.ts), built in one go on the click: the navbar and the
 * top bar if they're showing and each part of the page that's on screen
 * (plus the one with the tag), where they are now, on the page's own background. Fixed, aria-hidden
 * and inert. Returns null if the tag's hole can't be found.
 *
 * - The hole is cut out of the copy with a mask in the copy's own
 *   coordinates, so it grows with the camera; under it the page's own
 *   background, then ink, until the new page is in.
 * - Sticky elements don't stick in a copy: each is placed where the real one
 *   is (the phone tags).
 * - The floating buttons are still copies over everything, not scaled.
 */
export function buildCopy(tag: HTMLElement, link: HTMLElement): Copy | null {
  const eyelet = tag.querySelector(TAG.eyelet);
  const er = eyelet?.getBoundingClientRect();
  if (!eyelet || !er || er.width === 0) return null;
  const hole = { x: er.left + er.width / 2, y: er.top + er.height / 2 };

  // ── Reads (the live page) ─────────────────────────────────────────────
  const header = document.querySelector<HTMLElement>("header[data-nav]");
  const bar = document.querySelector<HTMLElement>("[data-announcement-bar]");
  const main = document.getElementById("main");
  const footer = main?.nextElementSibling instanceof HTMLElement ? main.nextElementSibling : null;
  const candidates = [...(main ? Array.from(main.children) : []), footer, bar, header].filter(
    (el): el is HTMLElement => el instanceof HTMLElement,
  );
  const pieces = candidates
    .map((el) => ({ el, rect: el.contains(tag) ? el.getBoundingClientRect() : visible(el) }))
    .filter((p): p is { el: HTMLElement; rect: DOMRect } => p.rect !== null);

  const page = backdropOf(tag.parentElement);
  const thread = tag.querySelector(TAG.thread);
  const ringColour = thread ? getComputedStyle(thread).color : getComputedStyle(link).color;
  const rootStyle = getComputedStyle(document.documentElement);
  const floatsOrig = [OFFER_FLOAT, WHATSAPP_FLOAT]
    .map((sel) => document.querySelector(sel)?.parentElement)
    .filter((el): el is HTMLElement => el instanceof HTMLElement && getComputedStyle(el).position === "fixed");
  const drawing = drawTag(tag, page);
  if (!drawing) return null;

  // ── The copy (detached until the end) ─────────────────────────────────
  const out = { stickies: [] as Sticky[], shadows: [] as HTMLElement[] };
  const W = window.innerWidth;
  const H = window.innerHeight;
  // The copy covers the screen and the hole's surroundings, as far as the camera can see.
  const area = {
    left: Math.min(0, hole.x - W),
    top: Math.min(0, hole.y - H),
    right: Math.max(W, hole.x + W),
    bottom: Math.max(H, hole.y + H),
  };

  const layer = div({});
  layer.className = "through-tag";
  layer.setAttribute("aria-hidden", "true");
  layer.inert = true;
  for (const name of ROOT_SIZES) layer.style.setProperty(name, rootStyle.getPropertyValue(name));

  const cam = div({ position: "absolute", left: "0", top: "0", width: "100%", height: "100%", transformOrigin: "0 0", willChange: "transform" });
  const disc = (r: number, background: string) =>
    div({
      position: "absolute",
      left: px(hole.x - r),
      top: px(hole.y - r),
      width: px(2 * r),
      height: px(2 * r),
      borderRadius: "50%",
      background,
    });
  const under = disc(HOLE.outer + 1.5, page);
  const ink = disc(HOLE.outer + 1, "var(--color-ink)");
  ink.style.opacity = "0";
  ink.style.willChange = "opacity";

  const pane = div({
    position: "absolute",
    left: px(area.left),
    top: px(area.top),
    width: px(area.right - area.left),
    height: px(area.bottom - area.top),
    background: page,
  });
  const cut = `radial-gradient(circle at ${px(hole.x - area.left)} ${px(hole.y - area.top)}, transparent ${HOLE.inner}px, #000 ${HOLE.outer}px)`;
  pane.style.setProperty("-webkit-mask-image", cut);
  pane.style.setProperty("mask-image", cut);

  let words: HTMLElement | null = null;
  for (const { el, rect } of pieces) {
    const copy = el.cloneNode(true) as HTMLElement;
    if (el.contains(tag)) {
      // The same tag in the copy (found before the copy changes): its words
      // fade; the ring takes over from its eyelet.
      const path: number[] = [];
      for (let node: Element = tag; node !== el; node = node.parentElement as Element) {
        path.unshift(Array.prototype.indexOf.call(node.parentElement!.children, node));
      }
      const twin = path.reduce<Element>((node, i) => node.children[i], copy);
      words = twin.querySelector<HTMLElement>(TAG.words);
      if (words) words.style.willChange = "opacity";
      const eye = twin.querySelector<HTMLElement>(TAG.eyelet);
      if (eye) eye.style.visibility = "hidden";
    }
    copyTree(el, copy, el === header ? el : link, out, area.bottom + UNSEEN);
    Object.assign(copy.style, {
      position: "absolute",
      inset: "auto",
      left: px(rect.left - area.left),
      top: px(rect.top - area.top),
      width: px(el.offsetWidth),
      height: px(el.offsetHeight),
      margin: "0",
      boxSizing: "border-box",
      // Where it is on screen, the slide of a navbar included: no transform of its own on top.
      transform: "none",
      translate: "none",
      backgroundColor: getComputedStyle(el).backgroundColor,
    });
    pane.append(copy);
  }

  const floats = div({ position: "absolute", inset: "0" });
  for (const el of floatsOrig) {
    const copy = el.cloneNode(true) as HTMLElement;
    copyTree(el, copy, null, { stickies: [], shadows: [] });
    floats.append(copy);
  }

  const ns = "http://www.w3.org/2000/svg";
  const ring = document.createElementNS(ns, "svg");
  ring.setAttribute("style", `position:absolute;inset:0;width:100%;height:100%;overflow:visible;transform-origin:${px(hole.x)} ${px(hole.y)}`);
  const hoop = document.createElementNS(ns, "circle");
  for (const [k, v] of Object.entries({ cx: hole.x, cy: hole.y, r: 12.5, fill: "none", stroke: ringColour, "stroke-width": 1.5 })) {
    hoop.setAttribute(k, String(v));
  }
  ring.append(hoop);

  cam.append(under, ink, pane);
  layer.append(cam, drawing.svg, floats, ring);

  // ── Into the page, then the sticky ones where the real ones are ───────
  document.body.append(layer);
  for (const { copy, rect } of out.stickies) {
    Object.assign(copy.style, { position: "relative", top: "auto", bottom: "auto", left: "auto", right: "auto" });
    const now = copy.getBoundingClientRect();
    copy.style.translate = `${px(rect.left - now.left)} ${px(rect.top - now.top)}`;
  }

  const box = layer.getBoundingClientRect();
  return {
    layer,
    cam,
    under,
    ink,
    shadows: out.shadows,
    words,
    drawing,
    floats,
    ring,
    hoop,
    hole,
    size: { w: box.width, h: box.height },
    centre: { x: box.width / 2, y: box.height / 2 },
  };
}
