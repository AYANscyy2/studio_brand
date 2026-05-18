"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ProjectTechStack } from "@/types/project";

gsap.registerPlugin(ScrollTrigger);

interface ProjectTechnicalProps {
  title: string;
  ethos: string[];
  techStack: ProjectTechStack[];
}

export const ProjectTechnical = ({ title, ethos, techStack }: ProjectTechnicalProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const graphicRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Reveal graphic
      gsap.fromTo(
        graphicRef.current,
        { opacity: 0, scale: 0.8 },
        {
          opacity: 1,
          scale: 1,
          duration: 1.5,
          ease: "back.out(1.2)",
          scrollTrigger: {
            trigger: graphicRef.current,
            start: "top 80%",
          },
        }
      );

      // Spin graphic on scroll
      gsap.to(".abstract-sphere", {
        rotate: 360,
        ease: "none",
        scrollTrigger: {
          trigger: graphicRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      });

      // Reveal ethos lines
      gsap.fromTo(
        ".ethos-item",
        { opacity: 0, x: 30 },
        {
          opacity: 1,
          x: 0,
          duration: 1,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".ethos-container",
            start: "top 80%",
          },
        }
      );

      // Reveal tech stack grid
      gsap.fromTo(
        ".stack-category",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".stack-grid",
            start: "top 85%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="w-full bg-background py-24 md:py-40 px-6 md:px-20">
      <div className="flex flex-col gap-24 md:gap-40">
        
        {/* Top Part: Invisible Engine */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 md:gap-20 items-center">
          
          {/* Left: Graphic */}
          <div ref={graphicRef} className="lg:col-span-6 flex items-center justify-center p-4">
             <div className="relative w-full aspect-square max-w-[500px] flex items-center justify-center">
                {/* Abstract Sphere Placeholder SVG */}
                <svg className="abstract-sphere w-full h-full text-primary opacity-40" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1 1" />
                  <circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 2" />
                  <circle cx="50" cy="50" r="25" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 4" />
                  <path d="M50 5 L50 95 M5 50 L95 50" stroke="currentColor" strokeWidth="0.2" />
                  <circle cx="50" cy="50" r="1" fill="currentColor" />
                </svg>
                {/* Inner Glow */}
                <div className="absolute w-1/2 h-1/2 bg-primary/20 blur-[100px] rounded-full" />
             </div>
          </div>

          {/* Right: Ethos */}
          <div className="lg:col-span-6 flex flex-col gap-12">
            <h2 className="text-4xl md:text-6xl font-display font-black tracking-tighter text-on-background uppercase max-w-md leading-tight">
              {title}
            </h2>
            <div className="ethos-container flex flex-col gap-10">
              {ethos.map((item, i) => {
                const [label, content] = item.split(": ");
                return (
                  <div key={i} className="ethos-item flex flex-col gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">{label}</span>
                    <p className="text-base md:text-lg font-body text-on-background/80 leading-relaxed max-w-lg">
                      {content}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Part: Tech Stack Grid */}
        <div className="flex flex-col gap-12 md:gap-20">
          <div className="flex flex-col gap-4">
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant">ECOSYSTEM</span>
            <h2 className="text-4xl md:text-6xl font-display font-black tracking-tighter text-on-background uppercase">TECH STACK</h2>
          </div>

          <div className="stack-grid grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-24 border-t border-outline-variant/10 pt-12 md:pt-20">
            {techStack.map((stack, i) => (
              <div key={i} className="stack-category flex flex-col gap-10">
                <div className="flex items-center gap-4">
                  <span className="w-10 h-px bg-outline-variant/30" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">{stack.category}</span>
                </div>
                <div className="flex flex-col gap-4">
                  {stack.items.map((item, j) => (
                    <div key={j} className="flex items-end gap-6 group cursor-default">
                      <span className="text-[10px] md:text-xs font-display font-black text-on-surface-variant/40 group-hover:text-primary transition-colors">
                        {(i * stack.items.length + j + 1).toString().padStart(2, "0")}
                      </span>
                      <span className="text-2xl md:text-3xl font-display font-black tracking-tight text-on-background uppercase group-hover:translate-x-2 transition-transform duration-500">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
