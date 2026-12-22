"use client";

import { useLenis } from "lenis/react";
import { ArrowRight, X } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/Button";
import { FormError, Honeypot } from "@/components/form/FormParts";
import { useFormSubmit } from "@/components/form/useFormSubmit";
import { Input } from "@/components/Input";
import { LoopVideo, OFFER_PRESET, useMediaQuery, usePointerFine } from "@/components/motion";
import { prefersReducedMotion } from "@/components/motion/env";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { clients, offer } from "@/content/site";
import { videos } from "@/content/videos";
import { formatShortDate } from "@/lib/format";
import { EMAIL_PATTERN, HANDLE_INPUT_MAX, cleanHandle, isHandle } from "@/lib/forms";
import { newOffer, saveOffer, type SavedOffer, type ShownBy } from "@/lib/offer";
import { cn } from "@/lib/utils";

/** Below this the popup is a bottom sheet (Tailwind's md). Same as LoopVideo's tall cut. */
const PHONE_QUERY = "(max-width: 767px)";
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled])';
/** The handle rule from the design, on top of Instagram's own (isHandle). */
const HANDLE_RULE = /^[A-Za-z0-9._]{2,30}$/;
const P = OFFER_PRESET;
const { popup } = offer;
const clientNames = clients.map((client) => client.name).join(" · ");

/** "@bombay.creamery ", "bombay creamery" or a profile link → "bombay.creamery" / "bombaycreamery" */
function cleanOfferHandle(value: string): string {
  return cleanHandle(value).replace(/\s+/g, "");
}

function validHandle(handle: string): boolean {
  return HANDLE_RULE.test(handle) && isHandle(handle);
}

/** How it closed: "prices" = the visitor pressed "See the prices". */
export type OfferCloseReason = "prices" | undefined;

export type OfferDialogProps = {
  shownBy: ShownBy;
  /** Called once it has closed (after its exit animation). */
  onClose: (reason?: OfferCloseReason) => void;
};

/**
 * The first-visit offer popup (opened by <Offer>, loaded only then): their
 * brand's Instagram handle and email, in one step. Once the lead has reached
 * the Sheet the offer is saved in the browser and every package price on the
 * site drops by 10% (no code to copy). Desktop: a centred dialog with the
 * offer video on ink beside the form; phones: a bottom sheet with the video
 * on top, which can be swiped down.
 *
 * Modal: rendered at the end of <body> with everything else inert, focus
 * kept inside, Escape and the backdrop close it, and the page doesn't scroll
 * (Lenis stopped; html.offer-open for native scrolling).
 */
