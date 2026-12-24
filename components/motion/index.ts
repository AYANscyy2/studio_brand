/**
 * Motion kit. New sections use these so the whole site moves the same way.
 *
 *   <RevealText split="words">  heading words rise through line masks
 *   <RevealText split="lines">  paragraph lines rise
 *   <Reveal>                    one element fades up (variant="image" for images)
 *   <Stagger>                   children appear one after another (variant="card")
 *   <ScrubText>                 words brighten as you scroll
 *   <RevealSequence>            several reveals on one timeline (heroes: HERO_PRESET)
 *   <ScrollFog>                 hero stays put and sinks into fog as the page covers it
 *   <Marquee>                   endless ticker
 *   <Timeline>                  steps on a line that draws as you scroll
 *   <Accordion>                 questions that open one at a time (<details>)
 *   <SwapText>                  live text that fades up when it changes
 *   <Loader>                    first-visit moon loader (in app/layout.tsx)
 *   <LoopVideo>                 muted background loop: poster first, plays on screen, pause button
 *   <StepVideo>                 short square clip: plays once, holds its last frame ("How it works")
 *   <Immerse>                   a card that opens to a full-bleed panel as you scroll
 *
 *   whenNear()                  build a scroll reveal once it's near the screen; skip it if it's on screen
 *   useScrollReader()           one reader for a section that moves with the scroll (/pricing): measure on refresh, draw on scroll
 *   onHeroStart()               when a hero's opening plays (with the loader, or two frames in)
 *
 * All of them: visible without JS, nothing under prefers-reduced-motion,
 * shorter on mobile, headings by words on every screen. Scroll reveals are
 * built only near the screen (whenNear). Timings live in ./presets.
 * For one-off GSAP code, import { gsap, useGSAP, … } from "@/components/motion/gsap".
 */
export { onLoaderDone, onHeroStart, markLoaderDone, whenLoaderGone } from "./loader-events";
export { whenNear } from "./near";
export { useScrollReader, type ScrollReaderPart } from "./useScrollReader";
export { RevealText, type RevealTextProps } from "./RevealText";
export { Reveal, type RevealProps } from "./Reveal";
export { RevealSequence, type RevealSequenceProps } from "./RevealSequence";
export { Stagger, type StaggerProps } from "./Stagger";
export { ScrubText, type ScrubTextProps } from "./ScrubText";
export { ScrollFog, type ScrollFogProps } from "./ScrollFog";
export { Marquee, type MarqueeProps } from "./Marquee";
export { Timeline, type TimelineProps, type TimelineItem } from "./Timeline";
export { Accordion, type AccordionProps, type AccordionItem } from "./Accordion";
export { SwapText, type SwapTextProps } from "./SwapText";
export { Loader } from "./Loader";
export { LoopVideo, type LoopVideoProps } from "./LoopVideo";
export { StepVideo, type StepVideoProps } from "./StepVideo";
export { Immerse, type ImmerseProps } from "./Immerse";
export { useMediaQuery, useReducedMotion, usePointerFine } from "./useMediaQuery";
export { EASE, EASE_KINETIC, HERO_PRESET, NAV_PRESET, MENU_PRESET, ANNOUNCEMENT_PRESET, STEP_PRESET, LOADER_PRESET, OFFER_PRESET, PROBLEM_PRESET, FOOTER_PRESET, NIGHT_PRESET, PACKAGE_TAGS_PRESET, THROUGH_TAG_PRESET, PRICING_PRESET } from "./presets";
