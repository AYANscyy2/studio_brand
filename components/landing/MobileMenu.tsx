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
    const ctx = gsap.context(() => {
      // Set initial state
      gsap.set(bgRef.current, { yPercent: -100 });

      if (isOpen) {
        lenis?.stop();
        const tl = gsap.timeline();
        tl.to(bgRef.current, {
          yPercent: 0,
          duration: 0.8,
          ease: "power4.inOut",
        });

        if (linksRef.current) {
          const links = Array.from(linksRef.current.children);
          tl.fromTo(
            links,
            { y: 50, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power4.out" },
            "-=0.4"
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
            stagger: 0.05,
            ease: "power2.in",
          });
        }
        tl.to(bgRef.current, {
          yPercent: -100,
          duration: 0.6,
          ease: "power4.inOut",
        }, "-=0.2");
      }
    });
    return () => ctx.revert();
  }, [isOpen, lenis]);

  const handleLinkClick = (id: string) => {
    onClose();
    // Allow menu to start closing
    setTimeout(() => {
      lenis?.start();
      lenis?.scrollTo(`#${id}`, {
        duration: 1.5,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    }, 400);
  };

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-[150] pointer-events-none ${isOpen ? "pointer-events-auto" : ""}`}
    >
      <div
        ref={bgRef}
        className="absolute inset-0 bg-neutral-950 flex flex-col items-center justify-center"
      >
        <div
          ref={linksRef}
          className="flex flex-col items-center gap-8 z-[160]"
        >
          {["WORK", "SERVICES", "ABOUT", "CONTACT"].map((link) => (
            <button
              key={link}
              onClick={() => handleLinkClick(link.toLowerCase())}
              className="text-4xl md:text-6xl font-display font-black tracking-tighter text-on-background uppercase hover:text-primary transition-colors duration-300"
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
