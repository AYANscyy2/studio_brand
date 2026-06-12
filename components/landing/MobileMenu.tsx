"use client";
import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useLenis } from "lenis/react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "../Button";

gsap.registerPlugin(SplitText);

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose }) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);
  const linkSplits = useRef<SplitText[]>([]);

  const lenis = useLenis();
  const pathname = usePathname();
  const router = useRouter();

  // Set initial states once on mount
  useEffect(() => {
    gsap.set(bgRef.current, { yPercent: -100 });
    gsap.set(btnRef.current, { opacity: 0, y: 20 });
    gsap.set(brandRef.current, { opacity: 0 });
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (isOpen) {
        lenis?.stop();

        // Split each nav link by characters for the reveal
        linkSplits.current = [];
        if (linksRef.current) {
          Array.from(linksRef.current.children).forEach((child) => {
            const btn = child.querySelector("button, span, div") || child;
            const split = new SplitText(btn as HTMLElement, {
              type: "chars,words",
              charsClass: "char-mask",
            });
            gsap.set(split.chars, { yPercent: 110, opacity: 0 });
            linkSplits.current.push(split);
          });
        }

        const tl = gsap.timeline();

        // 1. Background panel slides down
        tl.to(bgRef.current, {
          yPercent: 0,
          duration: 0.75,
          ease: "expo.out",
        })

          // 2. Each link's chars stagger up — word by word, link by link
          .to(
            linkSplits.current.flatMap((s) => s.chars),
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.65,
              stagger: {
                each: 0.018,
                from: "start",
              },
              ease: "power3.out",
            },
            "-=0.35"
          )

          .to(
            btnRef.current,
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: "power3.out",
            },
            "-=0.3"
          )

          .to(
            brandRef.current,
            {
              opacity: 0.3,
              duration: 0.5,
              ease: "power2.out",
            },
            "-=0.2"
          );

      } else {
        lenis?.start();

        const tl = gsap.timeline({
          onComplete: () => {
            // Revert splits after close so next open is clean
            linkSplits.current.forEach((s) => s.revert());
            linkSplits.current = [];
          },
        });

        // 1. Branding + button fade out instantly
        tl.to([brandRef.current, btnRef.current], {
          opacity: 0,
          duration: 0.25,
          ease: "power2.in",
        })

          // 2. Chars scatter downward
          .to(
            linkSplits.current.flatMap((s) => s.chars),
            {
              yPercent: 60,
              opacity: 0,
              duration: 0.35,
              stagger: {
                each: 0.012,
                from: "end",
              },
              ease: "power2.in",
            },
            "-=0.1"
          )

          // 3. Panel slides back up
          .to(
            bgRef.current,
            {
              yPercent: -100,
              duration: 0.65,
              ease: "expo.in",
            },
            "-=0.15"
          )

          // Reset btn y for next open
          .set(btnRef.current, { y: 20 });
      }
    });

    return () => ctx.revert();
  }, [isOpen, lenis]);

  const handleLinkClick = (id: string) => {
    onClose();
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
    setTimeout(() => {
      lenis?.start();
      if (pathname === "/") {
        lenis?.scrollTo(`#${id}`, { duration: 1.2, immediate: false });
      } else {
        router.push(`/#${id}`);
      }
    }, 100);
  };

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-150 transition-opacity duration-300 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
    >
      <div
        ref={bgRef}
        className="absolute inset-0 bg-neutral-950 flex flex-col items-center justify-center p-10"
      >
        {/* Nav links */}
        <div
          ref={linksRef}
          className="flex flex-col items-center gap-6 w-full max-w-sm"
        >
          {["WORK", "SERVICES", "ABOUT", "CONTACT"].map((link) => (
            <div key={link} className="overflow-hidden">
              <button
                onClick={() => handleLinkClick(link.toLowerCase())}
                className="w-full py-4 text-4xl font-display font-black tracking-tighter text-on-background uppercase hover:text-primary transition-colors duration-300 active:scale-95"
              >
                {link}
              </button>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div ref={btnRef} className="mt-6">
          <Button
            variant="primary"
            data-cursor="START A PROJECT"
            onClick={() => router.push("/contact")}
          >
            Start Project
          </Button>
        </div>

        {/* Branding */}
        <div
          ref={brandRef}
          className="absolute bottom-12 text-sm font-bold uppercase tracking-[0.3em]"
        >
          d2aStudio.dev &copy; 2026
        </div>
      </div>
    </div>
  );
};