"use client";

import React from "react";
import { cn } from "@/lib/utils";

const socialLinks = [
  { name: "GITHUB", href: "#" },
  { name: "LINKEDIN", href: "#" },
  { name: "X/TWITTER", href: "#" },
  { name: "INSTAGRAM", href: "#" },
];

export const Footer = () => {
  return (
    <footer className="w-full bg-surface-container-low py-24 md:py-40 px-6 md:px-20 flex flex-col items-center">
      <div className=" w-full flex flex-col gap-16 md:gap-20">

        {/* Top Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-12">
          {/* Logo & Copyright */}
          <div className="flex flex-col gap-8">
            <h2 className="text-4xl md:text-5xl font-display font-black tracking-tighter text-on-background uppercase">
              d2aStudio.dev
            </h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
              © 2024 d2aStudio.dev. All rights reserved.
            </p>
          </div>

          {/* Social Links */}
          <div className="flex flex-wrap gap-8 md:gap-16">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                className="text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant hover:text-primary transition-colors duration-500 ease-kinetic"
                data-cursor="FOLLOW"
              >
                {social.name}
              </a>
            ))}
          </div>
        </div>

        {/* Bottom Decorative Line (Optional, matches Agency feel) */}
        <div className="h-px w-full bg-outline-variant/10" />
      </div>
    </footer>
  );
};
