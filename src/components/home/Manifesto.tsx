"use client";

import { useEffect, useRef } from "react";
import { app, gsap, registerGsap, SplitText } from "@/lib/app";
import { PROGRAMS, TRACKS } from "@/lib/site";
import { Arrow, Eyebrow, Fade, Rule, TLink, useStage } from "@/components/ui";

export default function Manifesto() {
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);

  useStage(
    root,
    { shape: "wave", x: 0, y: -0.42, scale: 1.05, rotX: 0.42, spin: 0, warm: 0.18, opacity: 0.85, size: 0.9, pointer: 0.7 },
    { y: -0.5, scale: 0.8, opacity: 0.6 },
  );

  useEffect(() => {
    registerGsap();
    const el = text.current;
    if (!el || app.reduced) return;
    const ctx = gsap.context(() => {
      SplitText.create(el, {
        type: "words",
        autoSplit: true,
        onSplit(self) {
          return gsap.fromTo(
            self.words,
            { opacity: 0.13 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.5,
              scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 48%", scrub: 0.6 },
            },
          );
        },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="manifesto" ref={root} className="relative pb-[18vh] pt-[22vh]">
      <div className="wrap">
        <Eyebrow n="01" className="mb-10 text-mute">Why we exist</Eyebrow>
        <p ref={text} className="display-soft max-w-[22ch] text-[clamp(2.1rem,6.1vw,6.6rem)] leading-[1.02]">
          Nobody is born with a voice. You <span className="serif text-signal">practise</span> one, in rooms where it&apos;s safe to shake. We build those rooms: on campuses, in cities and on national stages.
        </p>

        <div className="mt-[14vh]">
          <div className="mb-6 flex items-end justify-between gap-6">
            <Eyebrow className="text-mute">Four tracks · {PROGRAMS.length} programmes</Eyebrow>
            <TLink href="/programs" className="label ulink hidden sm:inline-block">All programmes</TLink>
          </div>
          <Rule />
          <Fade as="ul" stagger={0.08} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {TRACKS.map((t, i) => {
              const items = PROGRAMS.filter((p) => p.track === t.id);
              return (
                <li key={t.id} className="group relative border-b border-line lg:border-b-0 lg:border-r lg:last:border-r-0">
                  <TLink href={`/programs#${t.id.toLowerCase()}`} className="block h-full px-0 py-8 transition-colors duration-500 hover:bg-white/[0.04] sm:px-6 lg:min-h-[21rem] lg:py-9" data-cursor="Explore">
                    <div className="flex items-start justify-between">
                      <span className="label text-mute">0{i + 1}</span>
                      <Arrow className="text-mute transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-signal" />
                    </div>
                    <h3 className="display t-h2 mt-10 transition-[font-stretch,color] duration-700 ease-[var(--ease-out-expo)] group-hover:text-signal group-hover:[font-stretch:100%]">
                      {t.id}
                    </h3>
                    <p className="t-body mt-3 text-bone/70">{t.line}</p>
                    <ul className="mt-6 space-y-1.5">
                      {items.slice(0, 4).map((p) => (
                        <li key={p.slug} className="label text-mute transition-colors duration-500 group-hover:text-bone/80">{p.name}</li>
                      ))}
                    </ul>
                  </TLink>
                </li>
              );
            })}
          </Fade>
          <Rule />
        </div>
      </div>
    </section>
  );
}
