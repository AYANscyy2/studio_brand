import type { Metadata } from "next";
import { AfterSending } from "@/components/contact/AfterSending";
import { ContactHero } from "@/components/contact/ContactHero";
import { contact, socials } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: `WhatsApp ${contact.whatsapp.display}, email ${contact.email}, Instagram ${socials.instagram.handle}, or send a message.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <ContactHero />
      <AfterSending />
    </>
  );
}
