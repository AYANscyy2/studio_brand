"use client";

import React from "react";
import { motion } from "framer-motion";

export const ContactDetails = () => {
  return (
    <div className="flex flex-col gap-16">
      {/* Global Hubs */}
      <div className="flex flex-col gap-6">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.4em] text-on-surface-variant">
          OPERATIONS
        </h3>
        <div className="flex flex-col gap-8">
          <div>
            <h4 className="text-2xl font-display font-black tracking-tight uppercase">ROURKELA</h4>
            <p className="text-on-background/40 mt-1">NIT Campus, Odisha, India</p>
          </div>
          <div>
            <h4 className="text-2xl font-display font-black tracking-tight uppercase">Remote</h4>
            <p className="text-on-background/40 mt-1">Shipping code for clients worldwide.</p>
          </div>
        </div>
      </div>

      {/* Connect */}
      <div className="flex flex-col gap-6">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.4em] text-on-surface-variant">
          Connect
        </h3>
        <div className="flex flex-col gap-6 md:gap-4">
          <a href="mailto:hello@d2studo.dev" className="text-xl sm:text-2xl font-display font-black tracking-tight uppercase hover:text-primary transition-colors duration-500 wrap-break-word max-w-full">
            HELLO@D2ASTUDIO.DEV
          </a>
          <div className="flex flex-wrap gap-x-6 gap-y-3 mt-2">
            {["GITHUB", "LINKEDIN", "X/TWITTER", "INSTAGRAM"].map((social) => (
              <a
                key={social}
                href="#"
                className="text-[10px] font-bold uppercase tracking-widest text-on-background/40 hover:text-primary transition-colors duration-300"
              >
                {social}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Newsletter */}
      <div className="bg-neutral-900/40 border border-white/5 p-6 sm:p-8 rounded-4xl flex flex-col gap-6 relative overflow-hidden group">
        <div className="relative z-10">
          <h3 className="text-2xl sm:text-3xl font-display font-black tracking-tight uppercase leading-none">
            Newsletter
          </h3>
          <p className="text-sm text-on-background/60 mt-4 leading-relaxed max-w-full sm:max-w-[240px]">
            Curated insights on design, technology, and the future of digital culture.
          </p>
          <div className="mt-8 flex flex-col gap-4">
            <input
              type="email"
              placeholder="Your email"
              className="bg-transparent border-b border-white/10 py-2 outline-none focus:border-primary transition-colors duration-500"
            />
          </div>
        </div>
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-[60px] rounded-full group-hover:bg-primary/20 transition-all duration-1000" />
      </div>
    </div>
  );
};
