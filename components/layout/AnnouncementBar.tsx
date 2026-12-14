"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useRef, type ReactNode } from "react";
import { ANNOUNCEMENT_PRESET } from "@/components/motion";
import { prefersReducedMotion } from "@/components/motion/env";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { announcements, type Announcement } from "@/content/site";
import { cn } from "@/lib/utils";

/**
 * The ink strip above the navbar, on every page but home. It sits in the page
 * flow (not sticky), so it scrolls away and the sticky navbar takes the top.
 */
export function AnnouncementBar() {
  if (announcements.length === 0) return null;
  return (
    <AnnouncementVisibility>
      <Bar items={announcements} />
    </AnnouncementVisibility>
  );
}

/** Home hides the strip but keeps the same track and animation for the next page. */
function AnnouncementVisibility({ children }: { children: ReactNode }) {
  const hidden = usePathname() === "/";
  return (
    <div hidden={hidden} data-announcement-bar={hidden ? undefined : ""}>
      {children}
    </div>
  );
}

/** Enough copies of the list that one half of the track is always wider than a 1920px screen. */
const ITEMS_PER_HALF = 4;

function Bar({ items }: { items: Announcement[] }) {
  const barRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // Same loop as the motion kit's Marquee: two identical halves slide by 50%
  // and repeat. The duration comes from the track's width, so it moves at the
  // same speed (px per second) on every screen. Reduced motion: it stays still.
  useGSAP(
    (_, contextSafe) => {
      const bar = barRef.current;
      const track = trackRef.current;
      if (!bar || !track || !contextSafe || prefersReducedMotion()) return;

      const tween = gsap.fromTo(
        track,
        { xPercent: 0 },
        { xPercent: -50, ease: "none", repeat: -1, paused: true },
      );

      // A hidden track has no width. Keep its previous duration and position on Home.
      const observer = new ResizeObserver(() => {
        const width = track.scrollWidth;
        if (width > 0) tween.duration(width / 2 / ANNOUNCEMENT_PRESET.pxPerSecond);
      });
      observer.observe(track);

      const visibility = new IntersectionObserver(([entry]) => {
        tween.paused(!entry.isIntersecting);
      });
      visibility.observe(bar);

      // Hovering eases it to a stop so the links are easy to click (mouse only).
      const easeTo = (timeScale: number) =>
        contextSafe((event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          gsap.to(tween, { timeScale, ...ANNOUNCEMENT_PRESET.hover, overwrite: true });
        });
      const slowDown = easeTo(0);
      const speedUp = easeTo(1);
      bar.addEventListener("pointerenter", slowDown);
      bar.addEventListener("pointerleave", speedUp);

      return () => {
        observer.disconnect();
        visibility.disconnect();
        bar.removeEventListener("pointerenter", slowDown);
        bar.removeEventListener("pointerleave", speedUp);
      };
    },
    { scope: barRef },
  );

  const copies = Math.max(1, Math.ceil(ITEMS_PER_HALF / items.length));
  const half = Array.from({ length: copies }, () => items).flat();

  const renderHalf = (key: string) => (
    <div key={key} className="flex items-center">
      {half.map((item, idx) => (
        <Fragment key={idx}>
          <span className="flex items-center gap-2.5 px-6 md:px-8">
            <span className="text-ivory/65">{item.text}</span>
            <Link
              href={item.link.href}
              tabIndex={-1}
              className="font-semibold text-ivory decoration-ivory/40 underline-offset-4 hover:underline"
            >
              {item.link.label}
            </Link>
          </span>
          <Sparkle />
        </Fragment>
      ))}
    </div>
  );

  return (
    <aside
      ref={barRef}
      aria-label="Announcements"
      className="relative z-51 flex h-banner items-center overflow-hidden bg-ink text-[0.8125rem] leading-none text-ivory md:text-sm"
    >
      {/* What mouse users see; the list below is the real content. */}
      <div ref={trackRef} aria-hidden="true" className="flex w-max items-center whitespace-nowrap">
        {renderHalf("a")}
        {renderHalf("b")}
      </div>

      {/* For screen readers and keyboards. A focused link shows over the bar. */}
      <ul>
        {items.map((item) => (
          <li key={item.link.href}>
            <Link
              href={item.link.href}
              className={cn(
                "pointer-events-none absolute inset-0 flex items-center justify-center gap-2 bg-ink px-5 text-center leading-snug opacity-0",
                "focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ivory",
              )}
            >
              <span className="line-clamp-2">
                <span className="text-ivory/65">{item.text}</span>{" "}
                <span className="font-semibold text-ivory">{item.link.label}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}

/** Small four-point sparkle between announcements. */
function Sparkle() {
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true" className="size-2.5 shrink-0 fill-wine-light">
      <path d="M5 0C5.6 3.4 6.6 4.4 10 5C6.6 5.6 5.6 6.6 5 10C4.4 6.6 3.4 5.6 0 5C3.4 4.4 4.4 3.4 5 0Z" />
    </svg>
  );
}
