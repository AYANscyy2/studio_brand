"use client";

import { useLenis } from "lenis/react";
import { ArrowRight, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type PointerEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/Button";
import { FormError, Honeypot } from "@/components/form/FormParts";
import { useFormSubmit } from "@/components/form/useFormSubmit";
import { Input } from "@/components/Input";
import { LoopVideo, OFFER_PRESET, useMediaQuery } from "@/components/motion";
import { prefersReducedMotion } from "@/components/motion/env";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { clients, offer } from "@/content/site";
import { videos } from "@/content/videos";
import { EMAIL_PATTERN, HANDLE_INPUT_MAX, cleanHandle, isHandle } from "@/lib/forms";
import { makeCode, newOffer, saveOffer, type SavedOffer, type ShownBy } from "@/lib/offer";
import { cn } from "@/lib/utils";
import { CopyCode } from "./CopyCode";
import { OfferSketch } from "./OfferSketch";

/** Below this the popup is a bottom sheet (Tailwind's md). Same as LoopVideo's tall cut. */
const PHONE_QUERY = "(max-width: 767px)";
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled])';
/** The handle rule from the design, on top of Instagram's own (isHandle). */
const HANDLE_RULE = /^[A-Za-z0-9._]{2,30}$/;
const CODE_ID = "offer-code";
const P = OFFER_PRESET;
const { popup } = offer;
const clientNames = clients.map((client) => client.name).join(" · ");

type Step = "handle" | "email" | "done";

/** "@bombay.creamery ", "bombay creamery" or a profile link → "bombay.creamery" / "bombaycreamery" */
function cleanOfferHandle(value: string): string {
  return cleanHandle(value).replace(/\s+/g, "");
}

function validHandle(handle: string): boolean {
  return HANDLE_RULE.test(handle) && isHandle(handle);
}

export type OfferDialogProps = {
  shownBy: ShownBy;
  /** Called once it has closed (after its exit animation). */
  onClose: () => void;
};

/**
 * The first-visit offer popup (opened by <Offer>, loaded only then): their
 * brand's Instagram handle, then an email, then their code. Desktop: a
 * centred dialog with the store sketch on ink beside the form; phones: a
 * bottom sheet that can be swiped down.
 *
 * Modal: rendered at the end of <body> with everything else inert, focus
 * kept inside, Escape and the backdrop close it, and the page doesn't scroll
 * (Lenis stopped; html.offer-open for native scrolling). The code is shown
 * and saved only once the lead reached the Sheet (useFormSubmit → ok).
 */