export default function OfferDialog({ shownBy, onClose }: OfferDialogProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const expiresRef = useRef<HTMLInputElement>(null);
  const closing = useRef(false);

  const phone = useMediaQuery(PHONE_QUERY);
  const finePointer = usePointerFine();
  const lenis = useLenis();
  const pathname = usePathname();
  const titleId = useId();

  const [handle, setHandle] = useState("");
  /** The offer sent with the lead; it's the visitor's once the request succeeds. */
  const [pending, setPending] = useState<SavedOffer | null>(null);
  const { formProps, status, errors } = useFormSubmit();

  const claimed = status === "sent" ? pending : null;
  // Read out by screen readers: the first field's problem.
  const alert = claimed ? "" : (errors.instagram ?? errors.email ?? "");

  // Entrance: backdrop fades, the dialog rises (phones: the sheet slides up).
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-offer-backdrop]", { opacity: 0, ...P.backdrop });
      if (panelRef.current) {
        gsap.from(
          panelRef.current,
          phone
            ? {
                ...P.sheet.from,
                duration: P.sheet.duration,
                ease: P.sheet.ease,
              }
            : {
                ...P.dialog.from,
                duration: P.dialog.duration,
                ease: P.dialog.ease,
              },
        );
      }
    },
    { scope: rootRef },
  );

  // Not in the GSAP context: its tween ends by unmounting the dialog anyway.
  const close = (reason?: OfferCloseReason) => {
    if (closing.current) return;
    closing.current = true;
    const panel = panelRef.current;
    const done = () => onClose(reason);
    if (prefersReducedMotion() || !panel) {
      done();
      return;
    }
    gsap
      .timeline({ onComplete: done })
      .to(panel, phone ? { yPercent: 100, ...P.close } : { opacity: 0, y: 16, ...P.close }, 0)
      .to(rootRef.current?.querySelector("[data-offer-backdrop]") ?? [], { opacity: 0, ...P.close }, 0);
  };
  // The latest close for the listeners below, which are set up once.
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  // Modal while open: the rest of the page is inert, nothing scrolls,
  // Escape closes, Tab stays inside.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const html = document.documentElement;
    const inerted: HTMLElement[] = [];
    for (const el of Array.from(document.body.children)) {
      if (el === root || !(el instanceof HTMLElement) || el.tagName === "SCRIPT" || el.inert) continue;
      el.inert = true;
      inerted.push(el);
    }
    html.classList.add("offer-open");

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => !el.hidden && el.offsetParent !== null,
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !root.contains(active);
      if (e.shiftKey && (active === first || outside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || outside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      inerted.forEach((el) => (el.inert = false));
      html.classList.remove("offer-open");
    };
  }, []);

  useEffect(() => {
    lenis?.stop();
    return () => lenis?.start();
  }, [lenis]);

  // Focus: the handle field, then the "applied" heading. On a touch screen
  // the title instead: focusing the field would pop the keyboard up over the
  // offer before they've read it.
  useEffect(() => {
    const first = finePointer ? handleRef.current : titleRef.current;
    (claimed ? doneRef.current : first)?.focus({
      preventScroll: true,
    });
  }, [claimed, phone, finePointer]);

  // The lead reached the Sheet: keep the offer (every package price drops at once).
  useEffect(() => {
    if (claimed) saveOffer(claimed);
  }, [claimed]);

  const onHandleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setHandle(cleanOfferHandle(event.target.value));
  };
  // The handle rule, as the field's own validity. In the capture phase: the
  // form's onInput (which clears a fixed error) runs before the field's onChange.
  const checkHandle = (event: FormEvent<HTMLInputElement>) => {
    const cleaned = cleanOfferHandle(event.currentTarget.value);
    event.currentTarget.setCustomValidity(cleaned && !validHandle(cleaned) ? popup.handleError : "");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    // Made now, sent with the lead, and kept only if the request succeeds.
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    const next = newOffer(handle, email);
    if (expiresRef.current) expiresRef.current.value = next.expiresAt.slice(0, 10);
    setPending(next);
    void formProps.onSubmit(event);
  };

  // Phones: drag the sheet down by its top to close it.
  const drag = useRef<{
    y: number;
    t: number;
    id: number;
    moving: boolean;
  } | null>(null);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!phone || e.button !== 0) return;
    drag.current = {
      y: e.clientY,
      t: e.timeStamp,
      id: e.pointerId,
      moving: false,
    };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const panel = panelRef.current;
    if (!d || d.id !== e.pointerId || !panel) return;
    const dy = e.clientY - d.y;
    if (!d.moving && dy > 8) {
      d.moving = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (d.moving) gsap.set(panel, { y: Math.max(0, dy) });
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    const panel = panelRef.current;
    if (!d || !d.moving || !panel) return;
    const dy = e.clientY - d.y;
    const speed = dy / Math.max(1, e.timeStamp - d.t);
    if (dy > P.swipeClose.distance || speed > P.swipeClose.velocity) close();
    else gsap.to(panel, { y: 0, duration: 0.3, ease: "power3.out" });
  };

  // ---- The pieces both layouts use ----

  const eyebrow = <span className="text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase">{popup.eyebrow}</span>;

  const form = (
    <form {...formProps} onSubmit={submit} noValidate className="flex flex-col gap-4">
      <input type="hidden" name="form" value="offer" />
      <Honeypot />
      <input ref={expiresRef} type="hidden" name="expires" defaultValue="" />
      <input type="hidden" name="page" value={pathname} />
      <input type="hidden" name="shownBy" value={shownBy} />
      {/* Side by side from lg, so the whole form fits the 588px dialog. */}
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-3">
        <Input
          ref={handleRef}
          label={popup.handleLabel}
          name="instagram"
          prefix="@"
          required
          optional={false}
          value={handle}
          onChange={onHandleChange}
          onInputCapture={checkHandle}
          placeholder={popup.handlePlaceholder}
          missing={popup.handleError}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          maxLength={HANDLE_INPUT_MAX}
          error={errors.instagram}
        />
        <Input
          label={popup.emailLabel}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="send"
          maxLength={200}
          pattern={EMAIL_PATTERN}
          required
          optional={false}
          placeholder={popup.emailPlaceholder}
          missing={popup.emailError}
          invalid={popup.emailError}
          error={errors.email}
        />
      </div>
      {status === "error" && <FormError />}
      <div className={cn("flex gap-x-4 gap-y-2", phone ? "flex-col" : "flex-wrap items-center")}>
        <Button type="submit" disabled={status === "sending"} className={cn(phone && "w-full")}>
          {status === "sending" ? popup.sending : popup.button}
          {status !== "sending" && <ArrowRight aria-hidden="true" className="size-4" />}
        </Button>
        <span className={cn("text-[13px] leading-normal text-ink/70", phone && "text-center")}>{popup.emailNote}</span>
      </div>
    </form>
  );

  const done = claimed && (
    <>
      <Title id={titleId} parts={popup.doneTitle} headingRef={doneRef} phone={phone} />
      <p
        className={cn(
          "text-ink/75",
          phone ? "mt-2.5 text-[15px] leading-normal" : "mt-4 max-w-[26.25rem] leading-relaxed",
        )}
      >
        {popup.done(formatShortDate(claimed.expiresAt))}
      </p>
      <div className={cn("flex gap-3", phone ? "mt-6 flex-col" : "mt-auto flex-wrap pt-6")}>
        <Button type="button" onClick={() => close("prices")}>
          {popup.pricesButton}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
        <Button
          href={`/concept?instagram=${encodeURIComponent(claimed.handle)}`}
          variant="secondary"
          onClick={() => onClose()}
        >
          {popup.conceptButton}
        </Button>
      </div>
    </>
  );

  /** The offer video: always playing (it has its own pause button). */
  const preview = (mini: boolean) => (
    <LoopVideo
      video={videos.popupPreview}
      tallQuery={PHONE_QUERY}
      className="absolute inset-0"
      objectClassName={mini ? "object-cover" : "object-contain"}
      controlClassName={mini ? "right-2 bottom-2" : "right-4 bottom-4"}
    />
  );

  const closeButton = (tone: "ink" | "ivory") => (
    <button
      type="button"
      aria-label={popup.close}
      onClick={() => close()}
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2",
        tone === "ivory"
          ? "border-ivory/30 bg-ink/40 text-ivory hover:bg-ivory hover:text-ink focus-visible:outline-ivory"
          : "border-ink/25 text-ink hover:bg-ink hover:text-ivory focus-visible:outline-ink",
      )}
    >
      <X aria-hidden="true" className="size-[1.125rem]" />
    </button>
  );

  const intro = (short: boolean) => (
    <>
      <Title id={titleId} parts={popup.title} headingRef={titleRef} phone={phone} />
      <p
        className={cn(
          "text-ink/75",
          short ? "mt-2.5 text-[15px] leading-normal" : "mt-3 max-w-[26.25rem] leading-relaxed",
        )}
      >
        {short ? popup.bodyShort : popup.body}
      </p>
    </>
  );

  const dialog = phone ? (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-lenis-prevent
      className="absolute inset-x-0 bottom-0 flex max-h-[calc(100svh-0.75rem)] flex-col overflow-y-auto overscroll-contain rounded-t-[1.75rem] bg-ivory px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] text-ink shadow-2xl shadow-ink/40"
    >
      {/* Grab here (from the sheet's top edge) to swipe it down. */}
      <div
        className="touch-none pt-2.5"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-ink/20" />
        <div className="mt-3.5 flex items-start gap-3">
          <div className="relative h-[150px] min-w-0 flex-1 overflow-hidden rounded-[18px] bg-ink">{preview(true)}</div>
          {closeButton("ink")}
        </div>
      </div>

      <div className="mt-5">{eyebrow}</div>
      {claimed ? (
        done
      ) : (
        <>
          {intro(true)}
          <div className="mt-5">{form}</div>
        </>
      )}
    </div>
  ) : (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="pointer-events-auto grid h-[min(36.75rem,calc(100svh-3rem))] w-full max-w-[61rem] grid-cols-[minmax(0,1fr)_21rem] overflow-hidden rounded-[2rem] bg-ivory text-ink shadow-2xl ring-1 shadow-ink/50 ring-ivory/20 lg:grid-cols-[minmax(0,1fr)_25rem]"
      >
        <div
          data-lenis-prevent
          className="flex min-h-0 flex-col overflow-y-auto overscroll-contain px-8 pt-10 pb-8 lg:px-[3.25rem] lg:pb-9"
        >
          {eyebrow}
          {claimed ? (
            done
          ) : (
            <>
              {intro(false)}
              <p className="mt-4 border-t border-ink/12 pt-3 text-[13px] leading-normal text-ink/70">
                {popup.clientsLabel} <span className="font-semibold text-ink">{clientNames}</span>
              </p>
              <div className="mt-auto pt-5">{form}</div>
            </>
          )}
        </div>

        <div className="relative min-h-0 bg-ink">
          {preview(false)}
          <div className="absolute top-[1.125rem] right-[1.125rem] z-10">{closeButton("ivory")}</div>
        </div>
      </div>
    </div>
  );

  return createPortal(
    <div ref={rootRef} className="fixed inset-0 z-60">
      <div data-offer-backdrop aria-hidden="true" onClick={() => close()} className="absolute inset-0 bg-ink/60" />
      {dialog}
      <p role="alert" data-offer-alert className="sr-only">
        {alert}
      </p>
    </div>,
    document.body,
  );
}

/** "10% off your *first* build.": Epilogue, with the one Fraunces italic accent word in wine. */
function Title({
  id,
  parts,
  phone,
  headingRef,
}: {
  id: string;
  parts: { before: string; accent: string; after: string };
  phone: boolean;
  headingRef?: RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <h2
      id={id}
      ref={headingRef}
      tabIndex={headingRef ? -1 : undefined}
      className={cn(
        "font-display font-semibold tracking-[-0.03em] outline-none",
        phone ? "mt-2.5 text-[2rem] leading-[1.04]" : "mt-6 text-[2.5rem] leading-[1.02] lg:text-[2.875rem]",
      )}
    >
      {parts.before} <span className="font-serif font-normal text-wine italic">{parts.accent}</span>
      {/^[.,]/.test(parts.after) ? "" : " "}
      {parts.after}
    </h2>
  );
}
