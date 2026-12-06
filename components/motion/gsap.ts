"use client";

/**
 * The one place GSAP plugins are registered. Every motion component imports
 * gsap / ScrollTrigger / SplitText / useGSAP from here, never from "gsap"
 * directly, so registration happens exactly once.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
