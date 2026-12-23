import { cn } from "@/lib/utils";

/**
 * The footer's moon: an Ink disc with a ring of gold and rose light, and a
 * bright spot on the ring that turns with it. Sized and placed by the CSS
 * variables of .footer-scene (globals.css); fills its parent, the sky (or
 * the sky's reflection). FooterScene moves `[data-eclipse-rise]` as you
 * scroll; the ring drifts by CSS (.eclipse-drift).
 *
 * The ring image is square with the ring centred at 36.14% of its side,
 * so its side is the radius × 2.767 and the disc under it fits exactly.
 */
export function Eclipse({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" data-eclipse-rise className={cn("pointer-events-none absolute inset-0 will-change-transform", className)}>
      <div className="absolute top-[calc(var(--moon-y)_-_var(--moon-r))] left-[calc(50%_-_var(--moon-r))] size-[calc(var(--moon-r)_*_2)] rounded-full bg-ink" />
      <div className="eclipse-drift absolute top-[calc(var(--moon-y)_-_var(--ring-side)_/_2)] left-[calc(50%_-_var(--ring-side)_/_2)] size-(--ring-side)">
        <picture>
          <source media="(min-width: 64rem)" type="image/avif" srcSet="/footer/eclipse-ring.avif" />
          <source media="(min-width: 64rem)" type="image/webp" srcSet="/footer/eclipse-ring.webp" />
          <source type="image/avif" srcSet="/footer/eclipse-ring-phone.avif" />
          <img
            src="/footer/eclipse-ring-phone.webp"
            alt=""
            width={900}
            height={900}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="block size-full select-none"
          />
        </picture>
        {/* Upper right of the ring: x + 73.2% of the radius, y − 68.2%. */}
        <div className="eclipse-flare absolute top-[calc(50%_-_var(--moon-r)_*_0.682_-_var(--flare-size)_/_2)] left-[calc(50%_+_var(--moon-r)_*_0.732_-_var(--flare-size)_/_2)] size-(--flare-size)" />
      </div>
    </div>
  );
}
