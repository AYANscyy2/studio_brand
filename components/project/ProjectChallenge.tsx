"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(SplitText, ScrollTrigger);

interface ProjectService {
  title: string;
  description: string;
}

interface ProjectChallengeProps {
  title: string;
  description: string;
  services: ProjectService[];
}

export const ProjectChallenge = ({ title, description, services }: ProjectChallengeProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Small label reveal
      gsap.fromTo(
        ".challenge-label",
        { opacity: 0, x: -20 },
        {
          opacity: 1,
          x: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
          },
        }
      );

      // Main heading reveal
      const splitHeading = new SplitText(headingRef.current, {
        type: "words",
      });
      gsap.fromTo(
        splitHeading.words,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          stagger: 0.1,
          ease: "power4.out",
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 85%",
          },
        }
      );

      // Description reveal
      const splitDesc = new SplitText(descRef.current, {
        type: "lines",
        linesClass: "line-mask",
      });
      gsap.set(splitDesc.lines, { overflow: "hidden", display: "block" });
      gsap.fromTo(
        splitDesc.lines,
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: descRef.current,
            start: "top 85%",
          },
        }
      );

      // Cards reveal
      if (cardsRef.current) {
        gsap.fromTo(
          cardsRef.current.children,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            stagger: 0.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: cardsRef.current,
              start: "top 85%",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="w-full bg-background py-24 md:py-40 px-6 md:px-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 md:gap-20">
        
        {/* Left Col - Label */}
        <div className="lg:col-span-3">
          <div className="flex flex-col gap-4 sticky top-32">
            <span className="challenge-label text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant flex items-center gap-3">
              THE CHALLENGE
              <span className="w-8 h-px bg-outline-variant" />
            </span>
          </div>
        </div>

        {/* Right Col - Content */}
        <div className="lg:col-span-9 flex flex-col gap-12 md:gap-20">
          <div className="flex flex-col gap-8 max-w-4xl">
            <h2
              ref={headingRef}
              className="text-4xl md:text-6xl lg:text-7xl font-display font-black tracking-tight text-on-background uppercase leading-tight"
            >
              {title}
            </h2>
            <p
              ref={descRef}
              className="text-base md:text-xl font-body text-on-surface-variant leading-relaxed max-w-3xl"
            >
              {description}
            </p>
          </div>

          {/* Service Cards */}
          <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {services.map((service, i) => (
              <div
                key={i}
                className="group p-8 md:p-10 bg-surface-container-low rounded-3xl flex flex-col gap-6 border border-white/5 hover:border-white/10 transition-all duration-500"
              >
                <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant group-hover:text-primary transition-colors duration-500">
                  {i === 0 && <span className="text-xl"></span>}
                  {i === 1 && <span className="text-xl"></span>}
                  {i === 2 && <span className="text-xl"></span>}
                </div>
                <div className="flex flex-col gap-4">
                  <h3 className="text-xl font-display font-black tracking-tight text-on-background uppercase">
                    {service.title}
                  </h3>
                  <p className="text-sm font-body text-on-surface-variant leading-relaxed">
                    {service.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
