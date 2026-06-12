"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const queries = [
  {
    question: "How do you handle project scaling for high-concurrency environments?",
    answer: "We employ horizontal scaling architectures from day one, utilizing containerized microservices and edge computing. Our data layers are engineered with read replicas and advanced caching layers to guarantee sub-100ms response times under extreme load."
  },
  {
    question: "What is your approach to custom LLM integration?",
    answer: "We don't just wrapper APIs. We build specialized agentic workflows, orchestrating multiple foundational models fine-tuned on your proprietary data. This includes rigorous vector database structuring for precise RAG and continuous evaluation pipelines."
  },
  {
    question: "How do you ensure enterprise-grade security?",
    answer: "Security is embedded into our CI/CD pipelines. We mandate strict zero-trust architectures, end-to-end payload encryption, and automated vulnerability scanning, complemented by regular penetration testing before any major release."
  },
  {
    question: "What performance benchmarks do you target?",
    answer: "Perfection. We target a perfect 100 on Lighthouse metrics, ensuring First Contentful Paint (FCP) under 1s and near-zero Cumulative Layout Shift (CLS). We obsess over bundle sizes, relying on brutalist code optimization."
  }
];

export const Faq = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Header fade up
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

      // Stagger list items
      if (listRef.current) {
        gsap.fromTo(
          listRef.current.children,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: listRef.current,
              start: "top 85%",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="w-full bg-black py-24 md:py-40 px-6 md:px-20">
      <div className="max-w-[900px] mx-auto flex flex-col items-center">
        
        {/* Header */}
        <div ref={headerRef} className="flex flex-col items-center text-center gap-4 mb-16 md:mb-24">
          <h2 className="text-[clamp(3rem,6vw,5.5rem)] font-display font-black leading-[0.95] tracking-tighter text-on-background uppercase">
            COMMON QUERIES
          </h2>
          <p className="text-base md:text-lg text-on-surface-variant font-body leading-relaxed max-w-[500px]">
            Resolving the complexities of high-density product development.
          </p>
        </div>

        {/* Accordion */}
        <div ref={listRef} className="w-full flex flex-col border-b border-outline-variant/10">
          {queries.map((query, index) => {
            const isOpen = openIndex === index;

            return (
              <div 
                key={index}
                className="border-t border-outline-variant/10 overflow-hidden"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full py-8 md:py-10 flex items-center justify-between gap-6 text-left group"
                >
                  <span className="text-lg md:text-2xl font-display font-bold text-on-background group-hover:text-primary transition-colors duration-300 max-w-[80%]">
                    {query.question}
                  </span>
                  <motion.div
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.3, ease: "anticipate" }}
                    className="flex-shrink-0 text-on-surface-variant/40 group-hover:text-primary transition-colors duration-300"
                  >
                    <Plus className="w-6 h-6 md:w-8 md:h-8" strokeWidth={1} />
                  </motion.div>
                </button>
                
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="pb-8 md:pb-10 pt-0 text-base md:text-lg font-body text-on-surface-variant/80 leading-relaxed pr-12 max-w-[800px]">
                        {query.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
