"use client";

/**
 * The one place GSAP plugins are registered. Every motion component imports
 * gsap / ScrollTrigger / SplitText / useGSAP from here, never from "gsap"
 * directly, so registration happens exactly once.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, useGSAP);
  // --ease-kinetic for GSAP (it can't parse cubic-bezier strings): ease: "kinetic".
  CustomEase.create("kinetic", "0.7,0,0.3,1");
}

export { gsap, ScrollTrigger, SplitText, CustomEase, useGSAP };
