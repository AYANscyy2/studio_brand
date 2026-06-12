"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

import { cn } from "@/lib/utils";

const steps = [
  {
    number: "01",
    title: "DISCOVERY & STRATEGY",
    description: "Deep-dive architectural roadmapping, market positioning, and strategic feasibility audits to align product vision with technical reality."
  },
  {
    number: "02",
    title: "INTERFACE ENGINEERING",
    description: "High-fidelity UX/UI design paired with cinematic motion systems and brand DNA alignment for immersive digital experiences."
  },
  {
    number: "03",
    title: "TECHNICAL BUILD",
    description: "Scalable full-stack development, robust API orchestration, and infrastructure hardening designed for high concurrency environments."
  },
  {
    number: "04",
    title: "AI ORCHESTRATION",
    description: "Custom LLM integration, agentic workflow automation, and predictive analytics pipelines to embed intelligence into every interaction."
  },
  {
    number: "05",
    title: "EVOLUTION & SCALE",
    description: "Continuous performance optimization, rigorous security audits, and global deployment strategies to ensure long-term resilience."
  }
];

export const Process = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate the main vertical line drawing down
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 60%",
            end: "bottom 80%",
            scrub: true,
          },
        }
      );

      // Animate each timeline item
      itemsRef.current.forEach((item, index) => {
        if (!item) return;
        const circle = item.querySelector(".timeline-circle");
        const card = item.querySelector(".timeline-card");
        const hLine = item.querySelector(".timeline-hline");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: item,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        });

        // 1. Pop the circle
        tl.fromTo(
          circle,
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(2)" }
        );

        // 2. Draw the horizontal connecting line
        if (hLine) {
          const isRight = index % 2 === 0;
          tl.fromTo(
            hLine,
            { scaleX: 0, transformOrigin: isRight ? "left center" : "right center" },
            { scaleX: 1, duration: 0.4, ease: "power2.out" },
            "-=0.2"
          );
        }

        // 3. Smooth, soothing vertical fade up for the card
        tl.fromTo(
          card,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 1.2, ease: "power3.out" },
          "-=0.2"
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="w-full bg-[#050505] py-32 md:py-48 px-6 md:px-10 relative border-t border-outline-variant/10 overflow-hidden">
      <div className="max-w-[1200px] mx-auto flex flex-col items-center">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center gap-6 mb-24 md:mb-32">
          <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-on-surface-variant/60">
            Process
          </span>
          <h2 className="text-[clamp(2.5rem,6vw,4.5rem)] font-display font-black leading-[0.95] tracking-tighter text-on-background uppercase max-w-3xl">
            THE ARCHITECTURE<br />OF EXECUTION
          </h2>
        </div>

        {/* Timeline Container */}
        <div className="relative w-full max-w-4xl flex flex-col pt-4 md:pt-12 pb-12">
          
          {/* Background Line */}
          <div className="absolute left-[20px] md:left-1/2 top-0 bottom-0 w-[1px] bg-white/5 md:-translate-x-1/2" />
          
          {/* Animated Line */}
          <div 
            ref={lineRef} 
            className="absolute left-[20px] md:left-1/2 top-0 bottom-0 w-[1px] bg-white/40 md:-translate-x-1/2 origin-top" 
          />

          {/* Timeline Items */}
          {steps.map((step, index) => {
            // Alternate sides: even index = Right side, odd index = Left side
            const isRight = index % 2 === 0;

            return (
              <div 
                key={step.number}
                ref={(el) => { if (el) itemsRef.current[index] = el; }}
                className="relative flex flex-col md:flex-row w-full items-center md:py-16 mb-8 md:mb-0"
              >
                {/* Circle Marker */}
                <div className="timeline-circle absolute left-[20px] md:left-1/2 top-10 md:top-1/2 w-3 h-3 rounded-full bg-[#050505] border-[1.5px] border-white/60 -translate-x-[5px] md:-translate-x-1/2 md:-translate-y-1/2 z-10" />

                {/* Mobile horizontal line */}
                <div className="timeline-hline md:hidden absolute left-[20px] top-10 w-8 h-[1px] bg-white/20 translate-y-1.5 z-0" />

                <div className={`w-full flex ${isRight ? "md:flex-row" : "md:flex-row-reverse"}`}>
                  
                  {/* Empty Half (Desktop) */}
                  <div className="hidden md:block w-1/2" />

                  {/* Content Half */}
                  <div className={`w-full md:w-1/2 pl-[50px] md:pl-0 flex items-center relative ${isRight ? "md:justify-start" : "md:justify-end"}`}>
                    
                    {/* Desktop Connecting Line */}
                    <div className={`timeline-hline hidden md:block absolute top-1/2 h-[1px] bg-white/20 w-16 z-0 ${isRight ? "left-0" : "right-0"}`} />

                    {/* The Card */}
                    <div className={`timeline-card relative z-10 flex flex-col gap-3 md:gap-4 p-8 md:p-10 rounded-2xl bg-gradient-to-br from-white/[0.04] to-transparent bg-[#0a0a0a] border border-white/5 w-full max-w-[420px] hover:-translate-y-1 transition-transform duration-500 shadow-2xl ${isRight ? "md:ml-16" : "md:mr-16"}`}>
                      <span className="text-[11px] font-mono font-bold tracking-widest text-on-surface-variant/50">
                        {step.number}
                      </span>
                      <h3 className="text-xl md:text-2xl font-display font-black uppercase text-on-background tracking-tight leading-tight">
                        {step.title}
                      </h3>
                      <p className="text-xs md:text-sm font-body text-on-surface-variant/60 leading-relaxed font-medium">
                        {step.description}
                      </p>
                    </div>

                  </div>
                </div>

              </div>
            );
          })}

        </div>
      </div>
    </section>
  );
};
