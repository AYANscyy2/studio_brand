import type { ReactNode } from "react";
import { Reveal, RevealText } from "@/components/motion";
import { cn } from "@/lib/utils";

type SectionIntroProps = {
  /** id of the h2, for the section's aria-labelledby. */
  id: string;
  /** Small label above the heading. */
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  /** Text colours: ink on ivory sections, ivory on ink sections. */
  tone?: "ink" | "ivory";
  align?: "start" | "center";
  className?: string;
};

/**
 * The eyebrow + heading + intro that opens most sections. The label fades up,
 * the heading's words rise and the intro's lines follow, as everywhere else.
 */
export function SectionIntro({
  id,
  eyebrow,
  title,
  intro,
  tone = "ink",
  align = "start",
  className,
}: SectionIntroProps) {
  const ivory = tone === "ivory";
  return (
    <div
      className={cn(
        "flex max-w-3xl flex-col gap-5",
        align === "center" && "mx-auto items-center text-center",
        className,
      )}
    >
      <Reveal
        as="span"
        className={cn(
          "text-xs font-semibold tracking-[0.2em] uppercase",
          ivory ? "text-ivory/70" : "text-ink/70",
        )}
      >
        {eyebrow}
      </Reveal>
      <RevealText
        as="h2"
        id={id}
        split="words"
        className="text-4xl leading-[1.05] tracking-[-0.03em] md:text-6xl"
      >
        {title}
      </RevealText>
      {intro && (
        <RevealText
          as="p"
          split="lines"
          className={cn("max-w-xl text-lg text-pretty", ivory ? "text-ivory/75" : "text-ink/75")}
        >
          {intro}
        </RevealText>
      )}
    </div>
  );
}
