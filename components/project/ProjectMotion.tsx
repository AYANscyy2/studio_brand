"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ProjectMotionProps {
  title: string;
  subtitle: string;
  videoLabel: string;
  duration: string;
  quality: string;
  thumbnail: string;
}

export const ProjectMotion = ({ title, subtitle, videoLabel, duration, quality, thumbnail }: ProjectMotionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const mockupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Reveal header
      gsap.fromTo(
        ".motion-header",
        { opacity: 0, y: 20 },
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

      // Reveal mockup with clip path or scale
      gsap.fromTo(
        mockupRef.current,
        { scale: 0.95, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 1.5,
          ease: "power4.out",
          scrollTrigger: {
            trigger: mockupRef.current,
            start: "top 85%",
          },
        }
      );

      // Parallax effect on image
      gsap.to(".motion-img", {
        yPercent: -10,
        ease: "none",
        scrollTrigger: {
          trigger: mockupRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="w-full bg-background py-24 md:py-40 px-6 md:px-20 overflow-hidden">
      <div className="flex flex-col gap-12 md:gap-20 max-w-[1400px] mx-auto">
        
        {/* Header */}
        <div className="motion-header flex flex-col gap-4">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant">
            {subtitle}
          </span>
          <h2 className="text-4xl md:text-6xl font-display font-black tracking-tighter text-on-background uppercase">
            {title}
          </h2>
        </div>

        {/* Laptop Mockup Placeholder */}
        <div ref={mockupRef} className="relative w-full aspect-video rounded-3xl overflow-hidden bg-surface-container-low group cursor-pointer">
          <Image
            src={thumbnail}
            alt="The system in motion"
            fill
            className="motion-img object-cover opacity-60 grayscale transition-all duration-1000 group-hover:scale-105 group-hover:opacity-80"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 transition-all duration-500 group-hover:scale-110 group-hover:bg-white/20">
              <span className="text-3xl text-white ml-1">▶</span>
            </div>
          </div>
          {/* Progress Bar Mock */}
          <div className="absolute bottom-10 left-10 right-10 h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full w-1/3 bg-white/40" />
          </div>
        </div>

        {/* Footer Meta */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
          <p className="text-sm md:text-base font-body text-on-surface-variant max-w-lg leading-relaxed">
            {videoLabel}
          </p>
          <div className="flex gap-12 md:gap-20">
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">DURATION</span>
              <span className="text-sm md:text-base font-display font-black tracking-tight text-on-background">{duration}</span>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">QUALITY</span>
              <span className="text-sm md:text-base font-display font-black tracking-tight text-on-background">{quality}</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
