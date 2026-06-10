"use client";
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { X } from "lucide-react";

export const Loader = () => {
  const [progress, setProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<SVGGElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  const isComplete = useRef(false);

  useEffect(() => {
    // Disable scroll while loading
    document.documentElement.classList.add("overflow-hidden");

    const ctx = gsap.context(() => {
      // Rotate HUD
      gsap.to(hudRef.current, {
        rotation: 360,
        duration: 8,
        repeat: -1,
        ease: "linear",
        transformOrigin: "center center",
      });

      // Animate progress
      const progressObj = { value: 0 };
      gsap.to(progressObj, {
        value: 100,
        duration: 3.0,
        ease: "power2.inOut",
        onUpdate: () => {
          setProgress(Math.round(progressObj.value));
        },
        onComplete: () => {
          isComplete.current = true;
          
          // Animate out
          const tl = gsap.timeline({
            onComplete: () => {
              gsap.set(containerRef.current, { display: "none" });
              document.documentElement.classList.remove("overflow-hidden");
              window.dispatchEvent(new Event("loaderComplete"));
            }
          });
          
          tl.to(containerRef.current, {
            yPercent: -100,
            duration: 0.8,
            ease: "power3.inOut",
            delay: 0.2,
          });
        }
      });
      
      // Intro fade in
      gsap.from([textRef.current, hudRef.current], {
        opacity: 0,
        y: 20,
        duration: 1,
        stagger: 0.2,
        ease: "power2.out",
      });
      
    }, containerRef);

    return () => {
      document.documentElement.classList.remove("overflow-hidden");
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9999] bg-[#0e0e0e] flex flex-col items-center justify-center text-on-background"
    >
      <div className="flex flex-col items-center justify-center gap-12 mt-[-5%]">
        <h1 
          ref={textRef}
          className="text-4xl md:text-5xl font-display font-bold tracking-[0.1em] text-on-background uppercase"
        >
          D2A Studio.dev
        </h1>

        <div className="relative w-48 h-48 flex items-center justify-center">
          <svg className="w-full h-full" viewBox="0 0 200 200">
            {/* Base faint circle */}
            <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            
            {/* Rotating group */}
            <g ref={hudRef} className="origin-center">
              {/* Top dot with ring */}
              <circle cx="110" cy="10" r="2.5" fill="var(--color-primary)" />
              <circle cx="110" cy="10" r="6" fill="none" stroke="var(--color-primary)" strokeWidth="1" strokeOpacity="0.5" />
              
              {/* Left dot and dash */}
              <circle cx="10" cy="100" r="2" fill="var(--color-primary)" opacity="0.6" />
              <circle cx="20" cy="100" r="3" fill="var(--color-primary)" />
              
              {/* Bottom dot */}
              <circle cx="90" cy="190" r="2.5" fill="var(--color-primary)" />
              <circle cx="95" cy="195" r="1.5" fill="var(--color-primary)" opacity="0.5"/>
              
              {/* Right dash */}
              <line x1="170" y1="100" x2="190" y2="100" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" />
              <circle cx="165" cy="100" r="1.5" fill="var(--color-primary)" opacity="0.5" />
              
              {/* Thick inner arc (bottom right) */}
              <path d="M 100 130 A 30 30 0 0 0 130 100" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" />
            </g>
            
            {/* Center dot */}
            <circle cx="100" cy="100" r="1" fill="var(--color-primary)" opacity="0.5" />
          </svg>
        </div>

        <div className="px-5 py-2.5 rounded-full bg-surface-container-high/30 border border-outline-variant/10 flex items-center gap-4 text-[10px] md:text-xs font-mono tracking-widest text-on-surface-variant backdrop-blur-md">
          <span>INITIALIZING.SEQ</span>
          <span className="w-px h-3 bg-outline-variant/40" />
          <span className="w-8 text-right font-bold text-on-background">{progress}%</span>
        </div>
      </div>
    </div>
  );
};
