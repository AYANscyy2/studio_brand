"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

export const AboutHero = () => {
  const containerRef = useRef<HTMLElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const paraRef = useRef<HTMLParagraphElement>(null);
  const imageFrameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.set(containerRef.current, { autoAlpha: 1 });

    const ctx = gsap.context(() => {
      // Split heading by words + lines
      const splitHeading = new SplitText(headingRef.current, {
        type: "words,lines",
        linesClass: "line-mask",
      });
      gsap.set(splitHeading.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitHeading.words, { yPercent: 110, opacity: 0 });

      // Split paragraph by lines
      const splitPara = new SplitText(paraRef.current, {
        type: "lines",
        linesClass: "line-mask",
      });
      gsap.set(splitPara.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitPara.lines, { yPercent: 105, opacity: 0 });

      // Initial state
      gsap.set(metaRef.current, { opacity: 0, y: 20 });
      gsap.set(imageFrameRef.current, {
        opacity: 0,
        y: 80,
        scale: 1.02,
      });

      // Animation timeline
      const tl = gsap.timeline({ delay: 0.2 });

      // 1. Meta tag reveals
      tl.to(metaRef.current, {
        opacity: 0.6,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
      })

      // 2. Heading words rise through line masks
      .to(
        splitHeading.words,
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.1,
          stagger: 0.06,
          ease: "power4.out",
        },
        "-=0.6"
      )

      // 3. Paragraph lines reveal
      .to(
        splitPara.lines,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: "power3.out",
        },
        "-=0.8"
      )

      // 4. Wide image frame expands and reveals
      .to(
        imageFrameRef.current,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1.2,
          ease: "cubic-bezier(0.16, 1, 0.3, 1)",
        },
        "-=0.7"
      );

      return () => {
        splitHeading.revert();
        splitPara.revert();
        tl.kill();
      };
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative opacity-0 w-full min-h-screen flex flex-col justify-center px-6 md:px-20 lg:px-24 pt-40 pb-20 bg-background text-on-background overflow-hidden"
    >
      {/* Narrative & Entry Typography Stack */}
      <div className="flex flex-col gap-6 md:gap-8 max-w-4xl w-full">
        {/* Category Meta Tag */}
        <div
          ref={metaRef}
          className="text-[10px] md:text-xs font-bold uppercase tracking-[0.4em] text-on-surface-variant"
        >
          Agency Profile
        </div>

        {/* Heading */}
        <h1
          ref={headingRef}
          className="text-[clamp(2.5rem,7.5vw,7rem)] font-display font-black leading-[0.95] tracking-tighter text-on-background uppercase"
        >
          Redefining The <br />
          Digital Canvas <br />
          Through <span className="font-light italic text-on-surface-variant capitalize">Intent.</span>
        </h1>

        {/* Paragraph */}
        <p
          ref={paraRef}
          className="text-base md:text-lg lg:text-xl font-body text-on-surface-variant leading-relaxed max-w-[640px] mt-2"
        >
          We are a boutique collective of designers and engineers crafting high-end digital experiences for those who value the intersection of art and technology.
        </p>
      </div>

      {/* Wide Horizontal Image Frame Section */}
      <div
        ref={imageFrameRef}
        className="w-full mt-12 md:mt-16 aspect-[16/9] md:aspect-[21/9] lg:aspect-[2.39/1] rounded-3xl overflow-hidden grayscale contrast-[1.05] hover:grayscale-0 transition-all duration-[1500ms] group ghost-border bg-surface-container-low ambient-shadow relative"
      >
        <Image
          src="https://ik.imagekit.io/bkt3emitco/Minimalist%20modern%20architecture.svg"
          alt="Redefining the Digital Canvas - Minimalist Modern Architecture"
          fill
          priority
          className="object-cover opacity-85 scale-100 group-hover:scale-102 transition-transform duration-[3000ms] ease-out"
        />
        
        {/* Subtle cinematic gradient overlay */}
        <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent opacity-60 pointer-events-none" />
        
        {/* Top-right tech coordinate */}
        <div className="absolute top-6 right-6 border border-white/10 bg-black/40 backdrop-blur-md px-3.5 py-1.5 rounded-full text-[8px] font-bold uppercase tracking-[0.25em] opacity-0 group-hover:opacity-100 transition-all duration-700 pointer-events-none">
          SYS // 01.ARCH
        </div>
      </div>
    </section>
  );
};
