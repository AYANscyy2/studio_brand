"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

interface ProjectHeroProps {
  label: string;
  year: string;
  title: string;
  subtitle: string;
}

export const ProjectHero = ({ label, year, title, subtitle }: ProjectHeroProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Meta reveal
      gsap.fromTo(
        metaRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay: 0.2 }
      );

      // Title word reveal
      const splitTitle = new SplitText(titleRef.current, {
        type: "words,lines",
        linesClass: "line-mask",
      });
      gsap.set(splitTitle.lines, { overflow: "hidden", display: "block" });
      gsap.fromTo(
        splitTitle.words,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.2,
          stagger: 0.08,
          ease: "power4.out",
          delay: 0.4,
        }
      );

      // Subtitle reveal
      const splitSubtitle = new SplitText(subtitleRef.current, {
        type: "words",
      });
      gsap.fromTo(
        splitSubtitle.words,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          stagger: 0.03,
          ease: "power2.out",
          delay: 1,
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="w-full min-h-[70vh] flex flex-col justify-center px-6 md:px-20 pt-40 pb-20 bg-background"
    >
      <div className="flex flex-col gap-6 md:gap-8">
        <div
          ref={metaRef}
          className="flex items-center gap-4 text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-on-surface-variant"
        >
          <span>{label}</span>
          <span className="w-8 h-px bg-outline-variant" />
          <span>{year}</span>
        </div>

        <h1
          ref={titleRef}
          className="text-[clamp(3.5rem,12vw,12rem)] font-display font-black tracking-tighter text-on-background uppercase leading-[0.85] -ml-1 md:-ml-2"
        >
          {title}
        </h1>

        <p
          ref={subtitleRef}
          className="text-lg md:text-2xl font-body text-on-surface-variant max-w-2xl leading-relaxed mt-4"
        >
          {subtitle}
        </p>
      </div>
    </section>
  );
};
