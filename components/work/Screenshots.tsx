import Image from "next/image";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/motion";
import { cn } from "@/lib/utils";
import type { Screenshot } from "@/types/project";

/** One screenshot, uncropped. Phone (portrait) shots are kept narrow. */
function Shot({ shot, sizes }: { shot: Screenshot; sizes: string }) {
  const portrait = shot.height > shot.width;
  return (
    <Reveal
      as="figure"
      variant="image"
      className={cn(
        "overflow-hidden rounded-2xl bg-ink/[0.04] md:rounded-3xl",
        portrait && "mx-auto w-full max-w-sm",
      )}
    >
      <Image
        src={shot.src}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        sizes={sizes}
        className="h-auto w-full"
      />
    </Reveal>
  );
}

/** The big screenshot under the case-study hero. Nothing if there isn't one. */
export function LeadScreenshot({ shot }: { shot?: Screenshot }) {
  if (!shot) return null;
  return (
    // No bottom padding: the case-study details below bring their own.
    <Section spacing="tight" as="div" className="pb-0 md:pb-0">
      <Container>
        <Shot shot={shot} sizes="(min-width: 1600px) 1376px, 100vw" />
      </Container>
    </Section>
  );
}

/** The rest of the screenshots, two to a row from md. Nothing if there are none. */
export function ScreenshotGallery({ shots, name }: { shots: Screenshot[]; name: string }) {
  if (shots.length === 0) return null;
  return (
    <Section spacing="tight" aria-label={`More screenshots of the ${name} site`}>
      <Container className="grid items-start gap-4 md:grid-cols-2 md:gap-5">
        {shots.map((shot) => (
          <Shot key={shot.src} shot={shot} sizes="(min-width: 768px) 50vw, 100vw" />
        ))}
      </Container>
    </Section>
  );
}
