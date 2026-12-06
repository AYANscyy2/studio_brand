import { Hero } from "@/components/landing/Hero";
import { Craft } from "@/components/landing/Craft";
import { Capabilities } from "@/components/landing/Capabilities";
import { Works } from "@/components/landing/Works";
import { Contact } from "@/components/landing/Contact";
import { Marquee } from "@/components/motion";
import { Pricing } from "@/components/landing/Pricing";
import { Process } from "@/components/landing/Process";
import { Faq } from "@/components/landing/Faq";

export default function Home() {
  return (
    <div className="flex flex-col bg-ivory">
      <Hero />
      <Marquee 
        items={["STRATEGY", "DESIGN", "ENGINEERING", "SCALE", "INNOVATION"]} 
        direction="left" 
        speed={1} 
      />
      <div id="about">
        <Craft />
      </div>
      <div id="services">
        <Capabilities />
      </div>
      <Marquee 
        items={["NEXT.JS", "REACT", "GSAP", "TAILWIND CSS", "NODE.JS", "POSTGRESQL", "FRAMER MOTION"]} 
        direction="right" 
        speed={0.8}
        className="border-y-0 py-10"
      />
      <div id="work">
        <Works />
      </div>
      <div id="process">
        <Process />
      </div>
      <div id="pricing">
        <Pricing />
      </div>
      <div id="faq">
        <Faq />
      </div>
      <div id="contact">
        <Contact />
      </div>
    </div>
  );
}

