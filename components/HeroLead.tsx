"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLenis } from "lenis/react";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/Button";
import { InstagramIcon } from "@/components/InstagramIcon";
import { Honeypot } from "@/components/form/FormParts";
import { onLoaderDone } from "@/components/motion";
import { HandleCheck, tidyHandleInput } from "@/components/form/handle";
import { FORM_ENDPOINT } from "@/components/form/useFormSubmit";
import { creatorLead, handleErrors, heroLead, type LeadCopy } from "@/content/site";
import {
  HANDLE_INPUT_MAX,
  HONEYPOT_NAME,
  INSTAGRAM_PATTERN,
  cleanHandle,
  handleProblem,
} from "@/lib/forms";

/** Who the box is for: brands (home → /concept) or creators (/creators). */
export type LeadLane = "brand" | "creator";

const COPY: Record<LeadLane, LeadCopy> = { brand: heroLead, creator: creatorLead };

/** Where the creator box sends people: the form at the bottom of /creators. */
const CREATOR_FORM = "creator-concept";

/** The handle already sent this visit, so pressing again isn't a second lead. */
const SENT_KEY = "d2a:quick-lead";

/**
 * "Bombay.Creamery_" → "bombaycreamery.in" (dots and underscores can't go in a domain).
 * A link with no handle in it (e.g. to a post) shows the placeholder's domain.
 */
function previewDomain(handle: string, fallback: string) {
  const name = handleProblem(handle) === "link" ? "" : handle.toLowerCase().replace(/[^a-z0-9]/g, "");
  return `${name || fallback}.in`;
}

/**
 * Saves the handle as a "quick" lead (functions/api/submit.ts) without
 * holding up what comes next: a beacon still goes out as the page changes.
 */
function sendQuickLead(handle: string, lane: LeadLane) {
  const key = `${lane}:${handle}`;
  try {
    if (sessionStorage.getItem(SENT_KEY) === key) return;
    sessionStorage.setItem(SENT_KEY, key);
  } catch {
    // Storage blocked (private mode): send anyway.
  }
  const data = new URLSearchParams({ form: "quick", instagram: handle, lane });
  if (!navigator.sendBeacon?.(FORM_ENDPOINT, data)) {
    fetch(FORM_ENDPOINT, { method: "POST", body: data, keepalive: true }).catch(() => {});
  }
}

/**
 * A hero's one-field form: an Instagram handle. With JS, pressing the button
 * saves the handle, then
 * - brand (home): opens /concept with it filled in;
 * - creator (/creators): fills it into the form at the bottom of the page and
 *   scrolls there.
 * Without JS it's a plain GET to that form (nothing saved; they fill in the
 * full form there).
 */
