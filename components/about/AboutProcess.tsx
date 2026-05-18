"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Search, PenTool, Code, Rocket } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const PROCESS_STEPS = [
  {
    icon: Search,
    title: "Discovery",
    desc: "We listen before we build. Understanding your business, goals, and audience is step one, always.",
  },
  {
    icon: PenTool,
    title: "Design",
    desc: "Wireframes, UI prototypes, and visual direction, fully approved by you before a line of code is written.",
  },
  {
    icon: Code,
    title: "Development",
    desc: "Clean, scalable code with regular updates. You stay in the loop at every milestone. No surprises.",
  },
  {
    icon: Rocket,
    title: "Deployment",
    desc: "Tested, optimised, and deployed. We handle every technical detail so you can focus on your customers.",
  },
];

export const AboutProcess = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Header reveal
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current.children,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 1.0,
            stagger: 0.15,
            ease: "power3.out",
            scrollTrigger: {
              trigger: headerRef.current,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      // 2. Cards staggered lift reveal
      if (cardsRef.current) {
        const cards = Array.from(cardsRef.current.children);
        gsap.fromTo(
          cards,
          { opacity: 0, y: 60, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.1,
            stagger: 0.12,
            ease: "cubic-bezier(0.16, 1, 0.3, 1)",
            scrollTrigger: {
              trigger: cardsRef.current,
              start: "top 80%",
              toggleActions: "play none none none",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="w-full bg-background py-24 md:py-36 px-6 md:px-20 lg:px-24 border-t border-outline-variant/10 relative overflow-hidden"
    >
      <div className="mx-auto flex flex-col gap-16 md:gap-20">
        
        {/* Header Section */}
        <div
          ref={headerRef}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 w-full"
        >
          <h2 className="text-[2.5rem] md:text-5xl lg:text-6xl font-display font-black leading-none uppercase tracking-tight text-on-background">
            The Process
          </h2>
          
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-[0.25em] text-on-surface-variant max-w-[280px] leading-relaxed md:text-left">
            From initial discovery to technical deployment, we maintain a standard of excellence.
          </p>
        </div>

        {/* Horizontal Process Grid */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full"
        >
          {PROCESS_STEPS.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <div
                key={step.title}
                className="group flex flex-col justify-start items-start gap-8 p-8 md:p-10 rounded-[28px] bg-surface-container-low/30 hover:bg-surface-container-high/40 border border-outline-variant/10 hover:border-primary/20 transition-all duration-700 ease-kinetic hover:-translate-y-2 hover:shadow-[0_15px_40px_-15px_rgba(0,0,0,0.5)] min-h-[340px] md:min-h-[380px]"
              >
                {/* Sleek Custom Icon */}
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-surface-container-high/60 group-hover:bg-primary group-hover:scale-105 transition-all duration-500 ease-kinetic border border-outline-variant/10 group-hover:border-primary">
                  <IconComponent className="w-5 h-5 text-on-background group-hover:text-black transition-colors duration-500" />
                </div>

                {/* Step Title & Description */}
                <div className="flex flex-col gap-2 mt-auto w-full">
                  <span className="text-[9px] font-bold font-mono tracking-widest text-primary/60 uppercase">
                    Pillar // 0{index + 1}
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold font-display text-on-background uppercase tracking-wide group-hover:text-primary transition-colors duration-500">
                    {step.title}
                  </h3>
                  <p className="text-xs md:text-[13px] font-body text-on-surface-variant/70 leading-relaxed mt-2 max-w-[280px] group-hover:text-on-surface-variant transition-colors duration-500">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
