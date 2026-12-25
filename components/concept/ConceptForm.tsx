"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { FormError, FormGroup as Group, FormSent, Honeypot } from "@/components/form/FormParts";
import { HandleCheck, tidyHandleInput } from "@/components/form/handle";
import { useFormSubmit } from "@/components/form/useFormSubmit";
import { CHOICE_OTHER, Choices, Input, Textarea } from "@/components/Input";
import { Reveal } from "@/components/motion";
import { OfferField, OfferNoted } from "@/components/offer/OfferField";
import { freeConcept, handleErrors, niches, priceRanges } from "@/content/site";
import { HANDLE_INPUT_MAX, INSTAGRAM_PATTERN, PHONE_PATTERN, cleanHandle, isHandle } from "@/lib/forms";
import { ConceptPreview } from "./ConceptPreview";

const nicheOptions = [
  ...niches.map((niche) => ({ value: niche, label: niche })),
  // Opens the `other` field for their own words.
  { value: CHOICE_OTHER, label: "Something else" },
];
const priceOptions = priceRanges.map((range) => ({ value: range, label: range }));

function readHandle(form: HTMLFormElement): string {
  return cleanHandle(String(new FormData(form).get("instagram") ?? "").trim());
}

/**
 * The free concept request: three groups of fields, with the concept video
 * (captioned with their handle) beside them on large screens and below the
 * button on phones.
 */
export function ConceptForm() {
  const { formProps, status, errors } = useFormSubmit();
  const [handle, setHandle] = useState("");

  // From the home page's handle box (/concept?instagram=…): fill the handle
  // in. From the /pricing quote (/concept?quote=…): the quote, written out,
  // into "Anything else we should know?", so it isn't lost. Read here, not
  // with useSearchParams, which would need a Suspense boundary in the static
  // export.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // As if typed: the form's onInput updates the handle check and caption.
    const fill = (field: HTMLInputElement | HTMLTextAreaElement | null, value: string) => {
      if (!field?.form || field.value) return;
      field.value = value;
      field.dispatchEvent(new Event("input", { bubbles: true }));
    };
    const handle = cleanHandle(params.get("instagram") ?? "");
    if (isHandle(handle)) fill(document.querySelector<HTMLInputElement>('form input[name="instagram"]'), handle);
    const quote = params.get("quote")?.trim();
    if (quote) {
      const message = document.querySelector<HTMLTextAreaElement>('form textarea[name="message"]');
      fill(message, quote.slice(0, message?.maxLength && message.maxLength > 0 ? message.maxLength : undefined));
    }
  }, []);

  if (status === "sent") {
    return (
      <FormSent title="Thanks. We’ve got your details.">
        <p>
          We’ll look at your brand and reply on WhatsApp. If it’s a good fit, we’ll design your
          concept homepage, free.
        </p>
        <OfferNoted className="mt-4" />
      </FormSent>
    );
  }

  const onInput = (event: FormEvent<HTMLFormElement>) => {
    // Drops a typed "@", takes the handle out of a pasted link, and checks Instagram's rules.
    const target = event.target;
    if (target instanceof HTMLInputElement && target.name === "instagram") tidyHandleInput(target);
    formProps.onInput(event);
    setHandle(readHandle(event.currentTarget));
  };

  return (
    <form
      {...formProps}
      onInput={onInput}
      className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-x-20"
    >
      <input type="hidden" name="form" value="concept" />
      <Honeypot />
      <OfferField />

      <div className="flex flex-col gap-12 lg:col-start-1">
        <Reveal>
          <p className="max-w-xl text-lg text-ink/75">{freeConcept.whoFor}</p>
        </Reveal>

        <Group step={1} title="Your brand">
          <div className="grid gap-6 md:grid-cols-2">
            <Input
              label="Your name"
              name="name"
              autoComplete="name"
              maxLength={100}
              required
              missing="Please tell us your name."
              error={errors.name}
            />
            <Input
              label="Brand name"
              name="brand"
              autoComplete="organization"
              maxLength={100}
              required
              missing="Please tell us your brand’s name."
              error={errors.brand}
            />
            <Input
              label="Instagram handle"
              name="instagram"
              prefix="@"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={HANDLE_INPUT_MAX}
              pattern={INSTAGRAM_PATTERN}
              required
              missing="Please add your brand’s Instagram handle."
              invalid={handleErrors.chars}
              error={errors.instagram}
              after={<HandleCheck handle={handle} className="pt-1" />}
            />
            <Input
              label="Current website"
              name="site"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={200}
              hint="If you have one."
              error={errors.site}
            />
          </div>
        </Group>

        <Group step={2} title="Your products">
          <Choices
            legend="What do you sell?"
            name="niche"
            options={nicheOptions}
            required
            missing="Please pick what you sell."
            error={errors.niche}
            // Opens for "Something else", in CSS, so it works without JS too.
            other={
              <Input
                label="Tell us what you sell"
                name="nicheOther"
                optional={false}
                maxLength={100}
                error={errors.nicheOther}
              />
            }
          />
          <Choices
            legend="Typical product price"
            name="priceRange"
            options={priceOptions}
            required
            missing="Please pick a price range."
            error={errors.priceRange}
          />
        </Group>

        <Group step={3} title="How to reach you">
          <div className="grid gap-6 md:grid-cols-2">
            <Input
              label="WhatsApp number"
              name="whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              pattern={PHONE_PATTERN}
              required
              missing="Please add your WhatsApp number."
              invalid="Enter 10 to 15 digits, including the country code if you use one."
              error={errors.whatsapp}
            />
            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={200}
              invalid="Please check your email address."
              error={errors.email}
            />
          </div>
          <Textarea
            label="Anything else we should know?"
            name="message"
            maxLength={2000}
            error={errors.message}
          />
        </Group>

        <Reveal className="flex flex-col items-start gap-4">
          {status === "error" && <FormError />}
          <p className="max-w-xl text-ink/75">{freeConcept.noObligation}</p>
          <Button type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Request my free concept"}
          </Button>
        </Reveal>
      </div>

      {/* Drives the panel's scroll-in on wide screens (the panel itself is sticky). */}
      <div data-immerse-track className="lg:col-start-2 lg:row-start-1">
        <div className="lg:sticky lg:top-0">
          <ConceptPreview handle={handle} />
        </div>
      </div>
    </form>
  );
}
