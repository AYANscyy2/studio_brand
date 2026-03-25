"use client";
import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { Button } from "../Button";

export const Navbar = () => {
  const navRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  const lastScrollY = useRef(0);
  const isHidden = useRef(false);
  const hasEntered = useRef(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const nav = navRef.current;
      const logo = logoRef.current;
      const links = linksRef.current ? Array.from(linksRef.current.children) : [];
      const cta = ctaRef.current;

      // Start hidden above viewport
      gsap.set(nav, { yPercent: -100 });

      // Entrance after 1.5s — smooth cubic bezier drop-in

      const tl = gsap.timeline({
        onComplete: () => { hasEntered.current = true; },
      });

      // Nav bar slides down
      tl.to(nav, {
        yPercent: 0,
        opacity: 1,
        duration: 1.0,
        delay: 1.5,
        ease: "cubic-bezier(0.16, 1, 0.3, 1)",
      })


      // Scroll hide / show
      const handleScroll = () => {
        if (!hasEntered.current) return;
        const currentY = window.scrollY;
        const delta = currentY - lastScrollY.current;

        if (delta > 6 && !isHidden.current) {
          isHidden.current = true;
          gsap.to(nav, {
            yPercent: -100,
            duration: 0.55,
            ease: "power3.inOut",
          });
        } else if (delta < -4 && isHidden.current) {
          isHidden.current = false;
          gsap.to(nav, {
            yPercent: 0,
            duration: 0.65,
            ease: "cubic-bezier(0.16, 1, 0.3, 1)",
          });
        }

        lastScrollY.current = currentY;
      };

      window.addEventListener("scroll", handleScroll, { passive: true });

      return () => {
        window.removeEventListener("scroll", handleScroll);
      };
    }, navRef);

    return () => ctx.revert();
  }, []);

  return (
    <nav
      ref={navRef}
      className="fixed top-0 bg-background/60 backdrop-blur-md left-0 w-full z-100 flex items-center justify-between px-6 md:px-20 py-4"
    >
      {/* Logo */}
      <div ref={logoRef} className="text-xl font-display font-black tracking-tighter text-on-background">
        d2aStudio.dev
      </div>

      {/* Nav Links - Desktop */}
      <div
        ref={linksRef}
        className="hidden md:flex items-center gap-12 text-[14px] font-bold uppercase tracking-[0.2em] text-on-background/60"
      >
        {["WORK", "SERVICES", "ABOUT", "CONTACT"].map((link) => (
          <a
            key={link}
            href={`#${link.toLowerCase()}`}
            className="hover:text-primary transition-colors duration-500"
          >
            {link}
          </a>
        ))}
      </div>

      {/* CTA & Mobile Toggle */}
      <div ref={ctaRef} className="flex items-center gap-4">
        <Button variant="primary" className="scale-75 md:scale-90 origin-right" data-cursor="START A PROJECT">
          Start Project
        </Button>
        {/* Mobile Menu Icon (Placeholder for now or just standard button) */}
        <button className="md:hidden text-on-background p-2">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
      </div>
    </nav >
  );
};