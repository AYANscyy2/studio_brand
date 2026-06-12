"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(SplitText, ScrollTrigger);

const capabilities = [
  {
    number: "01",
    title: "UI/UX DESIGN",
    description: "Creating digital experiences that are intuitive, emotive, and strategically aligned with your brand's core DNA.",
    tags: ["STRATEGY", "VISUAL IDENTITY"],
    watermark: "UX",
    highlight: false,
  },
  {
    number: "02",
    title: "FULL-STACK PRODUCTS",
    description: "End-to-end engineering optimized for visibility. We build robust architectures that dominate search and scale effortlessly.",
    tags: ["NEXT.JS", "PERFORMANCE"],
    watermark: "DEV",
    highlight: false,
  },
  {
    number: "03",
    title: "AI/ML & AUTOMATION",
    description: "Deploying intelligent systems and workflow automation to streamline your operations and unlock unprecedented efficiency.",
    tags: ["MACHINE LEARNING", "DATA"],
    watermark: "AI",
    highlight: false,
  },
  {
    number: "04",
    title: "DIGITAL CONSULTANCY",
    description: "Strategic technical guidance and architectural oversight to navigate complex landscapes and drive true digital transformation.",
    tags: ["ADVISORY", "GROWTH"],
    watermark: "LEAD",
    highlight: true,
  },
];

export const Capabilities = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const endContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {

      // --- Heading word reveal ---
      const splitHeading = new SplitText(headingRef.current, {
        type: "words,lines",
        linesClass: "line-mask",
      });
      gsap.set(splitHeading.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitHeading.words, { yPercent: 100 });

      gsap.to(splitHeading.words, {
        yPercent: 0,
        duration: 1.0,
        stagger: 2,
        delay: 0.6,
        scrollTrigger: {
          trigger: headingRef.current,
          start: "top 75%",
          toggleActions: "play none none none",
        },
      });

      // --- Subtext line reveal ---
      const splitSub = new SplitText(subRef.current, {
        type: "lines",
        linesClass: "line-mask",
      });
      gsap.set(splitSub.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitSub.lines, { yPercent: 105, opacity: 0 });

      gsap.to(splitSub.lines, {
        yPercent: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: subRef.current,
          start: "top 75%",
          toggleActions: "play none none none",
        },
      });

      // --- Pin header until grid bottom ---
      // Key: trigger = section, end = section bottom, pin = header div
      ScrollTrigger.create({
        trigger: headerRef.current,   // watch the whole section
        start: "top top",              // pin kicks in when section top hits viewport top
        endTrigger: sectionRef.current,   // release when grid bottom exits
        end: () => `bottom ${headerRef.current?.offsetHeight}px`,
        pin: headerRef.current,        // only the header div gets pinned
        pinSpacing: false,             // don't add extra space (grid flows naturally below)
      });

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="w-full bg-black py-24 md:pb-40 md:pt-20 flex flex-col items-center"
    >
      <div className="w-full flex flex-col gap-16 md:gap-24">

        {/* Header — this div gets pinned on desktop */}
        <div
          ref={headerRef}
          className="w-full px-6 md:px-20 bg-black py-10 md:py-12 flex flex-col md:flex-row md:items-end justify-between gap-10 md:gap-12 z-50"
        >
          <h2
            ref={headingRef}
            className="text-[clamp(2.5rem,8vw,7rem)] font-display font-black tracking-tighter text-on-background uppercase leading-none"
          >
            What we do
          </h2>
          <p
            ref={subRef}
            className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant max-w-[300px] leading-relaxed md:text-right"
          >
            End-to-end solutions for visionary brands and scaling enterprises.
          </p>
        </div>

        {/* Grid — scrolls underneath the pinned header */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 px-6 md:px-20 md:grid-cols-2 gap-8 md:gap-12"
        >
          {capabilities.map((cap, index) => (
            <motion.div
              key={cap.number}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.1, ease: [0.7, 0, 0.3, 1] }}
              viewport={{ once: true }}
              data-cursor={cap.highlight ? "START PROJECT" : "VIEW DETAILS"}
              className={cn(
                "relative group overflow-hidden rounded-3xl p-12 flex flex-col gap-12 min-h-[450px] transition-transform duration-700 hover:scale-[1.01]",
                cap.highlight
                  ? "bg-primary text-background"
                  : "bg-surface-container-low text-on-background"
              )}
            >
              <div className={cn(
                "absolute bottom-[-10%] right-[-5%] text-[15rem] font-display font-black tracking-tighter select-none pointer-events-none transition-transform duration-1000 group-hover:scale-110",
                cap.highlight ? "text-background/5" : "text-on-background/5"
              )}>
                {cap.watermark}
              </div>

              <div className="relative z-10 flex flex-col gap-8 h-full">
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-widest",
                  cap.highlight ? "text-background/60" : "text-on-surface-variant"
                )}>
                  {cap.number}
                </span>

                <h3 className="text-4xl md:text-5xl font-display font-black leading-tight max-w-[300px]">
                  {cap.title}
                </h3>

                <p className={cn(
                  "text-body-lg max-w-[380px] mt-auto",
                  cap.highlight ? "text-background/80" : "text-on-surface-variant"
                )}>
                  {cap.description}
                </p>

                <div className="flex gap-4 flex-wrap mt-4">
                  {cap.tags.map(tag => (
                    <span
                      key={tag}
                      className={cn(
                        "text-[9px] font-bold uppercase tracking-widest px-4 py-2 rounded-full border",
                        cap.highlight
                          ? "border-background/20 text-background/80"
                          : "border-outline-variant/20 text-on-surface-variant"
                      )}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
      <div ref={endContainerRef}></div>
    </section>
  );
};