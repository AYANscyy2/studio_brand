"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const AboutCurators = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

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

      // 2. Curators Staggered Entrance
      if (gridRef.current) {
        const items = Array.from(gridRef.current.children);
        gsap.fromTo(
          items,
          { opacity: 0, y: 80, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.2,
            stagger: 0.15,
            ease: "cubic-bezier(0.16, 1, 0.3, 1)",
            scrollTrigger: {
              trigger: gridRef.current,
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
      className="w-full bg-background pt-24 pb-48 md:pb-64 px-6 md:px-20 lg:px-24 border-t border-outline-variant/10 relative overflow-hidden"
    >
      <div className="mx-auto flex flex-col gap-16 md:gap-24">
        
        {/* Section Header */}
        <div ref={headerRef} className="w-full">
          <h2 className="text-[2.5rem] md:text-5xl lg:text-6xl font-display font-black leading-none uppercase tracking-tight text-on-background">
            The Curators
          </h2>
        </div>

        {/* Staggered Offset Curators Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 lg:gap-12 w-full mt-4"
        >
          
          {/* Julian Vance (Creative Director) */}
          <div className="flex flex-col group translate-y-0 transition-transform duration-700 ease-kinetic hover:-translate-y-2">
            {/* Dark Avatar Container */}
            <div className="w-full aspect-[3/4] relative overflow-hidden bg-[#181818] border border-white/5 shadow-2xl transition-all duration-700">
              
              {/* Modern Vector SVG of Julian */}
              <svg
                viewBox="0 0 300 400"
                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Background Shadow Gradient */}
                <rect width="300" height="400" fill="#181818" />
                <circle cx="150" cy="180" r="90" fill="#242424" opacity="0.5" />
                
                {/* Shoulders / Blazer */}
                <path
                  d="M50 330 C50 280, 80 230, 150 230 C220 230, 250 280, 250 330 L250 400 L50 400 Z"
                  fill="#2e2e2e"
                />
                
                {/* Shirt Collar */}
                <path d="M110 230 L150 280 L190 230 Z" fill="#e7e5e4" />
                {/* Collar Inner V-shape */}
                <path d="M125 230 L150 260 L175 230 Z" fill="#181818" />
                
                {/* Neck */}
                <path d="M130 180 L130 240 L170 240 L170 180 Z" fill="#6b6b6b" />

                {/* Face Structure */}
                <path
                  d="M100 130 C100 90, 200 90, 200 130 C200 185, 100 185, 100 130 Z"
                  fill="#7c7c7c"
                />
                {/* Ears */}
                <circle cx="95" cy="140" r="8" fill="#6b6b6b" />
                <circle cx="205" cy="140" r="8" fill="#6b6b6b" />
                
                {/* Hair */}
                <path
                  d="M95 125 C95 80, 205 80, 205 125 C190 100, 110 100, 95 125 Z"
                  fill="#222222"
                />
                <path
                  d="M100 115 C120 70, 180 80, 195 105 C180 95, 120 95, 100 115 Z"
                  fill="#1a1a1a"
                />

                {/* Eyebrows */}
                <path d="M115 125 C120 120, 135 120, 135 125" stroke="#222222" strokeWidth="3" strokeLinecap="round" />
                <path d="M165 125 C165 120, 180 120, 185 125" stroke="#222222" strokeWidth="3" strokeLinecap="round" />

                {/* Eyes */}
                <ellipse cx="125" cy="135" rx="5" ry="3" fill="#222222" />
                <ellipse cx="175" cy="135" rx="5" ry="3" fill="#222222" />

                {/* Nose */}
                <path d="M148 135 L148 155 L154 155" stroke="#4f4f4f" strokeWidth="2.5" strokeLinecap="round" />

                {/* Lips */}
                <path d="M138 168 C144 171, 156 171, 162 168" stroke="#4f4f4f" strokeWidth="2.5" strokeLinecap="round" />
              </svg>

            </div>
            
            {/* Curator Details */}
            <h3 className="text-sm font-bold font-display uppercase tracking-widest text-on-background mt-5 group-hover:text-primary transition-colors duration-500">
              Julian Vance
            </h3>
            <span className="text-[10px] font-bold font-mono tracking-widest text-on-surface-variant uppercase mt-1">
              Founding Partner / Creative Director
            </span>
          </div>

          {/* Elena Moretti (Lead Architect / CTO) */}
          <div className="flex flex-col group md:translate-y-12 transition-transform duration-700 ease-kinetic hover:-translate-y-2 md:hover:translate-y-10">
            {/* Medium Dark Avatar Container */}
            <div className="w-full aspect-[3/4] relative overflow-hidden bg-[#242424] border border-white/5 shadow-2xl transition-all duration-700">
              
              {/* Modern Vector SVG of Elena */}
              <svg
                viewBox="0 0 300 400"
                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Background Shadow */}
                <rect width="300" height="400" fill="#242424" />
                <circle cx="150" cy="180" r="90" fill="#181818" opacity="0.3" />

                {/* Shoulders / Shirt */}
                <path
                  d="M50 330 C50 280, 80 240, 150 240 C220 240, 250 280, 250 330 L250 400 L50 400 Z"
                  fill="#3a3a3a"
                />
                
                {/* Shirt Placket & Buttons */}
                <line x1="150" y1="240" x2="150" y2="400" stroke="#242424" strokeWidth="4" />
                <circle cx="150" cy="275" r="3" fill="#e7e5e4" />
                <circle cx="150" cy="315" r="3" fill="#e7e5e4" />
                <circle cx="150" cy="355" r="3" fill="#e7e5e4" />

                {/* Collar */}
                <path d="M105 240 L150 265 L195 240 L170 230 L150 240 L130 230 Z" fill="#444444" />
                
                {/* Neck */}
                <path d="M130 180 L130 240 L170 240 L170 180 Z" fill="#757575" />

                {/* Face Structure */}
                <path
                  d="M105 130 C105 90, 195 90, 195 130 C195 185, 105 185, 105 130 Z"
                  fill="#8c8c8c"
                />
                
                {/* Hair (Short styled crop) */}
                <path
                  d="M100 120 C100 80, 200 80, 200 120 C190 85, 110 85, 100 120 Z"
                  fill="#1a1a1a"
                />
                <path
                  d="M120 90 Q150 70 180 90 L200 120 L190 125 L170 110 L150 115 L125 105 Z"
                  fill="#222222"
                />

                {/* Glasses (Thick dark frames) */}
                {/* Left frame */}
                <rect x="112" y="122" width="30" height="20" rx="4" stroke="#121212" strokeWidth="4" fill="none" />
                {/* Right frame */}
                <rect x="158" y="122" width="30" height="20" rx="4" stroke="#121212" strokeWidth="4" fill="none" />
                {/* Bridge */}
                <line x1="142" y1="128" x2="158" y2="128" stroke="#121212" strokeWidth="4" />
                {/* Temple details */}
                <line x1="105" y1="126" x2="112" y2="126" stroke="#121212" strokeWidth="4" />
                <line x1="188" y1="126" x2="195" y2="126" stroke="#121212" strokeWidth="4" />

                {/* Eyes behind glasses */}
                <circle cx="127" cy="132" r="3" fill="#121212" />
                <circle cx="173" cy="132" r="3" fill="#121212" />

                {/* Nose */}
                <path d="M148 135 L148 152 L153 152" stroke="#5a5a5a" strokeWidth="2.5" strokeLinecap="round" />

                {/* Lips */}
                <path d="M138 168 C144 170, 156 170, 162 168" stroke="#5a5a5a" strokeWidth="2.5" strokeLinecap="round" />
              </svg>

            </div>
            
            {/* Curator Details */}
            <h3 className="text-sm font-bold font-display uppercase tracking-widest text-on-background mt-5 group-hover:text-primary transition-colors duration-500">
              Elena Moretti
            </h3>
            <span className="text-[10px] font-bold font-mono tracking-widest text-on-surface-variant uppercase mt-1">
              Lead Architect / CTO
            </span>
          </div>

          {/* Soren Kjeldsen (Senior Interaction Designer) */}
          <div className="flex flex-col group md:translate-y-24 transition-transform duration-700 ease-kinetic hover:-translate-y-2 md:hover:translate-y-22">
            {/* Lighter Contrast Avatar Container */}
            <div className="w-full aspect-[3/4] relative overflow-hidden bg-[#acabaa] border border-white/5 shadow-2xl transition-all duration-700">
              
              {/* Modern Vector SVG of Soren */}
              <svg
                viewBox="0 0 300 400"
                className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity duration-500"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Background Shadow - Light values */}
                <rect width="300" height="400" fill="#acabaa" />
                <circle cx="150" cy="180" r="90" fill="#c6c6c7" opacity="0.6" />

                {/* Shoulders / Formal Suit */}
                <path
                  d="M50 330 C50 280, 80 240, 150 240 C220 240, 250 280, 250 330 L250 400 L50 400 Z"
                  fill="#2e2e2e"
                />
                
                {/* White Shirt Collar */}
                <path d="M110 240 L150 285 L190 240 Z" fill="#e7e5e4" />
                
                {/* Tie */}
                <path d="M144 260 L156 260 L160 380 L150 400 L140 380 Z" fill="#181818" />

                {/* Blazer Lapels */}
                <path d="M50 330 L110 240 L130 280 L90 380 Z" fill="#222222" />
                <path d="M250 330 L190 240 L170 280 L210 380 Z" fill="#222222" />

                {/* Anchor / Compass Emblem Badge on Chest (as in pic) */}
                <circle cx="215" cy="335" r="16" fill="#444444" stroke="#acabaa" strokeWidth="2.5" />
                <path d="M215 323 L215 347 M203 335 L227 335" stroke="#acabaa" strokeWidth="2" strokeLinecap="round" />
                <circle cx="215" cy="335" r="3" fill="#acabaa" />

                {/* Neck */}
                <path d="M130 180 L130 240 L170 240 L170 180 Z" fill="#848484" />

                {/* Face Structure */}
                <path
                  d="M105 130 C105 90, 195 90, 195 130 C195 185, 105 185, 105 130 Z"
                  fill="#a0a0a0"
                />
                
                {/* Hair */}
                <path
                  d="M100 120 C100 80, 195 75, 195 110 C185 85, 115 85, 100 120 Z"
                  fill="#1a1a1a"
                />
                <path
                  d="M110 100 Q150 75 190 90 L195 115 L180 120 Q160 90 120 110 Z"
                  fill="#222222"
                />

                {/* Eyebrows */}
                <path d="M118 125 C122 121, 135 121, 137 125" stroke="#181818" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M163 125 C165 121, 178 121, 182 125" stroke="#181818" strokeWidth="2.5" strokeLinecap="round" />

                {/* Eyes */}
                <ellipse cx="127" cy="133" rx="5" ry="3" fill="#181818" />
                <ellipse cx="173" cy="133" rx="5" ry="3" fill="#181818" />

                {/* Nose */}
                <path d="M148 135 L148 152 L153 152" stroke="#666666" strokeWidth="2.5" strokeLinecap="round" />

                {/* Lips */}
                <path d="M138 168 C144 170, 156 170, 162 168" stroke="#666666" strokeWidth="2.5" strokeLinecap="round" />
              </svg>

            </div>
            
            {/* Curator Details */}
            <h3 className="text-sm font-bold font-display uppercase tracking-widest text-on-background mt-5 group-hover:text-primary transition-colors duration-500">
              Soren Kjeldsen
            </h3>
            <span className="text-[10px] font-bold font-mono tracking-widest text-on-surface-variant uppercase mt-1">
              Senior Interaction Designer
            </span>
          </div>

        </div>

      </div>
    </section>
  );
};
