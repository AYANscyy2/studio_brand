import { cn } from "@/lib/utils";

/**
 * Still dust over the sky: [x %, y %, radius px, opacity], from the approved
 * design (drawn at 1440×900). Percentages, so the dots spread over any size
 * and stay round.
 */
const DUST = [
  [65.8, 81.9, 0.9, 0.24], [19.7, 33.3, 1.1, 0.16], [48.1, 69.3, 0.9, 0.36], [11.5, 50.2, 1.1, 0.36],
  [99.5, 16.8, 1.1, 0.24], [24.0, 92.2, 0.9, 0.36], [60.1, 30.0, 0.7, 0.16], [7.3, 24.8, 0.7, 0.36],
  [84.0, 19.3, 1.1, 0.24], [14.4, 45.3, 0.7, 0.36], [31.9, 94.8, 0.9, 0.16], [37.9, 36.0, 0.9, 0.24],
  [48.5, 17.1, 0.7, 0.36], [0.7, 59.0, 0.7, 0.24], [69.9, 28.0, 0.7, 0.16], [60.3, 95.9, 0.7, 0.36],
  [0.5, 26.0, 1.1, 0.16], [28.8, 49.8, 0.7, 0.16], [18.9, 73.6, 0.7, 0.36], [12.0, 77.3, 0.9, 0.36],
  [28.1, 60.0, 0.7, 0.24], [27.3, 84.9, 0.7, 0.36], [82.4, 28.7, 0.7, 0.36], [5.8, 18.3, 0.9, 0.36],
  [97.2, 81.1, 0.7, 0.36], [38.1, 96.0, 1.1, 0.16], [17.2, 92.4, 0.9, 0.16], [23.0, 81.7, 1.1, 0.16],
  [52.0, 88.9, 1.1, 0.36], [80.3, 90.4, 0.7, 0.24], [15.6, 78.7, 0.9, 0.24], [29.9, 57.9, 0.7, 0.36],
  [2.6, 55.3, 1.1, 0.24], [0.1, 61.4, 0.7, 0.16], [31.5, 62.7, 0.9, 0.24], [12.6, 47.1, 1.1, 0.24],
  [14.7, 71.0, 0.7, 0.16], [54.2, 75.9, 0.9, 0.24], [49.2, 92.9, 0.7, 0.36], [9.4, 60.6, 1.1, 0.16],
  [13.6, 98.7, 0.9, 0.36], [53.0, 75.9, 0.9, 0.16], [94.9, 45.2, 0.7, 0.36], [36.8, 15.6, 0.7, 0.16],
  [37.4, 30.9, 0.7, 0.36], [21.0, 13.6, 0.7, 0.16],
] as const;

/**
 * The night behind the /about and /contact heroes: a soft plum glow fading
 * to Ink, with still dust. Place it first inside a `relative isolate` hero.
 * Where the glow sits is the page's choice: set `--glow` (the gradient's
 * size and position) in `className`, per breakpoint, e.g.
 * "[--glow:520px_640px_at_70%_46%] lg:[--glow:900px_760px_at_76%_44%]".
 */
export function NightSky({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10",
        "bg-[radial-gradient(var(--glow),var(--color-night)_0%,var(--color-night-deep)_48%,var(--color-ink)_100%)]",
        className,
      )}
    >
      <svg className="absolute inset-0 size-full" fill="var(--color-sand)">
        {DUST.map(([x, y, r, opacity]) => (
          <circle key={`${x}-${y}`} cx={`${x}%`} cy={`${y}%`} r={r} opacity={opacity} />
        ))}
      </svg>
    </div>
  );
}
