"use client";
import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

export const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const paraRef = useRef<HTMLParagraphElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.set(sectionRef.current, { autoAlpha: 1 });
    const ctx = gsap.context(() => {
      // Split heading by words + lines
      const splitHeading = new SplitText(headingRef.current, {
        type: "words,lines",
        linesClass: "line-mask",
      });

      // Split paragraph by lines
      const splitPara = new SplitText(paraRef.current, {
        type: "lines",
        linesClass: "line-mask",
      });

      // Overflow hidden on line containers — words clip inside and punch up
      gsap.set([...splitHeading.lines, ...splitPara.lines], {
        overflow: "hidden",
        display: "block",
      });

      // Set initial states
      const isMobile = window.innerWidth < 768;

      gsap.set(splitHeading.words, { yPercent: 100, opacity: 0 });
      gsap.set(splitPara.lines, { yPercent: 100, opacity: 0 });
      gsap.set(scrollRef.current, {
        opacity: 0,
        x: isMobile ? 0 : 40,
        y: isMobile ? 100 : 0
      });

      const tl = gsap.timeline({ paused: true, delay: 0.2 });

      // 1. Heading words rise through line masks
      tl.to(splitHeading.words, {
        yPercent: 0,
        opacity: 1,
        duration: 1.1,
        stagger: 0.2,

      })

        // 2. Para lines reveal
        .to(
          splitPara.lines,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.1,
          },
          "-=0.8"
        )

        // 3. Scroll indicator slides in
        .to(
          scrollRef.current,
          {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
          },
          "-=0.4"
        );

      let playAnimation = () => tl.play();

      if (typeof window !== "undefined") {
        window.addEventListener("loaderComplete", playAnimation);
      }

      return () => {
        if (typeof window !== "undefined") {
          window.removeEventListener("loaderComplete", playAnimation);
        }
        splitHeading.revert();
        splitPara.revert();
        tl.kill();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative opacity-0 h-screen w-screen bg-black flex items-end pt-32 pb-12 px-6 md:px-20 overflow-hidden"
    >
      {/* Background Image */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-50"
        style={{ backgroundImage: "url('https://ik.imagekit.io/bkt3emitco/Gemini_Generated_Image_218bj8218bj8218b.png')" }}
      />

      <div className="relative z-10 w-full flex flex-col justify-end gap-8 md:gap-10">

        {/* Main Heading — SplitText word reveal */}
        <h1
          ref={headingRef}
          className="text-[clamp(2.5rem,10vw,128px)] font-display font-black leading-[1.1] md:leading-none max-w-full lg:max-w-[1400px] tracking-[-0.04em] text-on-background uppercase"
        >
          Digital <br className="hidden md:block" />
          Products <br className="hidden md:block" />
          <span className="text-[#B8B9B9]">That Scale.</span>
        </h1>

        {/* Description & Scroll */}
        <div className="flex flex-col md:flex-row w-full items-start justify-between gap-8 md:gap-12">
          <p
            ref={paraRef}
            className="text-base md:text-xl font-body text-on-surface-variant max-w-[500px]"
          >
            We define the next generation of full-stack digital products through
            meticulous craft and uncompromising engineering logic. From vision to
            deployment.
          </p>

          <div ref={scrollRef} className="flex items-center gap-6">
            <div className="h-px w-16 md:w-24 bg-outline-variant/40" />
            <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant">
              Scroll to explore
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};