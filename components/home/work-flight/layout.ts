/**
 * The work flight's numbers, copied from the approved design (canvas "d2a
 * Work section, 8 directions", page "Final"). Don't re-tune them: change the
 * design first. Distances are in the design's units (the camera's path),
 * times in screens of scroll.
 *
 * Two layouts: phone below 900px wide or when the window is taller than it
 * is wide, desktop otherwise (FLIGHT_LAYOUT_QUERY in presets.ts). They
 * differ in pieces, positions, timing and number of poster columns.
 */

export type FlightLayout = "desktop" | "phone";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const soft = (v: number) => v * v * (3 - 2 * v);
/** The round window's ease (cubic in-out). */
export const glide = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2);

/** Projects are this far apart on the path. */
export const GAP = 3500;
/** Focal length: a piece at distance d is drawn at F / d of its size. */
export const F = 1000;
/** How far into its stretch a project's desktop screen sits. */
export const SITE = 1750;
/** Screens of scroll from the stage's pin to the start of the flight (the zoom into the dot). */
export const ENTRY = 0.8;

type Spec = {
  /** When the camera reaches the first stop. */
  firstStop: number;
  /** How long it rests at a stop: with a second screen, without one. */
  rest: [withSecond: number, without: number];
  /** From one stop to the next project's. */
  travel: number;
  /** From the last stop: the wall arrives, then settles. */
  finale: [arrive: number, settle: number];
  /** Screens after the flight: the end holds, then the next section slides over. */
  tail: number;
  /** The camera's lean (deg), side swing and bob (px) between stops. */
  lean: number;
  swing: number;
  bob: number;
  /** The desktop page scrolls on to its second screen in this window after the stop. */
  roll: [from: number, to: number];
  /** The light behind the desktop screen slides this far (px) to the side away from the words. */
  haloShift: number;
  /** When a project's words come in (path distance after its stretch starts). */
  wordsIn: [from: number, to: number];
  /** How much of the wall is lit while it's far away, and how far away it starts to open. */
  pool: number;
  open: number;
  /** The passing posters' spread, by window width. */
  passSpread: (W: number) => number;
  /** The wall's scale for the window. */
  wallScale: (W: number, H: number) => number;
  /** Each poster column's drift (s for half its height); odd columns drift down. */
  columnSeconds: number[];
};

export const SPECS: Record<FlightLayout, Spec> = {
  desktop: {
    firstStop: 0.94,
    rest: [0.46, 0.26],
    travel: 0.84,
    finale: [1.6, 2.05],
    tail: 2.12,
    lean: 3.2,
    swing: 120,
    bob: 34,
    roll: [0.16, 0.42],
    haloShift: 170,
    wordsIn: [150, 560],
    pool: 1.5,
    open: 2300,
    passSpread: (W) => clamp(W / 1440, 0.8, 1.25),
    wallScale: (W, H) => Math.max(W / 1440, H / 900),
    columnSeconds: [80, 92, 76, 88, 76, 92, 80],
  },
  phone: {
    firstStop: 0.8,
    rest: [0.42, 0.24],
    travel: 0.66,
    finale: [1.4, 1.8],
    tail: 2,
    lean: 2.4,
    swing: 46,
    bob: 20,
    roll: [0.13, 0.37],
    haloShift: 70,
    wordsIn: [250, 620],
    pool: 1.42,
    open: 1800,
    passSpread: (W) => clamp(W / 390, 0.9, 1.7),
    wallScale: (W, H) => Math.max(W / 680, (H / 900) * 0.72),
    columnSeconds: [84, 92, 78],
  },
};

export type FlightPath = {
  /** [t, camera] pairs: where the camera is at each time. */
  stops: [number, number][];
  /** When the camera reaches each project's stop. */
  hold: number[];
  /** The wall's place on the path. */
  fin: number;
  /** When the camera has settled at the wall. */
  end: number;
  /** The tall box's height, in screens. */
  length: number;
};

/** The camera's path for these projects (`second`: whether each has a second screen). */
export function flightPath(layout: FlightLayout, projects: readonly { second?: unknown }[]): FlightPath {
  const spec = SPECS[layout];
  const stops: [number, number][] = [[0, -2950]];
  const hold: number[] = [];
  let t = spec.firstStop;
  projects.forEach((project, i) => {
    hold.push(t);
    stops.push([t, i * GAP + SITE - 1035]);
    t += project.second ? spec.rest[0] : spec.rest[1];
    stops.push([t, i * GAP + SITE - 985]);
    t += spec.travel;
  });
  const fin = projects.length * GAP + 700;
  const last = stops[stops.length - 1][0];
  stops.push([last + spec.finale[0], fin - 1035], [last + spec.finale[1], fin - 985]);
  const end = stops[stops.length - 1][0];
  return { stops, hold, fin, end, length: ENTRY + end + spec.tail };
}

/** The camera's place at time t: eased on long moves, steady at the stops. */
export function fly(stops: FlightPath["stops"], t: number): number {
  let i = 1;
  while (i < stops.length - 1 && t > stops[i][0]) i++;
  const [a, x] = stops[i - 1];
  const [b, y] = stops[i];
  const k = clamp((t - a) / (b - a));
  return x + (y - x) * (y - x > 200 ? k * 0.45 + soft(k) * 0.55 : k);
}

/** One poster's frame on the wall (px): 236 × 315 with a 20px gap. */
export const POSTER = { width: 236, height: 315, gap: 20 } as const;
/** Column pitch on the wall's curve. */
export const PITCH = 256;
