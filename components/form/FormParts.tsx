"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { Reveal } from "@/components/motion";
import { contact } from "@/content/site";
import { HONEYPOT_NAME } from "./useFormSubmit";

const linkClass =
  "font-semibold text-wine underline decoration-wine/40 underline-offset-4 transition-colors duration-300 hover:decoration-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/**
 * A field people never see and bots fill in. Off-screen rather than
 * display:none, which some bots skip. The Apps Script drops anything with it.
 */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Leave this empty
        <input type="text" name={HONEYPOT_NAME} tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

/**
 * One numbered block of a form ("01 Your brand", …). Its heading is an h2
 * on a page that is just the form (/concept), an h3 under a section's h2.
 */
export function FormGroup({
  step,
  title,
  headingAs: Heading = "h2",
  children,
}: {
  step: number;
  title: string;
  headingAs?: "h2" | "h3";
  children: ReactNode;
}) {
  const id = useId();
  return (
    <Reveal>
      <div role="group" aria-labelledby={id} className="flex flex-col gap-6 border-t border-ink/15 pt-6 md:gap-8">
        <Heading id={id} className="flex items-baseline gap-3 text-2xl tracking-[-0.02em] md:text-3xl">
          <span aria-hidden="true" className="text-base font-semibold text-ink/70 tabular-nums">
            {String(step).padStart(2, "0")}
          </span>
          {title}
        </Heading>
        {children}
      </div>
    </Reveal>
  );
}

/** Replaces the form once it's sent. Focus moves to its heading. */
export function FormSent({ title, children }: { title: string; children: ReactNode }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <Reveal className="rounded-[2rem] bg-ink/[0.04] p-6 py-10 md:p-12">
      <div role="status" className="flex max-w-xl flex-col gap-4">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-3xl leading-[1.1] tracking-[-0.03em] outline-none md:text-5xl"
        >
          {title}
        </h2>
        <div className="text-lg text-ink/75">{children}</div>
      </div>
    </Reveal>
  );
}

/** Shown above the submit button when sending fails (or no endpoint is set yet). */
export function FormError() {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-2xl border border-error p-4 md:p-5">
      <CircleAlert aria-hidden="true" className="mt-1 size-5 shrink-0 text-error" />
      <p className="text-ink/80">
        <span className="font-semibold text-error">That didn’t send.</span> Please try again, or
        reach us on{" "}
        <a
          href={contact.whatsapp.urlWithMessage}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          WhatsApp<span className="sr-only"> (opens in a new tab)</span>
        </a>{" "}
        or at{" "}
        <a href={`mailto:${contact.email}`} className={linkClass}>
          {contact.email}
        </a>
        .
      </p>
    </div>
  );
}
