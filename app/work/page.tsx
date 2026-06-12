"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight } from "lucide-react";

gsap.registerPlugin(SplitText, ScrollTrigger);

const worksData = {
  featured: {
    id: "01",
    tag: "FEATURED",
    title: "AETHER STRUCTURAL",
    services: ["INTERFACE DESIGN", "BACKEND ENGINEERING"],
    year: "2024",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070",
  },
  grid: [
    {
      id: "02",
      title: "LUMINA SYSTEMS",
      tags: "VISUAL IDENTITY / WEB3 PLATFORM / 2024",
      image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2000",
    },
    {
      id: "03",
      title: "OBSIDIAN CORE",
      tags: "MOBILE APP / 2023",
      image: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2000",
    }
  ],
  experimental: {
    id: "04",
    tag: "EXPERIMENTAL",
    title: "DEEP WATER\nDIGITAL",
    description: "An immersive 3D experience exploring the intersection of fluid dynamics and digital interaction.",
    specs: [
      { value: "360°", label: "ENVIRONMENT" },
      { value: "4K", label: "TEXTURES" },
      { value: "WebGL", label: "CORE" },
    ],
    image: "https://images.unsplash.com/photo-1551244072-5d12893278ab?q=80&w=2000",
  },
  commissions: [
    { num: "05", title: "SYNAPSE NEURAL", tag: "AI INTEGRATION" },
    { num: "06", title: "VECTRA MOTION", tag: "CGI & ANIMATION" },
    { num: "07", title: "QUARTZ E-COM", tag: "LUXURY RETAIL" }
  ]
};

