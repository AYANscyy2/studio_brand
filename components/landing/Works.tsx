"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { projects } from "@/types/project";
import { motion } from "framer-motion";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(SplitText, ScrollTrigger);

export const Works = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const subParaRef = useRef<HTMLParagraphElement>(null);
  const featuredImgRef = useRef<HTMLDivElement>(null);
  const featuredMetaRef = useRef<HTMLDivElement>(null);
  const featuredTitleRef = useRef<HTMLHeadingElement>(null);
  const secondaryRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {

      // ── 1. Header heading word reveal ──────────────────────────────
      const splitHeading = new SplitText(headingRef.current, {
        type: "words,lines",
        linesClass: "line-mask",
      });
      gsap.set(splitHeading.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitHeading.words, { yPercent: 110, opacity: 0 });

      gsap.to(splitHeading.words, {
        yPercent: 0,
        opacity: 1,
        duration: 1.1,
        stagger: 0.07,
        ease: "power4.out",
        scrollTrigger: {
          trigger: headingRef.current,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });

      // ── 2. Sub-para line reveal ────────────────────────────────────
      const splitSub = new SplitText(subParaRef.current, {
        type: "lines",
        linesClass: "line-mask",
      });
      gsap.set(splitSub.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitSub.lines, { yPercent: 105, opacity: 0 });

      gsap.to(splitSub.lines, {
        yPercent: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: subParaRef.current,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });

      // ── 3. Featured image — parallax reveal from below ─────────────
      gsap.set(featuredImgRef.current, { yPercent: 12, scale: 1.06, opacity: 0 });
      gsap.to(featuredImgRef.current, {
        yPercent: 0,
        scale: 1,
        opacity: 1,
        duration: 1.4,
        ease: "power3.out",
        scrollTrigger: {
          trigger: featuredImgRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      });

      // ── 4. Featured title — word reveal ───────────────────────────
      const splitFeatTitle = new SplitText(featuredTitleRef.current, {
        type: "words,lines",
        linesClass: "line-mask",
      });
      gsap.set(splitFeatTitle.lines, { overflow: "hidden", display: "block" });
      gsap.set(splitFeatTitle.words, { yPercent: 110, opacity: 0 });

      gsap.to(splitFeatTitle.words, {
        yPercent: 0,
        opacity: 1,
        duration: 1.0,
        stagger: 0.055,
        ease: "power4.out",
        scrollTrigger: {
          trigger: featuredTitleRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      });

      // ── 5. Featured meta — stagger children ───────────────────────
      if (featuredMetaRef.current) {
        const metaChildren = featuredMetaRef.current.children;
        gsap.set(metaChildren, { opacity: 0, y: 16 });
        gsap.to(metaChildren, {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: featuredMetaRef.current,
            start: "top 88%",
            toggleActions: "play none none none",
          },
        });
      }

      // ── 6. Secondary cards — clip reveal + image scale-in ─────────
      secondaryRefs.current.forEach((card, i) => {
        if (!card) return;

        const img = card.querySelector(".card-img") as HTMLElement;
        const meta = card.querySelector(".card-meta") as HTMLElement;
        const title = card.querySelector(".card-title") as HTMLElement;

        // Image rises from below its container
        gsap.set(img, { yPercent: 10, scale: 1.08, opacity: 0 });
        gsap.to(img, {
          yPercent: 0,
          scale: 1,
          opacity: 1,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        });

        // Title word reveal
        const splitCardTitle = new SplitText(title, {
          type: "words,lines",
          linesClass: "line-mask",
        });
        gsap.set(splitCardTitle.lines, { overflow: "hidden", display: "block" });
        gsap.set(splitCardTitle.words, { yPercent: 110, opacity: 0 });
        gsap.to(splitCardTitle.words, {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.055,
          ease: "power4.out",
          delay: 0.15,
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        });

        // Meta fade up
        gsap.set(meta, { opacity: 0, y: 12 });
        gsap.to(meta, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power3.out",
          delay: 0.25,
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        });
      });

      return () => {
        splitHeading.revert();
        splitSub.revert();
        splitFeatTitle.revert();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="w-full bg-background py-24 md:py-40 px-6 md:px-20 flex flex-col items-center">
      <div className="w-full flex flex-col gap-16 md:gap-24">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 md:gap-12">
          <h2
            ref={headingRef}
            className="text-[clamp(2.5rem,8vw,7rem)] font-display font-black tracking-tighter text-on-background uppercase leading-none"
          >
            Selected<br />Works
          </h2>
          <p
            ref={subParaRef}
            className="text-base md:text-xl font-body text-on-surface-variant max-w-[400px] leading-relaxed"
          >
            A curation of our latest digital products, focusing on architectural precision and cinematic storytelling across design and code.
          </p>
        </div>

        {/* Featured Project */}
        {projects.filter(p => p.featured).map(project => (
          <Link href={`/projects/${project.slug}`} key={project.id} className="flex flex-col gap-12 group" data-cursor="VIEW PROJECT">
            {/* Image */}
            <div ref={featuredImgRef} className={`relative ${project.aspect} w-full rounded-3xl overflow-hidden bg-surface-container-low`}>
              <Image
                src={project.image}
                alt={project.title}
                fill
                className="object-cover grayscale transition-transform duration-1000 group-hover:scale-105 opacity-80"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent" />
            </div>

            {/* Meta row */}
            <div ref={featuredMetaRef} className="flex flex-col md:flex-row justify-between items-start gap-8 md:gap-12">
              <div className="flex flex-col gap-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                  {project.id} / {project.label}
                </span>
                <h3
                  ref={featuredTitleRef}
                  className="text-4xl md:text-6xl lg:text-7xl font-display font-black tracking-tight text-on-background uppercase"
                >
                  {project.title}
                </h3>
              </div>

              <div className="flex flex-col gap-4 text-right items-end mt-2">
                <div className="flex flex-col gap-1 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                  {project.services.map(s => <span key={s.title}>{s.title}</span>)}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-background">
                  {project.year}
                </span>
              </div>
            </div>
          </Link>
        ))}

        {/* Secondary Projects Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-24 mt-12">
          {projects.filter(p => !p.featured).map((project, idx) => (
            <Link
              href={`/projects/${project.slug}`}
              key={project.id}
              ref={el => { secondaryRefs.current[idx] = el; }}
              className="flex flex-col gap-8 group"
              data-cursor="VIEW PROJECT"
            >
              <div className={`relative ${project.aspect} w-full rounded-3xl overflow-hidden bg-surface-container-low card-img`}>
                <Image
                  src={project.image}
                  alt={project.title}
                  fill
                  className="object-cover grayscale transition-transform duration-1000 group-hover:scale-105 opacity-80"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent" />
              </div>

              <div className="flex flex-col gap-4 card-meta">
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                  {project.id} / {project.label}
                </span>
                <div className="flex justify-between items-end">
                  <h3 className="text-3xl md:text-4xl font-display font-black tracking-tight text-on-background uppercase card-title">
                    {project.title}
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">
                    {project.year}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
};