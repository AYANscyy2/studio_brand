"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ProjectNextProps {
  title: string;
  slug: string;
}

export const ProjectNext = ({ title, slug }: ProjectNextProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Reveal header
      gsap.fromTo(
        ".next-label",
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
          },
        }
      );

      // Reveal title with scale/y effect
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 50, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1.2,
          ease: "power4.out",
          scrollTrigger: {
            trigger: titleRef.current,
            start: "top 85%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="w-full bg-background pt-24 pb-40 px-6 md:px-20 border-t border-outline-variant/10">
      <div className="flex flex-col items-center justify-center text-center gap-12 group">
        
        <span className="next-label text-[10px] md:text-xs font-bold uppercase tracking-[0.4em] text-on-surface-variant flex items-center gap-6">
          <span className="w-12 h-px bg-outline-variant/30" />
          UP NEXT
          <span className="w-12 h-px bg-outline-variant/30" />
        </span>

        <Link href={`/projects/${slug}`} className="relative overflow-hidden cursor-pointer" data-cursor="NEXT PROJECT">
          <h2
            ref={titleRef}
            className="text-[clamp(3.5rem,10vw,10rem)] font-display font-black tracking-tighter text-on-background uppercase leading-none transition-all duration-700 group-hover:scale-105 group-hover:text-primary"
          >
            {title}
          </h2>
          {/* Subtle underline reveal */}
          <div className="absolute -bottom-4 left-0 w-full h-2 bg-primary origin-left scale-x-0 transition-transform duration-700 ease-kinetic group-hover:scale-x-100" />
        </Link>

      </div>
    </section>
  );
};
