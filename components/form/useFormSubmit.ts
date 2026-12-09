"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ScrollTrigger } from "@/components/motion/gsap";
import { HONEYPOT_NAME } from "@/lib/forms";

/**
 * Where the forms post: the Cloudflare Pages Function (functions/api/submit.ts),
 * which saves to MongoDB and passes the entry on to the Apps Script for the
 * Sheet and the email. NEXT_PUBLIC_FORM_ENDPOINT (inlined at build time)
 * overrides it, e.g. with the Apps Script URL on a host without the function.
 */
export const FORM_ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT || "/api/submit";

export type FormStatus = "idle" | "sending" | "sent" | "error";
export type FormErrors = Record<string, string>;

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function isField(el: Element): el is Field {
  return (
    el instanceof HTMLInputElement ||
    el instanceof HTMLTextAreaElement ||
    el instanceof HTMLSelectElement
  );
}

/**
 * The field's own message for what's wrong with it: data-missing, a message
 * set with setCustomValidity (e.g. the handle rules), or data-invalid.
 */
function messageFor(field: Field): string {
  const { validity, dataset } = field;
  if (validity.valueMissing) return dataset.missing ?? "Please fill this in.";
  if (validity.customError && field.validationMessage) return field.validationMessage;
  return dataset.invalid ?? dataset.missing ?? "Please check this.";
}

/**
 * "Pick at least one" checkbox groups (<Choices multiple required>): with
 * none ticked, the first box carries the group's error, so it's checked,
 * ordered and focused like any other field.
 */
function syncRequiredGroups(form: HTMLFormElement) {
  for (const group of Array.from(form.querySelectorAll("[data-required-group]"))) {
    const boxes = Array.from(group.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'));
    const none = !boxes.some((box) => box.checked);
    boxes.forEach((box, i) => {
      box.setCustomValidity(none && i === 0 ? (box.dataset.missing ?? "Please pick at least one.") : "");
    });
  }
}

/** Every invalid field's error, by name (radio and checkbox groups once), in page order. */
function validate(form: HTMLFormElement): { errors: FormErrors; first?: Field } {
  syncRequiredGroups(form);
  const errors: FormErrors = {};
  let first: Field | undefined;
  for (const el of Array.from(form.elements)) {
    if (!isField(el) || !el.name || el.validity.valid || errors[el.name]) continue;
    errors[el.name] = messageFor(el);
    first ??= el;
  }
  return { errors, first };
}

/**
 * Validation, sending and status for a form that posts to FORM_ENDPOINT.
 *
 * The rules are the fields' own HTML attributes. Without JS the browser
 * checks them and posts the form itself; with JS
 * we turn the browser's bubbles off, show our own messages under each field,
 * and send with fetch.
 */
export function useFormSubmit() {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errors, setErrors] = useState<FormErrors>({});

  // Only once JS is running; the server HTML keeps native validation.
  useEffect(() => {
    if (formRef.current) formRef.current.noValidate = true;
  }, []);

  // The form is replaced by a shorter panel: move the triggers below it.
  useEffect(() => {
    if (status === "sent") ScrollTrigger.refresh();
  }, [status]);

  /** Clear a field's error as soon as it's fixed. */
  const onInput = (event: FormEvent<HTMLFormElement>) => {
    const target = event.target;
    syncRequiredGroups(event.currentTarget);
    // (A required radio group is valid on every radio once one is picked; so is a checkbox group.)
    if (!(target instanceof Element) || !isField(target) || !errors[target.name]) return;
    if (!target.validity.valid) return;
    setErrors((current) => {
      const next = { ...current };
      delete next[target.name];
      return next;
    });
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;

    const { errors: found, first } = validate(form);
    setErrors(found);
    if (first) {
      first.focus();
      return;
    }

    const data = new URLSearchParams();
    for (const [key, value] of new FormData(form)) {
      if (typeof value === "string") data.append(key, value.trim());
    }

    // A bot filled the hidden field: look done, send nothing.
    if (data.get(HONEYPOT_NAME)) {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    data.set("format", "json");
    try {
      // URL-encoded body = a "simple" request: no CORS preflight, which Apps Script
      // can't answer (it matters only when FORM_ENDPOINT is the script itself).
      const res = await fetch(FORM_ENDPOINT, { method: "POST", body: data });
      const json: unknown = await res.json();
      const ok = res.ok && typeof json === "object" && json !== null && "ok" in json && json.ok === true;
      setStatus(ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  /** Props for the <form>. Posts natively too when JS hasn't loaded. */
  const formProps = {
    ref: formRef,
    onSubmit,
    onInput,
    action: FORM_ENDPOINT,
    method: "post",
    "aria-busy": status === "sending" || undefined,
  };

  return { formProps, status, errors };
}
