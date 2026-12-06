"use client";
import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

export const ContactHero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const paraRef = useRef<HTMLParagraphElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.set(sectionRef.current, {
      autoAlpha: 1
    })
    const ctx = gsap.context(() => {

      // Split heading by words + lines — line masks clip the words
      const splitHeading = new SplitText(headingRef.current, {
        type: "words,lines",
        linesClass: "line-mask",
      });
      gsap.set(splitHeading.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitHeading.words, { yPercent: 110, opacity: 0 });

      // Split para by lines
      const splitPara = new SplitText(paraRef.current, {
        type: "lines",
        linesClass: "line-mask",
      });
      gsap.set(splitPara.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitPara.lines, { yPercent: 105, opacity: 0 });

      // Scroll indicator starts hidden
      gsap.set(scrollRef.current, { opacity: 0, x: 30 });

      // Master timeline — same feel as landing hero
      const tl = gsap.timeline({ delay: 0.2 });

      // 1. Heading words punch up through line masks
      tl.to(splitHeading.words, {
        yPercent: 0,
        opacity: 1,
        duration: 1.1,
        stagger: 0.1,
      })

        // 2. Para lines reveal one by one
        .to(
          splitPara.lines,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: "power3.out",
          },
          "-=0.85"
        )

        // 3. Scroll indicator slides in from right
        .to(
          scrollRef.current,
          {
            opacity: 1,
            x: 0,
            duration: 0.7,
            ease: "power3.out",
          },
          "-=0.4"
        );

      return () => {
        splitHeading.revert();
        splitPara.revert();
        tl.kill();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="w-full opacity-0 pt-40 pb-20 text-on-background">
      <div className="mx-auto">
        <div className="flex flex-col gap-8">

          {/* Heading — word reveal */}
          <h1
            ref={headingRef}
            className="text-[clamp(2.5rem,12vw,8rem)] font-display font-black leading-[0.9] tracking-tighter whitespace-pre-line"
          >
            Let&apos;s Build <br className="hidden md:block" />
            Something <br className="hidden md:block" />
            Extraordinary.
          </h1>

          {/* Bottom row */}
          <div className="flex flex-col md:flex-row w-full items-start justify-between gap-10 md:gap-12 mt-4 md:mt-0">

            {/* Para — line reveal */}
            <p
              ref={paraRef}
              className="text-lg md:text-xl font-body text-on-surface-variant max-w-[500px] leading-relaxed"
            >
              We partner with visionary founders to curate digital experiences
              that define industries. Reach out to start the conversation.
            </p>

            {/* Scroll indicator - hidden on small mobile */}
            <div ref={scrollRef} className="hidden sm:flex items-center gap-6 self-end md:self-start">
              <div className="h-px w-16 md:w-24 bg-outline-variant/40" />
              <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant">
                Scroll to Contact
              </span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};