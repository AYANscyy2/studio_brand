"use client";

import Link from "next/link";
import { useEffect, useRef, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { FormError, Honeypot } from "@/components/form/FormParts";
import { useFormSubmit } from "@/components/form/useFormSubmit";
import { Input, Textarea } from "@/components/Input";
import { WHATSAPP_FLOAT } from "@/components/layout/WhatsAppButton";
import { Logo } from "@/components/Logo";
import { NIGHT_PRESET, onHeroStart } from "@/components/motion";
import { prefersReducedMotion } from "@/components/motion/env";
import { gsap, useGSAP } from "@/components/motion/gsap";
import { OfferField } from "@/components/offer/OfferField";
import { Paper } from "@/components/Paper";
import { contactPage, nav } from "@/content/site";
import { REPLY_PATTERN } from "@/lib/forms";
import { cn } from "@/lib/utils";

/**
 * A phone's on-screen keyboard is up (or still closing): the visible area is
 * much shorter than the window. Sending with "Go" leaves it open; tapping
 * the button starts closing it, and the page settles somewhere unexpected.
 */
function keyboardOpen(): boolean {
  const vv = window.visualViewport;
  return !!vv && window.matchMedia("(pointer: coarse)").matches && vv.height < window.innerHeight * 0.8;
}

/**
 * The /contact form, on an order slip that hangs from under the navbar.
 *
 * Same form as before: fields `name`, `reply`, `message`, hidden
 * `form=contact`, the honeypot and the offer field, posted by useFormSubmit
 * with the same rules and messages (and natively without JS). Only the look
 * and two labels changed.
 *
 * The form and the thank-you share one grid cell, so the slip keeps its size
 * when it's sent. Whichever isn't showing is `invisible` and `inert`: no
 * tabbing into it, nothing read out. The thank-you is in the server HTML
 * but hidden, so without JS only the form shows.
 *
 * Motion, once, after the loader: the slip drops 60px and settles with a
 * tiny swing (NIGHT_PRESET.slip). Focus inside it ends the drop at once, so
 * a field someone tapped never moves. On sending, the "Got it" stamp lands.
 */
export function OrderSlip({ className }: { className?: string }) {
  const { formProps, status, errors } = useFormSubmit();
  const sent = status === "sent";
  const { slip } = contactPage;

  const rootRef = useRef<HTMLDivElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  // Whether the phone keyboard was up when the visitor sent the slip.
  const sentFromKeyboard = useRef(false);

  // The drop.
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || prefersReducedMotion()) return;
      const { from, ...vars } = NIGHT_PRESET.slip;
      const tween = gsap.fromTo(
        root,
        { ...from, transformOrigin: "50% 0%" },
        { y: 0, rotation: 0, ...vars, paused: true, clearProps: "transform" },
      );
      const finish = () => tween.progress(1);
      root.addEventListener("focusin", finish);
      const stopWaiting = onHeroStart(() => tween.play());
      return () => {
        stopWaiting();
        root.removeEventListener("focusin", finish);
      };
    },
    { scope: rootRef },
  );

  // While the slip is on screen, the floating WhatsApp button (phones only)
  // steps aside: it would cover the fields and "Send the slip". WhatsApp is
  // one of the rows just above. The flag goes on the button itself, as
  // HeroLead does; this component is its only owner.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const button = () => document.querySelector<HTMLElement>(WHATSAPP_FLOAT);
    const observer = new IntersectionObserver((entries) => {
      button()?.toggleAttribute("data-at-slip", entries[entries.length - 1].isIntersecting);
    });
    observer.observe(root);
    return () => {
      observer.disconnect();
      button()?.removeAttribute("data-at-slip");
    };
  }, []);

  // Sent: focus the thank-you (read out by screen readers), land the stamp,
  // and if the keyboard was up, bring the thank-you into view below the
  // navbar once the keyboard has gone.
  useEffect(() => {
    if (!sent) return;
    const title = titleRef.current;
    const thanks = thanksRef.current;
    if (!title || !thanks) return;

    title.focus({ preventScroll: sentFromKeyboard.current });

    let timer = 0;
    if (sentFromKeyboard.current) {
      const vv = window.visualViewport;
      const reveal = () => {
        vv?.removeEventListener("resize", onResize);
        window.clearTimeout(timer);
        thanks.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" });
      };
      // Wait for the keyboard to close (the visible area grows back), at most 600 ms.
      const onResize = () => {
        if (vv && vv.height >= window.innerHeight * 0.8) reveal();
      };
      vv?.addEventListener("resize", onResize);
      timer = window.setTimeout(reveal, 600);
      return () => {
        vv?.removeEventListener("resize", onResize);
        window.clearTimeout(timer);
      };
    }
  }, [sent]);

  useGSAP(
    () => {
      if (!sent || !stampRef.current || prefersReducedMotion()) return;
      const { from, ...vars } = NIGHT_PRESET.stamp;
      // The stamp's resting tilt is its CSS rotate; GSAP adds the landing on top.
      gsap.from(stampRef.current, { ...from, rotation: from.rotation + 12, ...vars });
    },
    { dependencies: [sent], scope: rootRef },
  );

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    sentFromKeyboard.current = keyboardOpen();
    return formProps.onSubmit(event);
  };

  return (
    <Paper
      ref={rootRef}
      // Waits hidden from the first paint until the drop's start is set (globals.css, data-intro).
      data-intro-hold
      tone="slip"
      className={cn("w-full", className)}
      paperClassName="relative flex flex-col px-[26px] pt-[26px] pb-[34px] lg:px-[48px] lg:pt-[48px] lg:pb-[56px]"
    >
      <div className="flex items-center justify-between gap-4 border-b border-ink pb-5">
        <h2 id="slip-title" className="text-[28px] leading-[1.2] tracking-[-0.03em] lg:text-[34px]">
          {slip.title}
        </h2>
        {/* 96px wide: the wordmark's minimum. */}
        <Logo tone="ink" decorative className="-m-[0.55em] text-[24.5px]" />
      </div>

      <div className="@container/slip grid flex-1 [grid-template-areas:'slip'] *:[grid-area:slip]">
        <form
          {...formProps}
          onSubmit={onSubmit}
          aria-labelledby="slip-title"
          inert={sent}
          className={cn("flex flex-col", sent && "invisible")}
        >
          <input type="hidden" name="form" value="contact" />
          <Honeypot />
          <OfferField />

          <Input
            variant="line"
            label={slip.name.label}
            placeholder={slip.name.placeholder}
            name="name"
            autoComplete="name"
            maxLength={100}
            required
            missing="Please tell us your name."
            error={errors.name}
          />
          <Input
            variant="line"
            label={slip.reply.label}
            placeholder={slip.reply.placeholder}
            name="reply"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={200}
            pattern={REPLY_PATTERN}
            required
            missing="Please add an email or WhatsApp number."
            invalid="Enter an email address or a WhatsApp number with 10 to 15 digits."
            error={errors.reply}
          />
          <Textarea
            variant="line"
            label={slip.message.label}
            placeholder={slip.message.placeholder}
            name="message"
            maxLength={2000}
            required
            missing="Please write a short message."
            error={errors.message}
          />

          <div className="mt-auto flex flex-col gap-5 pt-5 @lg/slip:flex-row @lg/slip:flex-wrap @lg/slip:items-center @lg/slip:justify-between">
            {status === "error" && (
              <div className="@lg/slip:basis-full">
                <FormError />
              </div>
            )}
            <p className="flex items-baseline justify-between gap-3.5 font-semibold @lg/slip:justify-start">
              <span>{slip.total.label}</span>
              <span className="font-display text-[38px] leading-none tracking-[-0.035em]">{slip.total.value}</span>
            </p>
            <Button
              type="submit"
              disabled={status === "sending"}
              className="h-15 px-9 text-[17px]"
            >
              {status === "sending" ? slip.sending : slip.submit}
            </Button>
          </div>
        </form>

        <div
          ref={thanksRef}
          role="status"
          inert={!sent}
          className={cn(
            "flex scroll-mt-[calc(var(--spacing-nav)+1rem)] flex-col justify-end pt-8",
            !sent && "invisible",
          )}
        >
          <div
            ref={stampRef}
            aria-hidden="true"
            className="absolute top-[104px] right-[18px] flex size-[118px] rotate-[-12deg] items-center justify-center rounded-full border-3 border-wine font-display text-2xl font-semibold tracking-[-0.02em] text-wine lg:top-[142px] lg:right-10 lg:size-[150px] lg:text-[30px]"
          >
            <span className="pt-1.5">{slip.sent.stamp}</span>
          </div>
          <p
            ref={titleRef}
            tabIndex={-1}
            className="font-display text-[38px] leading-[1.04] font-semibold tracking-[-0.045em] outline-none lg:text-[54px]"
          >
            {slip.sent.title}
          </p>
          <p className="mt-[18px] mb-[30px] max-w-[26.25rem] text-lg text-ink/70">{slip.sent.body}</p>
          <p className="flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2 border-t border-dashed border-ink pt-[22px] font-semibold">
            <span>{slip.sent.conceptPrompt}</span>
            <Link
              href={nav.cta.href}
              className="whitespace-nowrap text-wine-dark underline underline-offset-[5px] transition-colors hover:text-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine"
            >
              {nav.cta.label}
            </Link>
          </p>
        </div>
      </div>
    </Paper>
  );
}