export function HeroLead({ lane = "brand" }: { lane?: LeadLane }) {
  const copy = COPY[lane];
  const router = useRouter();
  const lenis = useLenis();
  const formRef = useRef<HTMLFormElement>(null);
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");
  const id = useId();
  const labelId = `${id}-label`;
  const errorId = `${id}-error`;
  const noteId = `${id}-note`;

  // Our own message instead of the browser's bubble, once JS runs.
  useEffect(() => {
    if (formRef.current) formRef.current.noValidate = true;
  }, []);

  // While the box is showing, the floating WhatsApp button (phones) steps aside:
  // it would cover the box's button. WhatsAppButton reads <html data-hero-lead>.
  // "Showing" = on screen and not covered: <ScrollFog> holds the hero in place
  // while the next section slides over it, so being in the viewport isn't enough.
  useEffect(() => {
    const form = formRef.current;
    const hero = form?.closest("section");
    if (!form || !hero) return;
    const root = document.documentElement;
    let frame = 0;

    const update = () => {
      frame = 0;
      const box = form.getBoundingClientRect();
      let showing = box.bottom > 0 && box.top < window.innerHeight;
      if (showing) {
        const y = Math.min(Math.max(box.top + box.height / 2, 0), window.innerHeight - 1);
        const hit = document.elementFromPoint(box.left + box.width / 2, y);
        // Covered by something later in the page (the sections sliding over the hero).
        const covered =
          !!hit &&
          !hero.contains(hit) &&
          !!(hero.compareDocumentPosition(hit) & Node.DOCUMENT_POSITION_FOLLOWING);
        showing = !covered;
      }
      if (showing) root.dataset.heroLead = "visible";
      else delete root.dataset.heroLead;
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    const offLoader = onLoaderDone(schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      offLoader();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      delete root.dataset.heroLead;
    };
  }, []);

  const onInput = (event: FormEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    // Drops a typed "@", takes the handle out of a pasted link, and checks Instagram's rules.
    setHandle(tidyHandleInput(input));
    if (error && input.validity.valid) setError("");
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.elements.namedItem("instagram") as HTMLInputElement;
    if (!input.validity.valid) {
      setError(
        input.validity.valueMissing
          ? copy.missing
          : input.validity.customError
            ? input.validationMessage
            : handleErrors.chars,
      );
      input.focus();
      return;
    }
    const value = cleanHandle(input.value);
    const trap = form.elements.namedItem(HONEYPOT_NAME) as HTMLInputElement | null;
    // A bot filled the hidden field: carry on, send nothing.
    if (!trap?.value) sendQuickLead(value, lane);
    if (lane === "brand") {
      router.push(`/concept?instagram=${encodeURIComponent(value)}`);
      return;
    }

    const section = document.getElementById(CREATOR_FORM);
    if (!section) return;
    const field = section.querySelector<HTMLInputElement>('input[name="instagram"]');
    if (field) {
      field.value = value;
      // As if typed: the form's own input handling runs.
      field.dispatchEvent(new Event("input", { bubbles: true }));
    }
    // Then the first empty field, once there (no jump: the scroll does that).
    const next = () => {
      const fields = section.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
        `form input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([name=${HONEYPOT_NAME}]), form textarea`,
      );
      Array.from(fields)
        .find((el) => !el.value)
        ?.focus({ preventScroll: true });
    };
    if (lenis) {
      // Lenis reads the page's scroll-padding-top, so it clears the navbar.
      lenis.scrollTo(section, { onComplete: next });
    } else {
      // No Lenis = reduced motion (or not started yet): jump.
      section.scrollIntoView();
      next();
    }
  };

  return (
    <form
      ref={formRef}
      action={lane === "brand" ? "/concept" : `#${CREATOR_FORM}`}
      method="get"
      onSubmit={onSubmit}
      aria-labelledby={labelId}
      className="flex w-full flex-col gap-4"
    >
      <Honeypot />
      {/* The offer, above the box. Screen-reader only from xl: there the box sits on the
          right, and this line would run into the home video's captions ("02 A real bag"). */}
      <p
        id={labelId}
        className="text-xs font-semibold tracking-[0.2em] text-ivory/80 uppercase xl:sr-only"
      >
        {copy.label}
      </p>

      {/* Phones: the box, then a full-width button. sm+: the button sits inside one pill. */}
      <div
        className={
          "flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:border sm:bg-ivory/[0.04] sm:p-2 sm:pl-5 " +
          "transition-[border-color,outline-color] duration-300 ease-kinetic sm:has-[input:focus-visible]:outline-2 sm:has-[input:focus-visible]:outline-offset-2 sm:has-[input:focus-visible]:outline-wine-light " +
          (error ? "sm:border-wine-light" : "sm:border-ivory/25 sm:hover:border-ivory/50")
        }
      >
        {/* What to type, always visible (the placeholder goes once they type): the
            Instagram icon and "Your Instagram handle" above "@ yourbrand". */}
        <div
          className={
            "flex h-14 min-w-0 items-center gap-3 rounded-full border bg-ivory/[0.04] px-5 sm:flex-1 sm:border-0 sm:bg-transparent sm:px-0 " +
            "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-wine-light sm:has-[input:focus-visible]:outline-none " +
            (error ? "border-wine-light" : "border-ivory/25")
          }
        >
          <InstagramIcon className="size-5 shrink-0 text-ivory/70" />
          <div className="flex min-w-0 flex-1 flex-col">
            <label htmlFor={`${id}-input`} className="text-xs leading-4 font-semibold text-ivory/70">
              {copy.fieldLabel}
            </label>
            <div className="flex min-w-0 items-center gap-1">
              <span aria-hidden="true" className="text-lg leading-6 text-ivory/60">
                @
              </span>
              <input
                id={`${id}-input`}
                name="instagram"
                required
                pattern={INSTAGRAM_PATTERN}
                maxLength={HANDLE_INPUT_MAX}
                placeholder={copy.placeholder}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${errorId} ${noteId}` : noteId}
                onInput={onInput}
                // 18px text: no zoom on iOS. Placeholder ivory/55 is 5.9:1 on ink.
                className="h-6 min-w-0 flex-1 bg-transparent text-lg leading-6 text-ivory outline-none placeholder:text-ivory/55"
              />
            </div>
          </div>
        </div>
        <Button type="submit" tone="ivory" className="h-14 w-full px-7 text-base sm:w-auto">
          {copy.button}
        </Button>
      </div>

      {error ? (
        // Not the form red (fails on ink): ivory text with a wine-light icon.
        <p id={errorId} className="flex items-start gap-2 text-sm font-semibold text-ivory">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-wine-light" />
          {error}
        </p>
      ) : (
        <HandleCheck handle={handle} tone="ink" />
      )}

      <p id={noteId} className="text-[15px] text-ivory/75">
        {copy.noteBefore}{" "}
        <span className="font-semibold break-all text-ivory">{previewDomain(handle, copy.placeholder)}</span>{" "}
        {copy.noteAfter}
        <span aria-hidden="true"> · </span>
        <Link
          href={copy.workLink.href}
          className="font-semibold whitespace-nowrap text-ivory underline decoration-ivory/40 underline-offset-4 transition-colors duration-300 hover:text-wine-light hover:decoration-wine-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
        >
          {copy.workLink.label}
        </Link>
      </p>
    </form>
  );
}
