"use client";

import { useRef } from "react";
import { PARTNER_FORMATS } from "@/lib/site";
import { Btn, Eyebrow, Fade, Marquee, Reveal, Rule, useStage } from "@/components/ui";

const FROM = ["Bain & Company", "Paytm", "Volvo India", "Consulting", "Fintech", "Chartered Accountancy", "Startups", "Product & Tech"];

export default function PartnersTeaser() {
  const root = useRef<HTMLElement>(null);
  useStage(
    root,
    { shape: "globe", x: -0.52, y: 0, scale: 1.08, spin: 0.1, rotX: 0.28, warm: 0.38, opacity: 1, size: 0.95 },
    { x: 0, y: 0.1, scale: 0.9, opacity: 0.3 },
  );
  return (
    <section id="partners" ref={root} className="relative py-[18vh]">
      <div className="wrap">
        <div className="lg:ml-auto lg:w-[54%]">
          <Eyebrow n="08" className="mb-8 text-mute">For companies & brands</Eyebrow>
          <Reveal as="h2" className="display t-h2">
            Be in the room where the next leaders <span className="serif text-signal">practise.</span>
          </Reveal>
          <Reveal as="p" className="t-lead mt-8 max-w-lg text-bone/75" delay={0.1}>
            5,000+ ambitious students across 45+ campuses, plus an International Youth Summit every December. Bring a brief, a leader or a cause. We&apos;ll build the format around it.
          </Reveal>

          <div className="mt-12">
            {PARTNER_FORMATS.slice(0, 4).map((f) => (
              <div key={f.n} className="group">
                <Rule />
                <div className="grid grid-cols-12 items-baseline gap-4 py-5 transition-[padding] duration-700 ease-[var(--ease-out-expo)] group-hover:pl-3">
                  <span className="label col-span-2 text-mute sm:col-span-1">{f.n}</span>
                  <p className="display-soft t-h4 col-span-10 transition-colors duration-500 group-hover:text-signal sm:col-span-5">{f.title}</p>
                  <p className="t-body col-span-10 col-start-3 text-bone/65 sm:col-span-6 sm:col-start-auto">{f.body}</p>
                </div>
              </div>
            ))}
            <Rule />
          </div>

          <Fade className="mt-10 flex flex-wrap gap-2.5" delay={0.1}>
            <Btn href="/partners" variant="signal">Partner with us</Btn>
            <Btn href="/partners#enquire" variant="ghost">Send an enquiry</Btn>
          </Fade>
        </div>
      </div>

      <div className="mt-[14vh]">
        <p className="label wrap mb-5 text-mute">Leaders who&apos;ve taken our stage come from</p>
        <Marquee speed={38} className="border-y border-line py-6">
          {FROM.map((f) => (
            <span key={f} className="display flex items-center text-[clamp(2.2rem,5vw,4.6rem)]">
              <span className="px-8">{f}</span>
              <span className="serif text-signal">✳</span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
