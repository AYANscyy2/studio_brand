"use client";

import { Button } from "@/components/Button";
import { FormError, FormSent, Honeypot } from "@/components/form/FormParts";
import { useFormSubmit } from "@/components/form/useFormSubmit";
import { Input, Textarea } from "@/components/Input";
import { Reveal } from "@/components/motion";
import { OfferCodeField } from "@/components/offer/OfferCodeField";
import { REPLY_PATTERN } from "@/lib/forms";

/** Short message form on /contact. Posts to the same Apps Script as /concept. */
export function ContactForm() {
  const { formProps, status, errors } = useFormSubmit();

  if (status === "sent") {
    return (
      <FormSent title="Thanks. Your message is on its way.">
        <p>We’ll reply by WhatsApp or email, whichever you gave us.</p>
      </FormSent>
    );
  }

  return (
    <form {...formProps} className="flex max-w-2xl flex-col gap-6">
      <input type="hidden" name="form" value="contact" />
      <Honeypot />
      <OfferCodeField />

      <Reveal className="grid gap-6 md:grid-cols-2">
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
          label="Email or WhatsApp number"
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
      </Reveal>
      <Reveal>
        <Textarea
          label="Message"
          name="message"
          maxLength={2000}
          required
          missing="Please write a short message."
          error={errors.message}
        />
      </Reveal>

      <Reveal className="mt-2 flex flex-col items-start gap-6">
        {status === "error" && <FormError />}
        <Button type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message"}
        </Button>
      </Reveal>
    </form>
  );
}
