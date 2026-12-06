"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "../Input";

export const ContactForm = () => {
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
  const [selectedType, setSelectedType] = React.useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    
    // Check for pre-selected plan
    const params = new URLSearchParams(window.location.search);
    const plan = params.get("plan");
    if (plan) {
      // Read after hydration on purpose (static export: no searchParams on the
      // server). This form is replaced in Phase 4.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedType(plan);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col gap-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <Input
          label="Full Name"
          placeholder="Dhrutinandan Swain"
          className="bg-transparent"
        />
        <Input
          label="Email Address"
          placeholder="[EMAIL_ADDRESS]"
          type="email"
          className="bg-transparent"
        />
      </div>

      <div className="flex flex-col gap-2 group relative" ref={dropdownRef}>
        <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant group-focus-within:text-primary transition-colors duration-500">
          Project Type
        </label>
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-full bg-transparent border-b border-outline-variant py-4 pr-10 outline-none text-left flex justify-between items-center group transition-all duration-500 ease-kinetic focus:border-primary"
          >
            <span className={selectedType ? "text-on-background" : "text-on-background/40"}>
              {selectedType || "Select a project type"}
            </span>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none opacity-40 group-hover:opacity-100 transition-all duration-500 ease-kinetic">
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                className={`transition-transform duration-500 ${isDropdownOpen ? "rotate-180 text-primary opacity-100" : ""}`}
              >
                <path d="M1 4L6 9L11 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </button>

          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="absolute top-full left-0 w-full mt-4 bg-background border border-white/5 rounded-2xl overflow-hidden z-50 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl"
              >
                <div className="py-2">
                  {["MVP Launch", "Scale Retainer", "Commerce Build", "Enterprise Custom", "Other"].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setSelectedType(type);
                        setIsDropdownOpen(false);
                      }}
                      className="w-full text-left px-8 py-5 text-base font-medium text-on-background/60 hover:text-on-background hover:bg-white/5 transition-all duration-500 ease-kinetic border-b border-white/5 last:border-none"
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-col gap-2 group">
        <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant group-focus-within:text-primary transition-colors duration-500">
          Message
        </label>
        <textarea
          placeholder="Tell us about your vision..."
          rows={5}
          className="w-full bg-transparent border-b border-outline-variant py-4 outline-none focus:border-primary resize-none transition-all duration-500"
        />
      </div>

      <button className="flex items-center gap-4 group mt-4 w-fit">
        <span className="text-xl sm:text-2xl font-display font-black tracking-tight uppercase group-hover:text-primary transition-colors duration-500">
          Send Inquiry
        </span>
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-outline-variant flex items-center justify-center group-hover:border-primary group-hover:bg-primary transition-all duration-500 group-hover:translate-x-2">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="sm:w-5 sm:h-5 group-hover:text-black transition-colors duration-500">
            <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </button>
    </div>
  );
};