export default function WorkPage() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let splits: SplitText[] = [];
    
    const ctx = gsap.context((self) => {
      // 1. Heading Reveal
      const headings = self.selector ? self.selector(".reveal-heading") : document.querySelectorAll(".reveal-heading");
      headings.forEach((heading: HTMLElement) => {
        const split = new SplitText(heading, { type: "words,lines", linesClass: "line-mask" });
        splits.push(split);
        gsap.set(split.lines, { overflow: "hidden" });
        gsap.fromTo(split.words, 
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.2, stagger: 0.05, ease: "power4.out", scrollTrigger: { trigger: heading, start: "top 85%" } }
        );
      });

      // 2. Image Parallax Reveal
      const images = self.selector ? self.selector(".reveal-image") : document.querySelectorAll(".reveal-image");
      images.forEach((img: HTMLElement) => {
        gsap.fromTo(img,
          { scale: 1.05, opacity: 0, y: 40 },
          { scale: 1, opacity: 1, y: 0, duration: 1.5, ease: "power3.out", scrollTrigger: { trigger: img, start: "top 85%" } }
        );
      });

      // 3. Line Reveal for Lists
      const listItems = self.selector ? self.selector(".reveal-list-item") : document.querySelectorAll(".reveal-list-item");
      if (listItems.length > 0) {
        gsap.fromTo(listItems,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: listItems[0], start: "top 85%" } }
        );
      }
    }, sectionRef);

    return () => {
      ctx.revert();
      splits.forEach(split => split.revert());
    };
  }, []);

  return (
    <section ref={sectionRef} className="w-full bg-[#050505] min-h-screen pt-32 md:pt-48 pb-24 md:pb-40 px-6 md:px-12 lg:px-24 flex flex-col items-center">
      <div className="w-full max-w-[1400px] flex flex-col">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-20 md:mb-32 gap-10">
          <div className="flex flex-col gap-6 md:gap-10">
            <h1 className="reveal-heading text-[clamp(4rem,10vw,8rem)] font-display font-black leading-[0.85] tracking-tighter uppercase text-on-background">
              SELECTED<br />WORKS
            </h1>
            <p className="text-xs md:text-sm text-on-surface-variant max-w-[400px] leading-relaxed font-body">
              A collection of digital artifacts defined by architectural precision and cinematic storytelling. From immersive interfaces to robust engineering, we curate the future of web experiences.
            </p>
          </div>
          <div className="flex gap-3 items-center">
            <span className="text-[9px] md:text-[10px] uppercase font-bold tracking-widest border border-white/10 rounded-full px-5 py-2.5 text-on-background">FILTER BY: ALL</span>
            <span className="text-[9px] md:text-[10px] uppercase font-bold tracking-widest border border-white/10 rounded-full px-5 py-2.5 text-on-surface-variant">2024</span>
          </div>
        </div>

        {/* 01: FEATURED */}
        <div className="flex flex-col gap-6 w-full mb-32 md:mb-48 group cursor-pointer">
          <div className="w-full aspect-[4/3] md:aspect-[21/9] bg-[#0a0a0a] overflow-hidden relative reveal-image">
            <Image 
              src={worksData.featured.image} 
              alt={worksData.featured.title} 
              fill 
              className="object-cover grayscale transition-transform duration-1000 group-hover:scale-105 opacity-80" 
            />
          </div>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mt-4">
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                {worksData.featured.id} / {worksData.featured.tag}
              </span>
              <h2 className="reveal-heading text-4xl md:text-5xl font-display font-black uppercase text-on-background tracking-tight">
                {worksData.featured.title}
              </h2>
            </div>
            <div className="flex flex-col md:text-right gap-1.5 text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
              {worksData.featured.services.map(s => <span key={s}>{s}</span>)}
              <span className="text-white mt-1">{worksData.featured.year}</span>
            </div>
          </div>
        </div>

        {/* 02 & 03: GRID */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-16 md:gap-12 lg:gap-24 mb-32 md:mb-48">
          {worksData.grid.map((item, index) => (
            <div key={item.id} className={`${index === 0 ? 'md:col-span-7' : 'md:col-span-5 md:mt-32'} flex flex-col gap-6 group cursor-pointer`}>
              <div className={`w-full ${index === 0 ? 'aspect-square' : 'aspect-[4/5]'} bg-[#0a0a0a] overflow-hidden relative reveal-image`}>
                <Image 
                  src={item.image} 
                  alt={item.title} 
                  fill 
                  className="object-cover grayscale transition-transform duration-1000 group-hover:scale-105 opacity-80" 
                />
              </div>
              <div className="flex flex-col gap-3 mt-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">{item.id}</span>
                <h2 className="reveal-heading text-3xl md:text-4xl font-display font-black uppercase text-on-background tracking-tight">
                  {item.title}
                </h2>
                <span className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant">{item.tags}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 04: EXPERIMENTAL */}
        <div className="relative w-full aspect-[4/5] md:aspect-[16/9] mb-32 md:mb-48 overflow-hidden flex items-center justify-center group reveal-image cursor-pointer">
          <Image 
            src={worksData.experimental.image} 
            alt="Experimental Digital Project" 
            fill 
            className="object-cover grayscale transition-transform duration-1000 group-hover:scale-105 opacity-60" 
          />
          {/* Overlay Glass */}
          <div className="relative z-10 w-[90%] md:w-[60%] lg:w-[50%] bg-black/40 backdrop-blur-xl border border-white/10 p-10 md:p-16 flex flex-col items-center text-center gap-6 md:gap-8 transition-colors duration-500 group-hover:bg-black/50">
            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
              {worksData.experimental.id} / {worksData.experimental.tag}
            </span>
            <h2 className="reveal-heading text-4xl md:text-6xl font-display font-black uppercase tracking-tight text-on-background whitespace-pre-line">
              {worksData.experimental.title}
            </h2>
            <p className="text-xs md:text-sm text-on-surface-variant max-w-sm font-body leading-relaxed">
              {worksData.experimental.description}
            </p>
            <div className="flex gap-8 md:gap-16 mt-4">
              {worksData.experimental.specs.map(spec => (
                <div key={spec.label} className="flex flex-col gap-1 items-center">
                  <span className="font-bold text-lg text-white">{spec.value}</span>
                  <span className="text-[8px] uppercase tracking-widest text-on-surface-variant">{spec.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Additional Commissions */}
        <div className="flex flex-col w-full mb-32 md:mb-48">
          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-10">ADDITIONAL COMMISSIONS</span>
          <div className="flex flex-col">
            {worksData.commissions.map((item) => (
              <div key={item.num} className="reveal-list-item flex flex-col md:flex-row md:items-center justify-between gap-6 py-8 md:py-10 border-t border-white/10 group hover:bg-white/[0.02] transition-colors px-2 md:px-6 cursor-pointer">
                <div className="flex gap-8 md:gap-12 items-center">
                  <span className="text-[10px] md:text-xs font-mono text-on-surface-variant/60">{item.num}</span>
                  <h3 className="text-2xl md:text-4xl font-display font-black uppercase text-on-background tracking-tight group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                </div>
                <div className="flex gap-4 items-center text-[9px] md:text-[10px] text-on-surface-variant uppercase tracking-widest ml-12 md:ml-0">
                  <span className="group-hover:text-white transition-colors">{item.tag}</span>
                  <ArrowRight className="w-4 h-4 text-on-surface-variant/40 group-hover:text-white group-hover:translate-x-2 transition-all duration-300" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Start A Project CTA */}
        <div className="flex flex-col items-center text-center gap-8 md:gap-10 pt-32 border-t border-white/10">
          <h2 className="reveal-heading text-[clamp(4rem,10vw,9rem)] font-display font-black leading-[0.85] tracking-tighter uppercase text-on-background">
            START A<br/>PROJECT
          </h2>
          <p className="text-sm md:text-base text-on-surface-variant max-w-md font-body leading-relaxed">
            We are currently accepting new commissions for Q4 2024 and beyond. Let's build the extraordinary.
          </p>
          <Link href="/contact" className="mt-4 bg-white text-black px-8 py-4 md:py-5 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-3 hover:bg-white/90 hover:scale-105 transition-all duration-300">
            CONTACT STUDIO <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
}
