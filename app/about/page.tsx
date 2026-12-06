"use client";

import React, { useEffect, useRef } from "react";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutPhilosophy } from "@/components/about/AboutPhilosophy";
import { AboutProcess } from "@/components/about/AboutProcess";
import { AboutCurators } from "@/components/about/AboutCurators";
import { Button } from "@/components/Button";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function AboutUsPage() {
  const router = useRouter();
  const statsSectionRef = useRef<HTMLDivElement>(null);
  const ctaSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Stats Counter/Reveal Animation
      if (statsSectionRef.current) {
        const stats = statsSectionRef.current.querySelectorAll(".stat-card");
        gsap.set(stats, { opacity: 0, y: 50 });
        gsap.to(stats, {
          opacity: 1,
          y: 0,
          duration: 1.0,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: statsSectionRef.current,
            start: "top 80%",
            toggleActions: "play none none none",
          },
        });
      }

      // 2. Bottom CTA Reveal
      if (ctaSectionRef.current) {
        const elements = ctaSectionRef.current.children;
        gsap.set(elements, { opacity: 0, y: 40 });
        gsap.to(elements, {
          opacity: 1,
          y: 0,
          duration: 1.0,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ctaSectionRef.current,
            start: "top 80%",
            toggleActions: "play none none none",
          },
        });
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="flex flex-col bg-background min-h-screen w-full select-none">
      <main className="w-full">
        {/* Section 1: Hero */}
        <AboutHero />

        {/* Section 2: Philosophy (Section 1) */}
        <AboutPhilosophy />

        {/* Section 3: The Process */}
        <AboutProcess />

        {/* Section 4: The Curators */}
        <AboutCurators />

        {/* Section 3: Performance Metrics (Stats Grid) */}
        <section
          ref={statsSectionRef}
          className="w-full py-24 md:py-32 px-6 md:px-20 lg:px-24 border-t border-outline-variant/10 bg-surface-container-lowest/50"
        >
          <div className="mx-auto flex flex-col gap-16">
            {/* Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex flex-col gap-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-primary">
                  03 / STUDIO STANDARDS
                </span>
                <h2 className="text-[clamp(2rem,4vw,3.5rem)] font-display font-black leading-none uppercase text-on-background">
                  Precision in Metrics.
                </h2>
              </div>
              <p className="text-sm font-body text-on-surface-variant max-w-[400px] leading-relaxed">
                We believe that software engineering is a science. Our architectures are measured by their stability, speed, and responsiveness.
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Stat 1 */}
              <div className="stat-card p-8 rounded-3xl glass-surface ghost-border flex flex-col justify-between aspect-square group hover:border-primary/30 transition-all duration-700">
                <div className="text-[11px] font-bold tracking-widest text-primary font-mono">[ LIGHTHOUSE ]</div>
                <div className="flex flex-col gap-2">
                  <span className="text-5xl md:text-6xl font-display font-black tracking-tighter text-on-background group-hover:text-primary transition-colors duration-500">
                    99+
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Average Mobile Speed
                  </span>
                  <p className="text-[11px] text-on-surface-variant/70 leading-relaxed mt-2">
                    Every digital interface is structured to achieve optimal paint times, core web vitals, and asset weight.
                  </p>
                </div>
              </div>

              {/* Stat 2 */}
              <div className="stat-card p-8 rounded-3xl glass-surface ghost-border flex flex-col justify-between aspect-square group hover:border-primary/30 transition-all duration-700">
                <div className="text-[11px] font-bold tracking-widest text-primary font-mono">[ CUMULATIVE_LAYOUT ]</div>
                <div className="flex flex-col gap-2">
                  <span className="text-5xl md:text-6xl font-display font-black tracking-tighter text-on-background group-hover:text-primary transition-colors duration-500">
                    0.0
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Layout Shift Precision
                  </span>
                  <p className="text-[11px] text-on-surface-variant/70 leading-relaxed mt-2">
                    No unpredictable redraws or jumpy reflows. Elements are strictly placed and rendered.
                  </p>
                </div>
              </div>

              {/* Stat 3 */}
              <div className="stat-card p-8 rounded-3xl glass-surface ghost-border flex flex-col justify-between aspect-square group hover:border-primary/30 transition-all duration-700">
                <div className="text-[11px] font-bold tracking-widest text-primary font-mono">[ SCALE_INFRA ]</div>
                <div className="flex flex-col gap-2">
                  <span className="text-5xl md:text-6xl font-display font-black tracking-tighter text-on-background group-hover:text-primary transition-colors duration-500">
                    40M+
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Total Active Users
                  </span>
                  <p className="text-[11px] text-on-surface-variant/70 leading-relaxed mt-2">
                    Our full-stack deployments are designed to handle peak load spikes without lag or memory leaks.
                  </p>
                </div>
              </div>

              {/* Stat 4 */}
              <div className="stat-card p-8 rounded-3xl glass-surface ghost-border flex flex-col justify-between aspect-square group hover:border-primary/30 transition-all duration-700">
                <div className="text-[11px] font-bold tracking-widest text-primary font-mono">[ GLOBAL_FOOTPRINT ]</div>
                <div className="flex flex-col gap-2">
                  <span className="text-5xl md:text-6xl font-display font-black tracking-tighter text-on-background group-hover:text-primary transition-colors duration-500">
                    12+
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Partner Countries
                  </span>
                  <p className="text-[11px] text-on-surface-variant/70 leading-relaxed mt-2">
                    We collaborate globally with founders who demand premium visual expression and clean architecture.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Call to Action (Start a Project) */}
        <section
          ref={ctaSectionRef}
          className="w-full bg-black py-32 md:py-48 flex flex-col items-center justify-center text-center px-6 md:px-20 border-t border-outline-variant/10"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-on-surface-variant mb-6">
            Intrigued by our ethos?
          </span>

          <h2 className="text-[clamp(3.5rem,12vw,9rem)] font-display font-black leading-[0.95] tracking-[-0.04em] text-on-surface uppercase mb-12">
            Let&apos;s Shape <br /> The Next.
          </h2>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <Button
              variant="primary"
              className="px-12 py-5 text-xs font-bold tracking-widest uppercase hover:scale-[1.03] active:scale-[0.97]"
              onClick={() => router.push("/contact")}
            >
              Start A Project
            </Button>
            
            <button
              onClick={() => router.push("/#work")}
              className="flex items-center gap-3 text-xs font-bold tracking-[0.2em] uppercase text-on-surface hover:text-primary transition-colors duration-300 group"
            >
              <span>Explore Works</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
