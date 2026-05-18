"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

export const AboutPhilosophy = () => {
  const sectionRef = useRef<HTMLElement>(null);
  
  // Refs for Left Column
  const leftHeadingRef = useRef<HTMLHeadingElement>(null);
  const leftLineRef = useRef<HTMLDivElement>(null);

  // Refs for Pillar 01
  const num1Ref = useRef<HTMLSpanElement>(null);
  const heading1Ref = useRef<HTMLHeadingElement>(null);
  const para1Ref = useRef<HTMLParagraphElement>(null);
  const imageFrame1Ref = useRef<HTMLDivElement>(null);

  // Refs for Pillar 02
  const num2Ref = useRef<HTMLSpanElement>(null);
  const heading2Ref = useRef<HTMLHeadingElement>(null);
  const para2Ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // --- LEFT COLUMN ENTRANCE ---
      const leftTl = gsap.timeline({
        scrollTrigger: {
          trigger: leftHeadingRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      });

      leftTl.fromTo(
        leftHeadingRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1.0, ease: "power3.out" }
      ).fromTo(
        leftLineRef.current,
        { scaleX: 0, transformOrigin: "left center" },
        { scaleX: 1, duration: 0.8, ease: "power3.out" },
        "-=0.6"
      );

      // --- PILLAR 01 ENTRANCE ---
      const p1Tl = gsap.timeline({
        scrollTrigger: {
          trigger: num1Ref.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      });

      // Split Pillar 01 text
      const splitHeading1 = new SplitText(heading1Ref.current, {
        type: "words,lines",
        linesClass: "line-mask",
      });
      gsap.set(splitHeading1.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitHeading1.words, { yPercent: 110, opacity: 0 });

      const splitPara1 = new SplitText(para1Ref.current, {
        type: "lines",
        linesClass: "line-mask",
      });
      gsap.set(splitPara1.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitPara1.lines, { yPercent: 105, opacity: 0 });

      p1Tl.fromTo(
        num1Ref.current,
        { opacity: 0, y: 20 },
        { opacity: 0.15, y: 0, duration: 0.8, ease: "power3.out" }
      )
      .to(
        splitHeading1.words,
        { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.05, ease: "power3.out" },
        "-=0.6"
      )
      .to(
        splitPara1.lines,
        { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: "power3.out" },
        "-=0.7"
      )
      .fromTo(
        imageFrame1Ref.current,
        { opacity: 0, y: 40, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 1.0, ease: "cubic-bezier(0.16, 1, 0.3, 1)" },
        "-=0.6"
      );

      // --- PILLAR 02 ENTRANCE ---
      const p2Tl = gsap.timeline({
        scrollTrigger: {
          trigger: num2Ref.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      });

      // Split Pillar 02 text
      const splitHeading2 = new SplitText(heading2Ref.current, {
        type: "words,lines",
        linesClass: "line-mask",
      });
      gsap.set(splitHeading2.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitHeading2.words, { yPercent: 110, opacity: 0 });

      const splitPara2 = new SplitText(para2Ref.current, {
        type: "lines",
        linesClass: "line-mask",
      });
      gsap.set(splitPara2.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitPara2.lines, { yPercent: 105, opacity: 0 });

      p2Tl.fromTo(
        num2Ref.current,
        { opacity: 0, y: 20 },
        { opacity: 0.15, y: 0, duration: 0.8, ease: "power3.out" }
      )
      .to(
        splitHeading2.words,
        { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.05, ease: "power3.out" },
        "-=0.6"
      )
      .to(
        splitPara2.lines,
        { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: "power3.out" },
        "-=0.7"
      );

      return () => {
        splitHeading1.revert();
        splitPara1.revert();
        splitHeading2.revert();
        splitPara2.revert();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="w-full bg-background py-24 md:py-40 flex flex-col px-6 md:px-20 lg:px-24 border-t border-outline-variant/10 relative overflow-hidden"
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-[1fr_2.2fr] gap-16 lg:gap-24 items-start">
        
        {/* Left Column: Sticky Section Title */}
        <div className="lg:sticky lg:top-40 h-fit flex flex-col items-start gap-4">
          <h2
            ref={leftHeadingRef}
            className="text-display-lg font-black tracking-tighter text-on-background uppercase lg:normal-case font-display leading-[0.95]"
          >
            Our <br className="hidden lg:block" /> Philosophy
          </h2>
          {/* Accent Line matching the reference picture */}
          <div
            ref={leftLineRef}
            className="w-14 h-[3px] bg-on-background mt-4"
          />
        </div>

        {/* Right Column: Dynamic Pillars Narrative */}
        <div className="flex flex-col gap-24 lg:gap-32">
          
          {/* Pillar 01 */}
          <div className="flex flex-col gap-6 items-start w-full">
            <span
              ref={num1Ref}
              className="text-7xl md:text-8xl font-display font-black text-on-surface-variant opacity-15 leading-none select-none"
            >
              01
            </span>
            <h3
              ref={heading1Ref}
              className="text-xl md:text-2xl font-bold font-display text-on-background tracking-wide"
            >
              The Interface: Emotional Precision
            </h3>
            <p
              ref={para1Ref}
              className="text-base md:text-lg font-body text-on-surface-variant leading-relaxed max-w-[680px]"
            >
              We believe a user interface should feel like a curated gallery. Every pixel is a decision. We prioritize massive negative space and cinematic typography to create interfaces that breathe and command attention without shouting.
            </p>
            
            {/* Horizontal Parallax Image Frame */}
            <div
              ref={imageFrame1Ref}
              className="w-full mt-6 aspect-[16/9] md:aspect-[21/10] rounded-3xl overflow-hidden grayscale contrast-[1.05] hover:grayscale-0 transition-all duration-[1500ms] group ghost-border bg-surface-container-low ambient-shadow relative"
            >
              <Image
                src="https://ik.imagekit.io/bkt3emitco/Abstract%20light%20and%20shadow(2).svg"
                alt="The Interface: Emotional Precision - Abstract Art"
                fill
                className="object-cover opacity-80 scale-100 group-hover:scale-103 transition-transform duration-[3000ms] ease-out"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent opacity-50 pointer-events-none" />
            </div>
          </div>

          {/* Pillar 02 */}
          <div className="flex flex-col gap-6 items-start w-full">
            <span
              ref={num2Ref}
              className="text-7xl md:text-8xl font-display font-black text-on-surface-variant opacity-15 leading-none select-none"
            >
              02
            </span>
            <h3
              ref={heading2Ref}
              className="text-xl md:text-2xl font-bold font-display text-on-background tracking-wide"
            >
              The Backend: Invisible Architecture
            </h3>
            <p
              ref={para2Ref}
              className="text-base md:text-lg font-body text-on-surface-variant leading-relaxed max-w-[680px]"
            >
              Our engineering is the silent foundation of beauty. We architect systems that are performant, secure, and infinitely scalable, ensuring that the luxury of the surface is matched by the integrity of the core.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
};
