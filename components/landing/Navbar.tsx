"use client";
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Button } from "../Button";
import { MobileMenu } from "./MobileMenu";
import { useLenis } from "lenis/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export const Navbar = () => {
  const navRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const pathname = usePathname();
  const router = useRouter();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const isHidden = useRef(false);
  const hasEntered = useRef(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  const handleNavClick = (e: React.MouseEvent, link: string) => {
    e.preventDefault();
    const id = link.toLowerCase().replace(/\s+/g, "");

    if (id === "contact") {
      router.push("/contact");
      return;
    }

    if (id === "about" || id === "aboutus") {
      router.push("/aboutus");
      return;
    }

    if (id === "work" || id === "works") {
      router.push("/work");
      return;
    }

    if (pathname !== "/") {
      router.push(`/#${id}`);
    } else {
      lenis?.scrollTo(`#${id}`);
    }
  };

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
        paused: true,
        onComplete: () => { hasEntered.current = true; },
      });

      // Nav bar slides down
      tl.to(nav, {
        yPercent: 0,
        opacity: 1,
        duration: 1.0,
        delay: 0.2,
        ease: "cubic-bezier(0.16, 1, 0.3, 1)",
      });

      let playNavAnimation = () => tl.play();
      if (typeof window !== "undefined") {
        window.addEventListener("loaderComplete", playNavAnimation);
      }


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
        if (typeof window !== "undefined") {
          window.removeEventListener("loaderComplete", playNavAnimation);
        }
      };
    }, navRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <nav
        ref={navRef}
        className={`fixed top-0 left-0 w-full flex items-center justify-between px-6 md:px-20 py-4 transition-colors duration-500 ${isMenuOpen ? "z-200 bg-transparent pointer-events-none" : "z-100 bg-background/60 backdrop-blur-md pointer-events-auto"}`}
      >
        {/* Logo */}
        <Link
          href="/"
          ref={logoRef}
          className={`text-xl font-display font-black tracking-tighter transition-all duration-500 ${isMenuOpen ? "text-on-background opacity-0 pointer-events-none" : "text-on-background opacity-100"}`}
        >
          d2aStudio.dev
        </Link>

        {/* Nav Links - Desktop */}
        <div
          ref={linksRef}
          className="hidden md:flex items-center gap-12 text-[14px] font-bold uppercase tracking-[0.2em] text-on-background/60"
        >
          {["WORK", "PROCESS", "PRICING", "SERVICES", "ABOUT", "CONTACT"].map((link) => (
            <a
              key={link}
              href={link === "CONTACT" ? "/contact" : link === "ABOUT" ? "/aboutus" : link === "WORK" ? "/work" : `#${link.toLowerCase()}`}
              onClick={(e) => handleNavClick(e, link)}
              className="hover:text-primary transition-colors duration-500"
            >
              {link}
            </a>
          ))}
        </div>

        {/* CTA & Mobile Toggle */}
        <div ref={ctaRef} className=" flex items-center gap-4">
          <div className={`transition-all hidden md:block duration-500 ${isMenuOpen ? "opacity-0 pointer-events-none scale-75" : "opacity-100 scale-100"}`}>
            <Button
              variant="primary"
              className="scale-75 md:scale-90 origin-right"
              data-cursor="START A PROJECT"
              onClick={() => router.push("/contact")}
            >
              Start Project
            </Button>
          </div>
          {/* Mobile Menu Icon */}
          <button
            ref={menuBtnRef}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-on-background p-2 z-200 relative pointer-events-auto"
            aria-label="Toggle Menu"
          >
            <div className="w-6 h-5 flex flex-col justify-between overflow-hidden">
              <span
                className={`w-full h-[2.5px] bg-on-background transition-all duration-700 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] origin-left ${isMenuOpen ? "rotate-45 translate-y-[-1px] translate-x-[2px]" : ""}`}
              />
              <span
                className={`w-full h-[2.5px] bg-on-background transition-all duration-700 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${isMenuOpen ? "translate-x-full opacity-0" : ""}`}
              />
              <span
                className={`w-full h-[2.5px] bg-on-background transition-all duration-700 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] origin-left ${isMenuOpen ? "-rotate-45 translate-y-[1px] translate-x-[2px]" : ""}`}
              />
            </div>
          </button>
        </div>
      </nav>
      <MobileMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </>
  );
};