export default function OfferDialog({ shownBy, onClose }: OfferDialogProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);
  const expiresRef = useRef<HTMLInputElement>(null);
  const closing = useRef(false);

  const phone = useMediaQuery(PHONE_QUERY);
  const lenis = useLenis();
  const pathname = usePathname();
  const titleId = useId();

  const [formStep, setFormStep] = useState<"handle" | "email">("handle");
  const [handle, setHandle] = useState("");
  const [handleError, setHandleError] = useState<string>();
  /** Read out by screen readers when the handle check fails. */
  const [handleAlert, setHandleAlert] = useState("");
  /** The offer sent with the lead; it's the visitor's once the request succeeds. */
  const [pending, setPending] = useState<SavedOffer | null>(null);
  const { formProps, status, errors } = useFormSubmit();

  const claimed = status === "sent" ? pending : null;
  const step: Step = claimed ? "done" : formStep;
  const alert = step === "email" ? (errors.email ?? "") : step === "handle" ? handleAlert : "";

  // Entrance: backdrop fades, the dialog rises (phones: the sheet slides up).
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-offer-backdrop]", { opacity: 0, ...P.backdrop });
      if (panelRef.current) {
        gsap.from(
          panelRef.current,
          phone
            ? { ...P.sheet.from, duration: P.sheet.duration, ease: P.sheet.ease }
            : { ...P.dialog.from, duration: P.dialog.duration, ease: P.dialog.ease },
        );
      }
    },
    { scope: rootRef },
  );

  // Not in the GSAP context: its tween ends by unmounting the dialog anyway.
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const panel = panelRef.current;
    if (prefersReducedMotion() || !panel) {
      onClose();
      return;
    }
    gsap
      .timeline({ onComplete: onClose })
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

  // Focus follows the step: the handle field, the email field, then the code's heading.
  useEffect(() => {
    const target = step === "handle" ? handleRef.current : step === "email" ? emailRef.current : doneRef.current;
    target?.focus({ preventScroll: true });
  }, [step, phone]);

  // The lead reached the Sheet: keep the code (every price line updates).
  useEffect(() => {
    if (claimed) saveOffer(claimed);
  }, [claimed]);

  const onHandleChange = (value: string) => {
    const cleaned = cleanOfferHandle(value);
    setHandle(cleaned);
    if (handleError && validHandle(cleaned)) setHandleError(undefined);
  };

  const submitHandle = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validHandle(handle)) {
      setHandleError(popup.handleError);
      // Emptied first, so the same error is read out again on a second try.
      setHandleAlert("");
      requestAnimationFrame(() => setHandleAlert(popup.handleError));
      handleRef.current?.focus();
      return;
    }
    setHandleError(undefined);
    setHandleAlert("");
    setFormStep("email");
  };

  const submitEmail = (event: FormEvent<HTMLFormElement>) => {
    // Made now, sent with the lead, and kept only if the request succeeds.
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    const next = newOffer(makeCode(), handle, email);
    if (codeInputRef.current) codeInputRef.current.value = next.code;
    if (expiresRef.current) expiresRef.current.value = next.expiresAt.slice(0, 10);
    setPending(next);
    void formProps.onSubmit(event);
  };

  // Phones: drag the sheet down by its top to close it.
  const drag = useRef<{ y: number; t: number; id: number; moving: boolean } | null>(null);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!phone || e.button !== 0) return;
    drag.current = { y: e.clientY, t: e.timeStamp, id: e.pointerId, moving: false };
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

  const typed = handle.length > 0;
  const shownHandle = typed ? `@${handle}` : popup.sketchPlaceholder;

  // ---- The pieces both layouts use ----

  const stepCount = step !== "done" && (
    <span className="text-[13px] font-semibold text-ink/70">{popup.step(step === "handle" ? 1 : 2)}</span>
  );

  const eyebrowRow = (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs font-semibold tracking-[0.2em] text-ink/70 uppercase">{popup.eyebrow}</span>
      {stepCount}
    </div>
  );

  const handleForm = (
    <form onSubmit={submitHandle} noValidate className="flex flex-col gap-3">
      <Input
        ref={handleRef}
        label={popup.handleLabel}
        name="instagram"
        prefix="@"
        optional={false}
        value={handle}
        onChange={(e) => onHandleChange(e.target.value)}
        placeholder={popup.handlePlaceholder}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="next"
        maxLength={HANDLE_INPUT_MAX}
        error={handleError}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" className={cn(phone && "w-full")}>
          {popup.handleButton}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
        {!phone && <span className="text-[13px] text-ink/70">{popup.handleNote}</span>}
      </div>
    </form>
  );

  const emailForm = (
    <form {...formProps} onSubmit={submitEmail} noValidate className="flex flex-col gap-3">
      <input type="hidden" name="form" value="offer" />
      <Honeypot />
      <input type="hidden" name="instagram" value={handle} />
      <input ref={codeInputRef} type="hidden" name="code" defaultValue="" />
      <input ref={expiresRef} type="hidden" name="expires" defaultValue="" />
      <input type="hidden" name="page" value={pathname} />
      <input type="hidden" name="shownBy" value={shownBy} />
      <Input
        ref={emailRef}
        label={popup.emailLabel}
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={200}
        pattern={EMAIL_PATTERN}
        required
        optional={false}
        placeholder={popup.emailPlaceholder}
        missing={popup.emailError}
        invalid={popup.emailError}
        error={errors.email}
        // 52px, as in the design: the email step has one more line than the handle step.
        className="h-13"
        after={<p className="text-[13px] leading-normal text-ink/70">{popup.emailNote}</p>}
      />
      {status === "error" && <FormError />}
      <div className={cn("flex gap-3", phone ? "flex-col" : "flex-wrap items-center")}>
        <Button type="submit" disabled={status === "sending"} className={cn(phone && "w-full")}>
          {status === "sending" ? popup.sending : popup.emailButton}
        </Button>
        <button
          type="button"
          onClick={() => setFormStep("handle")}
          className="inline-flex h-11 items-center justify-center rounded-full px-3 text-[15px] font-semibold text-ink/80 underline-offset-4 transition-colors hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {popup.back}
        </button>
      </div>
    </form>
  );

  const done = claimed && (
    <>
      <Title id={titleId} parts={popup.doneTitle} headingRef={doneRef} phone={phone} />
      <p className={cn("text-ink/75", phone ? "mt-2 text-[15px]" : "mt-3.5")}>
        {popup.sentTo}{" "}
        <strong className="font-semibold text-ink [overflow-wrap:anywhere]">{claimed.email}</strong>.
      </p>
      <div
        className={cn(
          "flex items-center justify-between gap-3 rounded-2xl border border-dashed border-ink/50",
          phone ? "mt-4 py-3 pr-3 pl-4" : "mt-6 py-3.5 pr-3.5 pl-5",
        )}
      >
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-semibold tracking-[0.16em] text-ink/70 uppercase">{popup.codeLabel}</span>
          <span
            id={CODE_ID}
            className={cn(
              "font-display font-semibold tracking-[0.04em] whitespace-nowrap",
              phone ? "text-xl" : "text-[1.625rem] leading-tight",
            )}
          >
            {claimed.code}
          </span>
        </div>
        <CopyCode code={claimed.code} targetId={CODE_ID} />
      </div>
      <p className="mt-3 text-[13px] leading-normal text-ink/70">{popup.rule}</p>
      <div className={cn("flex gap-3", phone ? "mt-5 flex-col" : "mt-auto flex-wrap pt-6")}>
        <Button href={`/concept?instagram=${encodeURIComponent(claimed.handle)}`} onClick={onClose}>
          {popup.conceptButton}
        </Button>
        <Button href="/pricing" variant="secondary" onClick={onClose}>
          {popup.packagesButton}
        </Button>
      </div>
    </>
  );

  /** The video while the handle is empty; the store sketch from the first character. */
  const preview = (mini: boolean) => (
    <>
      <div
        className={cn("absolute inset-0 transition-opacity motion-reduce:transition-none", typed && "opacity-0")}
        style={{ transitionDuration: `${P.crossfadeMs}ms` }}
      >
        <LoopVideo
          video={videos.popupPreview}
          tallQuery={PHONE_QUERY}
          paused={typed}
          className="absolute inset-0"
          objectClassName={mini ? "object-cover" : "object-contain"}
          controlClassName={mini ? "right-2 bottom-2" : "right-3 bottom-3"}
        />
      </div>
      <div
        className={cn(
          "absolute inset-0 transition-opacity motion-reduce:transition-none",
          !typed && "pointer-events-none opacity-0",
        )}
        style={{ transitionDuration: `${P.crossfadeMs}ms` }}
      >
        {typed && <OfferSketch handle={handle} mini={mini} />}
      </div>
    </>
  );

  const closeButton = (tone: "ink" | "ivory") => (
    <button
      type="button"
      aria-label={popup.close}
      onClick={close}
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2",
        tone === "ivory"
          ? "border-ivory/30 text-ivory hover:bg-ivory hover:text-ink focus-visible:outline-ivory"
          : "border-ink/25 text-ink hover:bg-ink hover:text-ivory focus-visible:outline-ink",
      )}
    >
      <X aria-hidden="true" className="size-[1.125rem]" />
    </button>
  );

  const intro = (short: boolean) => (
    <>
      <Title id={titleId} parts={popup.title} phone={phone} />
      <p className={cn("text-ink/75", short ? "mt-2.5 text-[15px] leading-normal" : "mt-3 max-w-[26.25rem] leading-relaxed")}>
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

      <div className="mt-5">{eyebrowRow}</div>
      {step === "done" ? (
        done
      ) : (
        <>
          {intro(true)}
          <div className="mt-5">{step === "handle" ? handleForm : emailForm}</div>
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
          {eyebrowRow}
          {step === "done" ? (
            done
          ) : (
            <>
              {intro(false)}
              <p className="mt-5 border-t border-ink/12 pt-3.5 text-[13px] leading-normal text-ink/70">
                {popup.clientsLabel} <span className="font-semibold text-ink">{clientNames}</span>
              </p>
              <div className="mt-auto pt-5">{step === "handle" ? handleForm : emailForm}</div>
            </>
          )}
        </div>

        <div className="relative flex min-h-0 flex-col bg-ink px-7 pt-7 pb-6 text-ivory">
          <div className="absolute top-[1.125rem] right-[1.125rem] z-10">{closeButton("ivory")}</div>
          <p aria-hidden="true" className="mt-3 truncate pr-14 text-sm text-ivory/70">
            {popup.sketchCaption}{" "}
            <strong className={cn("font-semibold", typed ? "text-ivory" : "text-ivory/70")}>{shownHandle}</strong>
          </p>
          <div className="relative mt-5 min-h-0 flex-1 overflow-hidden rounded-[18px]">{preview(false)}</div>
          <p aria-hidden="true" className="mt-4 text-[13px] leading-[1.55] text-ivory/70">
            {popup.sketchNote}
          </p>
        </div>
      </div>
    </div>
  );

  return createPortal(
    <div ref={rootRef} className="fixed inset-0 z-60">
      <div data-offer-backdrop aria-hidden="true" onClick={close} className="absolute inset-0 bg-ink/60" />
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
