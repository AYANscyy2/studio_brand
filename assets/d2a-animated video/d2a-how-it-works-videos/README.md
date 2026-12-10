# d2a — "How it works" step videos

Six vector clips, one per entry in `processSteps` (content/site.ts):

| File | Step |
|---|---|
| step-01-free-concept | Free concept: feed grid → d2a → homepage on a phone |
| step-02-short-call | Short call: voice wave between two people → one package selected |
| step-03-written-quote | Written quote: the quote writes itself, then a wine seal |
| step-04-advance-content | Advance and content: first payment part, the sheet fills, the delivery clock starts |
| step-05-design-approval | Design approval: scroll the design on a phone, tap, approved, second part |
| step-06-go-live | Go live: last part, switch on, live dot, orders rising, keys handed over |

- 1440 × 1440, 30 fps, 3.6 s, no audio. `.webm` (VP9) + `.mp4` (H.264) + `.webp` poster.
- **Play once, hold the last frame.** They're not made to loop. The poster is the settled final frame,
  so it also works as the still for reduced motion.
- Background is flat `#EEE7DC`. Give the sticky card that exact background so the video edge disappears.
  Put the step number + title over it in HTML; the top ~25% and bottom ~15% of the frame are kept clear.
- Colours: Ink #0E0E0E, Ivory #F7F3EC fills, Wine #A84D74 accents. No text, prices or percentages
  are baked in (the payment bar has three equal parts), so copy changes never need a re-render.
- Square, so the same files work on desktop and phone (`object-fit: cover` in a ~1.08:1 card crops only a
  sliver top and bottom).

Suggested wiring: on step enter → `video.currentTime = 0; video.play()`; on leave → pause.
`preload="metadata"`, `muted playsInline`, no `loop`. Under prefers-reduced-motion show the poster only.
