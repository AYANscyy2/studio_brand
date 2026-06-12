"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Check, Sparkles } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

import { cn } from "@/lib/utils";

const pricingPlans = [
  {
    id: "MVP Launch",
    name: "LAUNCH YOUR MVP",
    type: "ONE-TIME BUILD",
    price: "$100",
    prefix: "STARTING FROM",
    watermark: "$100",
    description: "Perfect for startups needing a rapid, high-quality minimum viable product to hit the market and validate ideas instantly.",
    tags: ["FAST DELIVERY", "CORE FEATURES", "SCALABLE BASE"],
    buttonText: "DEPLOY MVP",
    highlight: false,
  },
  {
    id: "Scale Retainer",
    name: "SCALE & AUTOMATION",
    type: "GROWTH TIER",
    price: "$500",
    prefix: "STARTING FROM",
    watermark: "$500",
    description: "For growing businesses looking to completely automate workflows, integrate AI, and scale daily operations without friction.",
    tags: ["AUTOMATION", "AI INTEGRATION", "OPTIMIZATION"],
    buttonText: "START SCALING",
    highlight: false,
  },
  {
    id: "Enterprise Custom",
    name: "ENTERPRISE SOLUTIONS",
    type: "CUSTOM SCOPE",
    price: "Custom",
    prefix: "BESPOKE ARCHITECTURE",
    watermark: "PRO",
    description: "Dedicated engineering teams and bespoke architectures designed exclusively for your complex business requirements.",
    tags: ["DEDICATED TEAM", "CUSTOM LLM", "SLA GUARANTEE"],
    buttonText: "BOOK STRATEGY CALL",
    highlight: true,
  },
];

export const Pricing = () => {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {

      // Header reveal
      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: 30 },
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
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handlePlanClick = (planId: string) => {
    router.push(`/contact?plan=${encodeURIComponent(planId)}`);
  };

  return (
    <section
      ref={sectionRef}
      className="w-full bg-black py-24 md:pb-40 md:pt-20 flex flex-col items-center"
    >
      <div className="w-full flex flex-col gap-16 md:gap-24">
        
        {/* Header — pinned on desktop */}
        <div 
          ref={headerRef} 
          className="w-full px-6 md:px-20 bg-black py-10 md:py-12 flex flex-col md:flex-row md:items-end justify-between gap-10 md:gap-12 z-50 sticky top-0"
        >
          <h2 className="text-[clamp(2.5rem,8vw,7rem)] font-display font-black tracking-tighter text-on-background uppercase leading-none">
            Investment
          </h2>
          <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant max-w-[300px] leading-relaxed md:text-right">
            High-density architectural frameworks designed for scale. Select your operational tier.
          </p>
        </div>

        {/* Grid */}
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-3 px-6 md:px-20 gap-8 md:gap-12">
          {pricingPlans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.1, ease: [0.7, 0, 0.3, 1] }}
              viewport={{ once: true }}
              data-cursor="SELECT TIER"
              className={cn(
                "relative group overflow-hidden rounded-3xl p-10 md:p-12 flex flex-col gap-8 min-h-[500px] transition-transform duration-700 hover:scale-[1.01]",
                plan.highlight
                  ? "bg-primary text-background"
                  : "bg-surface-container-low text-on-background"
              )}
            >
              {/* Watermark Background */}
              <div className={cn(
                "absolute bottom-[-5%] right-[-5%] text-[10rem] md:text-[12rem] font-display font-black tracking-tighter select-none pointer-events-none transition-transform duration-1000 group-hover:scale-110",
                plan.highlight ? "text-background/5" : "text-on-background/5"
              )}>
                {plan.watermark}
              </div>

              <div className="relative z-10 flex flex-col gap-8 h-full">
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-widest",
                  plan.highlight ? "text-background/60" : "text-on-surface-variant"
                )}>
                  {plan.type}
                </span>

                <div className="flex flex-col gap-2">
                  <h3 className="text-3xl md:text-4xl font-display font-black leading-tight max-w-[250px]">
                    {plan.name}
                  </h3>
                  <div className="flex flex-col mt-4">
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-widest mb-1",
                      plan.highlight ? "text-background/60" : "text-on-surface-variant/60"
                    )}>
                      {plan.prefix}
                    </span>
                    <span className="text-5xl md:text-6xl font-display font-black tracking-tighter">
                      {plan.price}
                    </span>
                  </div>
                </div>

                <p className={cn(
                  "text-body-lg max-w-[380px] mt-auto",
                  plan.highlight ? "text-background/80" : "text-on-surface-variant"
                )}>
                  {plan.description}
                </p>

                <div className="flex gap-4 flex-wrap mt-2">
                  {plan.tags.map(tag => (
                    <span
                      key={tag}
                      className={cn(
                        "text-[9px] font-bold uppercase tracking-widest px-4 py-2 rounded-full border",
                        plan.highlight
                          ? "border-background/20 text-background/80"
                          : "border-outline-variant/20 text-on-surface-variant"
                      )}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Action Button */}
                <button
                  onClick={() => handlePlanClick(plan.id)}
                  className={cn(
                    "w-full py-4 mt-6 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300",
                    plan.highlight
                      ? "bg-background text-primary hover:bg-background/90"
                      : "bg-white/5 text-on-background border border-white/10 hover:bg-white/10"
                  )}
                >
                  {plan.buttonText}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
