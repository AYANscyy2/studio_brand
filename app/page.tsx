import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Craft } from "@/components/landing/Craft";
import { Capabilities } from "@/components/landing/Capabilities";
import { Works } from "@/components/landing/Works";
import { Contact } from "@/components/landing/Contact";
import { Footer } from "@/components/landing/Footer";

export default function Home() {
  return (
    <div className="flex flex-col bg-black">
      <Navbar />
      <Hero />
      <div id="about">
        <Craft />
      </div>
      <div id="services">
        <Capabilities />
      </div>
      <div id="work">
        <Works />
      </div>
      <div id="contact">
        <Contact />
      </div>
      <Footer />
    </div>
  );
}

