/** The paper's cut top corners and round bottom ones (the .tag-paper mask and radius in globals.css). */
const CUT = { a: 55, b: 46, c: 39.6, d: 6.4, foot: 16 } as const;
/** The hole's edge (between the mask's 8.5px and 9.5px). */
const R = 9;
/** Far enough to fill the screen at the zoom where the drawing comes in. */
const FAR = 5000;
const CLIP_ID = "through-tag-outside";

export type Drawing = {
  svg: SVGSVGElement;
  /** Moved and scaled each frame by the camera (screen px). */
  cam: SVGGElement;
};

const ns = "http://www.w3.org/2000/svg";

function el<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number> = {}) {
  const node = document.createElementNS(ns, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

/** A circle as a sub-path, to cut a hole with fill-rule evenodd. */
const circle = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** The paper's outline, from its top-left corner. */
function paperPath(w: number, h: number) {
  const { a, b, c, d, foot } = CUT;
  return (
    `M${a} 0H${w - a}Q${w - b} 0 ${w - c} ${d}L${w - d} ${c}Q${w} ${b} ${w} ${a}` +
    `V${h - foot}A${foot} ${foot} 0 0 1 ${w - foot} ${h}H${foot}A${foot} ${foot} 0 0 1 0 ${h - foot}` +
    `V${a}Q0 ${b} ${d} ${c}L${c} ${d}Q${b} 0 ${a} 0Z`
  );
}

const clear = (colour: string) => colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour);

/** A paint as one colour: a gradient's last stop (the plum tag's, around its hole). */
function fillOf(node: Element): string {
  const cs = getComputedStyle(node);
  if (!clear(cs.backgroundColor)) return cs.backgroundColor;
  return cs.backgroundImage.match(/rgba?\([^)]*\)/g)?.at(-1) ?? cs.backgroundColor;
}

const onScreen = (r: DOMRect) =>
  r.width > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;

/** A pole, as it is on screen (not turned with its tag). */
function pole(node: HTMLElement | null) {
  if (!node || node.getClientRects().length === 0) return null;
  const r = node.getBoundingClientRect();
  if (!onScreen(r)) return null;
  return el("rect", { x: r.left, y: r.top, width: r.width, height: r.height, fill: getComputedStyle(node).backgroundColor });
}

/**
 * One tag, in its own coordinates around the centre of its hole, turned as
 * far as it hangs off straight: the thread behind, the paper with its hole,
 * the eyelet, and the thread in front, which runs into the hole. The flown
 * tag has no eyelet (the ring takes over) and its thread stops at the hole's
 * edge (clipped in a group with no transform of its own, so the clip is in
 * the tag's coordinates).
 */
