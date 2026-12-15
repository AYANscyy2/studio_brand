import { PreviewPanel } from "@/components/form/PreviewPanel";
import { videos } from "@/content/videos";

/** The /creators box: an audience becoming a site of their own, captioned with their handle. */
export function CreatorPreview({ handle }: { handle: string }) {
  return (
    <PreviewPanel
      video={videos.creatorsPreview}
      caption="A site concept for"
      placeholder="@yourhandle"
      handle={handle}
      note="Your real concept is designed around your content and your audience."
      // A narrow phone in the middle; followers drift in from 116px of 1440 on the left.
      zoomClassName="scale-[1.18]"
    />
  );
}
