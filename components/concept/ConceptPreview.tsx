import { PreviewPanel } from "@/components/form/PreviewPanel";
import { videos } from "@/content/videos";

/** The /concept box: a feed becoming a store, captioned with their handle. */
export function ConceptPreview({ handle }: { handle: string }) {
  return (
    <PreviewPanel
      video={videos.conceptPreview}
      caption="A store concept for"
      placeholder="@yourbrand"
      handle={handle}
      note="Your real concept is designed around your products and your Instagram."
      // The art spans 83% of the frame's width: 1.08× keeps ~5% clear each side.
      zoomClassName="scale-[1.08]"
    />
  );
}
