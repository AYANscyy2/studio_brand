"use client";

import React from "react";
import { motion } from "framer-motion";
import { Button } from "../Button";

export const Contact = () => {
  return (
    <section className="w-full bg-black py-32 md:py-48 flex flex-col items-center justify-center text-center px-6 md:px-20">
      <div className="flex flex-col gap-8 md:gap-12 items-center">

        {/* subtitle */}
        <motion.span
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.7, 0, 0.3, 1] }}
          viewport={{ once: true }}
          className="text-[10px] font-bold uppercase tracking-[0.4em] text-on-surface-variant"
        >
          Ready to build?
        </motion.span>

        {/* Main Heading */}
        <motion.h2
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.7, 0, 0.3, 1] }}
          viewport={{ once: true }}
          className="text-[clamp(4rem,15vw,12rem)] font-display font-black leading-[0.9] tracking-[-0.05em] text-on-surface uppercase"
        >
          Let&apos;s <br /> Talk.
        </motion.h2>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: [0.7, 0, 0.3, 1] }}
          viewport={{ once: true }}
          className="mt-12 "
        >
          <Button
            variant="primary"
            className="px-16 py-6 text-base  tracking-widest scale-110"
            data-cursor="CONTACT US"
          >
            Get in touch
          </Button>
        </motion.div>

      </div>
    </section>
  );
};
