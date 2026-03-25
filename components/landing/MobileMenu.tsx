"use client";
import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { useLenis } from "lenis/react";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose }) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    // Set initial state only once
    gsap.set(bgRef.current, { yPercent: -100 });
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (isOpen) {
        lenis?.stop();
        const tl = gsap.timeline();
        tl.to(bgRef.current, {
          yPercent: 0,
          duration: 0.6,
          ease: "expo.out",
        });

        if (linksRef.current) {
          const links = Array.from(linksRef.current.children);
          tl.fromTo(
            links,
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: "power3.out" },
            "-=0.3"
          );
        }
      } else {
        lenis?.start();
        const tl = gsap.timeline();
        if (linksRef.current) {
          const links = Array.from(linksRef.current.children);
          tl.to(links, {
            y: -20,
            opacity: 0,
            duration: 0.3,
            stagger: 0.02,
            ease: "power2.in",
          });
        }
        tl.to(bgRef.current, {
          yPercent: -100,
          duration: 0.5,
          ease: "expo.in",
        }, "-=0.2");
      }
    });
    return () => ctx.revert();
  }, [isOpen, lenis]);

  const handleLinkClick = (id: string) => {
    // Immediate closure attempt
    onClose();
    
    // Resume lenis and scroll
    setTimeout(() => {
      lenis?.start();
      lenis?.scrollTo(`#${id}`, {
        duration: 1.2,
        immediate: false,
      });
    }, 100);
  };

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-[150] transition-opacity duration-300 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
    >
      <div
        ref={bgRef}
        className="absolute inset-0 bg-neutral-950 flex flex-col items-center justify-center p-10"
      >
        <div
          ref={linksRef}
          className="flex flex-col items-center gap-6 w-full max-w-sm"
        >
          {["WORK", "SERVICES", "ABOUT", "CONTACT"].map((link) => (
            <button
              key={link}
              onClick={() => handleLinkClick(link.toLowerCase())}
              className="w-full py-4 text-4xl font-display font-black tracking-tighter text-on-background uppercase hover:text-primary transition-colors duration-300 active:scale-95"
            >
              {link}
            </button>
          ))}
        </div>

        {/* Branding in menu */}
        <div className="absolute bottom-12 text-sm font-bold uppercase tracking-[0.3em] opacity-30">
          d2aStudio.dev &copy; 2026
        </div>
      </div>
    </div>
  );
};
