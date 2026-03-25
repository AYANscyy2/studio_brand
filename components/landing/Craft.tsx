"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(SplitText, ScrollTrigger);

export const Craft = () => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const videoRef = useRef<HTMLDivElement>(null);
  const paraRef = useRef<HTMLParagraphElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // --- Heading word opacity scrub ---
      const isMobile = window.innerWidth < 768;

      const splitHeading = new SplitText(headingRef.current, {
        type: "words,lines",
        linesClass: "line-mask",
      });
      gsap.set(splitHeading.words, { opacity: 0.15 });
      gsap.set(videoRef.current, { y: isMobile ? 80 : 350, opacity: 0 });

      const headingTl = gsap.timeline({
        scrollTrigger: {
          trigger: isMobile ? videoRef.current : headingRef.current,
          start: isMobile ? "top 85%" : "top 80%",
          end: isMobile ? "bottom 20%" : "bottom 40%",
          scrub: true,
        },
      });
      headingTl.to(splitHeading.words, { opacity: 1, stagger: 0.2 });
      headingTl.to(
        videoRef.current,
        { y: 0, opacity: 1, duration: 1.5, ease: "power3.out" },
        0
      );

      // --- Paragraph line-by-line slide-in on ScrollTrigger ---
      const splitPara = new SplitText(paraRef.current, {
        type: "lines",
        linesClass: "line-mask",
      });

      // Mask each line so words clip inside and rise through
      gsap.set(splitPara.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitPara.lines, { yPercent: 105, opacity: 0 });
      const tl2 = gsap.timeline({
        scrollTrigger: {
          trigger: paraRef.current,
          start: "top 60%",   // fires when para top hits 50% viewport
          toggleActions: "play none none none",
        },
      });
      tl2.to(splitPara.lines, {
        yPercent: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",

      });
      tl2.to(".button", { y: 0, opacity: 1, duration: 1, ease: "power3.out" }, 0);

      return () => {
        splitHeading.revert();
        splitPara.revert();
        headingTl.kill();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="w-full bg-background py-24 md:py-40 flex flex-col px-6 md:px-20 items-center"
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-24 items-center">

        {/* Left Content */}
        <div className="flex flex-col gap-12 order-2 lg:order-1">
          <div className="flex flex-col gap-6">
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
              The Craft
            </span>
            <h2
              ref={headingRef}
              className="text-[clamp(2.5rem,6vw,5rem)] font-display font-black leading-[1.05] tracking-[-0.03em] text-on-background uppercase"
            >
              Interfaces that breathe.<br />
              Systems that scale.
            </h2>
          </div>

          {/* Paragraph — lines slide in when top hits 50% */}
          <p
            ref={paraRef}
            className="text-lg md:text-xl font-body text-on-surface-variant max-w-[540px] leading-relaxed"
          >
            A beautiful interface is a hollow promise without a robust backbone.
            We bridge the gap between aesthetic excellence and technical rigor,
            ensuring every pixel is backed by high-performance architecture. Our
            process is a dialogue between design and engineering.
          </p>

          {/* Philosophy CTA */}
          <motion.button
            whileHover="hover"
            className="button opacity-0 translate-y-5 flex items-center gap-6 group w-fit"
            data-cursor="LEARN MORE"
          >
            <div className="relative flex items-center justify-center">
              <div className="w-16 h-16 rounded-full border border-outline-variant/40 group-hover:border-primary transition-colors duration-500" />
              <ArrowUpRight className="absolute w-5 h-5 text-on-background transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-background group-hover:text-primary transition-colors duration-500">
              Our Philosophy
            </span>
          </motion.button>
        </div>

        {/* Right Visual */}
        <div className="relative aspect-square w-full order-1 lg:order-2">
          <motion.div
            ref={videoRef}
            className="w-full h-full relative rounded-3xl overflow-hidden grayscale contrast-125 bg-surface-container-low"
          >
            <video
              src="https://ik.imagekit.io/bkt3emitco/D_A_STUDIO___BRAND_VIDEOd_astu.mp4"
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black via-transparent to-transparent opacity-60" />
          </motion.div>
        </div>

      </div>
    </section>
  );
};