function tagDrawing(hang: HTMLElement, flown: boolean) {
  const tag = hang.firstElementChild as HTMLElement | null;
  const shadow = tag?.querySelector<HTMLElement>(".tag-shadow");
  const paper = shadow?.querySelector<HTMLElement>(".tag-paper");
  const eyelet = tag?.querySelector<HTMLElement>(".tag-eyelet");
  if (!tag || !shadow || !paper || !eyelet) return null;
  const er = eyelet.getBoundingClientRect();
  if (er.width === 0 || (!flown && !onScreen(hang.getBoundingClientRect()))) return null;

  const ex = eyelet.offsetLeft + eyelet.offsetWidth / 2;
  const ey = eyelet.offsetTop + eyelet.offsetHeight / 2;
  const left = shadow.offsetLeft + paper.offsetLeft - ex;
  const top = shadow.offsetTop + paper.offsetTop - ey;
  const turn = getComputedStyle(hang).transform;
  const m = turn && turn !== "none" ? new DOMMatrix(turn) : null;
  const angle = m ? (Math.atan2(m.b, m.a) * 180) / Math.PI : 0;
  const place = `translate(${er.left + er.width / 2} ${er.top + er.height / 2}) rotate(${angle.toFixed(3)})`;
  const group = el("g", { transform: place });

  const thread = (node: SVGSVGElement) => {
    const cs = getComputedStyle(node);
    const vb = node.viewBox.baseVal;
    const w = parseFloat(cs.width) || 0;
    const h = parseFloat(cs.height) || 0;
    const x = (parseFloat(cs.left) || 0) - ex;
    const y = (parseFloat(cs.top) || 0) - ey;
    return el("path", {
      d: node.querySelector("path")?.getAttribute("d") ?? "",
      transform: `translate(${x} ${y}) scale(${vb?.width ? w / vb.width : 1} ${vb?.height ? h / vb.height : 1})`,
      fill: "none",
      stroke: cs.color,
      "stroke-width": parseFloat(cs.strokeWidth) || 2,
      "stroke-linecap": "round",
    });
  };
  // The flown tag's thread stops at the hole's edge, where the new page shows.
  const threadIn = (node: SVGSVGElement) => {
    if (!flown) return thread(node);
    const outside = el("g", { "clip-path": `url(#${CLIP_ID})` });
    outside.append(thread(node));
    return outside;
  };
  const [behind, front] = Array.from(tag.querySelectorAll<SVGSVGElement>(".tag-thread"));
  if (behind) group.append(threadIn(behind));
  group.append(
    el("path", {
      d: `${paperPath(paper.offsetWidth, paper.offsetHeight)}${circle(-left, -top, R)}`,
      transform: `translate(${left} ${top})`,
      fill: fillOf(paper),
      "fill-rule": "evenodd",
    }),
  );
  if (!flown) {
    const cs = getComputedStyle(eyelet);
    const border = parseFloat(cs.borderTopWidth) || 1.5;
    group.append(
      el("circle", { r: eyelet.offsetWidth / 2 - border / 2, fill: "none", stroke: cs.borderTopColor, "stroke-width": border }),
    );
  }
  if (front) group.append(threadIn(front));
  return { group, place };
}

/**
 * A flat SVG drawing of the price tags around the hole: the page's
 * background, the poles, and each tag on screen (paper, thread, eyelet), the
 * flown one with its hole open. It fades in from about 2.5× to 4.5× zoom and
 * the copy goes after that: drawn again at every zoom, so its edges stay
 * sharp where the copy, one picture scaled up, would blur. No words: they
 * have faded by then. Built from the live tags (`hang` is the flown tag's
 * [data-tag]), on the page's colour.
 */
export function drawTag(hang: HTMLElement, page: string): Drawing | null {
  const rail = hang.closest<HTMLElement>(".tag-rail");
  const flown = tagDrawing(hang, true);
  if (!rail || !flown) return null;

  const svg = el("svg", { "aria-hidden": "true" });
  svg.setAttribute("style", "position:absolute;inset:0;width:100%;height:100%;overflow:visible;visibility:hidden;opacity:0");
  const cam = el("g");
  const outside = `M${-FAR} ${-FAR}H${FAR}V${FAR}H${-FAR}Z${circle(0, 0, R)}`;
  const defs = el("defs");
  const clip = el("clipPath", { id: CLIP_ID, clipPathUnits: "userSpaceOnUse" });
  clip.append(el("path", { d: outside, "clip-rule": "evenodd" }));
  defs.append(clip);

  // The page's own background, with the one hole in it.
  const back = el("path", { d: outside, transform: flown.place, fill: page, "fill-rule": "evenodd" });
  cam.append(back);

  // Desktop: one pole under all the tags. Phone: each tag on its own pole, the first on top.
  const wide = pole(rail.querySelector<HTMLElement>("[data-pole-wide]"));
  if (wide) cam.append(wide);
  for (const slot of Array.from(rail.querySelectorAll<HTMLElement>("[data-slot]")).reverse()) {
    const own = pole(slot.querySelector<HTMLElement>("[data-pole]"));
    if (own) cam.append(own);
    const tag = slot.querySelector<HTMLElement>("[data-tag]");
    const drawn = !tag ? null : tag === hang ? flown : tagDrawing(tag, false);
    if (drawn) cam.append(drawn.group);
  }
  svg.append(defs, cam);
  return { svg, cam };
}
