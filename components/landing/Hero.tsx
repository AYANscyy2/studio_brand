import { EASE, Reveal, RevealSequence, RevealText } from "@/components/motion";

// Copy is unchanged until Phase 2 rewrites the hero. Motion is on the kit,
// with the same timeline as before: delay 0.2 → heading words → paragraph
// lines at -0.8 → scroll indicator at -0.4.
const HEADING_FROM = { yPercent: 100, opacity: 0 };

export const Hero = () => {
  return (
    <section className="relative h-[calc(100svh-var(--spacing-nav))] w-screen bg-ink text-ivory flex items-end pt-32 pb-12 px-6 md:px-20 overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-50"
        style={{ backgroundImage: "url('https://ik.imagekit.io/bkt3emitco/Gemini_Generated_Image_218bj8218bj8218b.png')" }}
      />

      <RevealSequence trigger="loader" delay={0.2} className="relative z-10 w-full flex flex-col justify-end gap-8 md:gap-10">
        <RevealText
          as="h1"
          split="words"
          from={HEADING_FROM}
          duration={1.1}
          stagger={0.2}
          ease={EASE.soft}
          className="text-[clamp(2.5rem,10vw,128px)] font-display font-black leading-[1.1] md:leading-none max-w-full lg:max-w-[1400px] tracking-[-0.04em] text-ivory uppercase"
        >
          Digital <br className="hidden md:block" />
          Products <br className="hidden md:block" />
          <span className="text-ivory/60">That Scale.</span>
        </RevealText>

        {/* Description & Scroll */}
        <div className="flex flex-col md:flex-row w-full items-start justify-between gap-8 md:gap-12">
          <RevealText
            as="p"
            split="lines"
            from={HEADING_FROM}
            duration={0.85}
            stagger={0.1}
            ease={EASE.soft}
            position="-=0.8"
            className="text-base md:text-xl font-body text-ivory/75 max-w-[500px]"
          >
            We define the next generation of full-stack digital products through
            meticulous craft and uncompromising engineering logic. From vision to
            deployment.
          </RevealText>

          <Reveal
            from={{ opacity: 0, x: 40 }}
            fromMobile={{ opacity: 0, y: 100 }}
            duration={0.75}
            ease={EASE.out}
            position="-=0.4"
            className="flex items-center gap-6"
          >
            <div className="h-px w-16 md:w-24 bg-ivory/40" />
            <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-ivory/75">
              Scroll to explore
            </span>
          </Reveal>
        </div>
      </RevealSequence>
    </section>
  );
};
