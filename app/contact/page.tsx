"use client";
import React, { useEffect, useRef } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { ContactHero } from "@/components/contact/ContactHero";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactDetails } from "@/components/contact/ContactDetails";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function ContactPage() {
  const formRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {

      // Form slides in from left
      gsap.set(formRef.current, { opacity: 0, y: 60 });
      gsap.to(formRef.current, {
        opacity: 1,
        y: 0,
        duration: 1.0,
        ease: "power3.out",
        scrollTrigger: {
          trigger: formRef.current,
          start: "top 95%",
          toggleActions: "play none none none",
        },
      });

      // Details slides in from right
      gsap.set(detailsRef.current, { opacity: 0, y: 60 });
      gsap.to(detailsRef.current, {
        opacity: 1,
        y: 0,
        duration: 1.0,
        ease: "power3.out",
        scrollTrigger: {
          trigger: detailsRef.current,
          start: "top 95%",
          toggleActions: "play none none none",
        },
      });
      gsap.set(imageRef.current, { opacity: 0, y: 60 });
      gsap.to(imageRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.1,
        scrollTrigger: {
          trigger: imageRef.current,
          start: "top 90%",
          toggleActions: "play none none none",
        },
      });

    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="flex flex-col bg-background px-6 md:px-20 lg:px-24 min-h-screen">
      <main>
        <div className="md:min-h-screen flex items-center">
          <ContactHero />
        </div>

        <section className="pb-32 md:pl-20 lg:pl-24">
          <div className="mx-auto grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-16 lg:gap-32">

            {/* Left: Form — slides in from left */}
            <div ref={formRef}>
              <ContactForm />
            </div>

            {/* Right: Details — slides in from right */}
            <div ref={detailsRef}>
              <ContactDetails />
            </div>

          </div>
        </section>

        {/* Bottom Image */}
        <section className="pb-20">
          <div
            ref={imageRef}
            className="mx-auto aspect-21/9 relative rounded-4xl overflow-hidden grayscale transition-all duration-1000 group"
          >
            <Image
              src="https://ik.imagekit.io/bkt3emitco/AB6AXuCT0eeXtFUStmellx4vbMwWSovVX3ISk5UvBiLXWTjH852TndHUuwsYPyoSOGMHEaUar0BdckTsy6yBRbcoqVCsy5Zom46aTm5DTyqM0ygGCE1qDBLMEEgcyX_3qGGFIaDR_Npka5VWIBz7e2h2UpRU9EedoaMzFLPsZpdjSlgBHjtTkexVB0xfgihTxQABmks0JRUVSRGB3ElUXDbQvjY1JgkUk0tufX9a0Jg45ELqUnDXhYMe.svg"
              alt="Amsterdam Canal Houses"
              fill
              className="object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent opacity-60" />
          </div>
        </section>
      </main>
    </div>
  );
}