"use client";

import { useRef } from "react";
import { MILESTONES, STATS } from "@/lib/site";
import { Counter, Eyebrow, Fade, Reveal, Rule, useStage } from "@/components/ui";

export default function Impact() {
  const root = useRef<HTMLElement>(null);
  useStage(
    root,
    { shape: "india", x: 0.47, y: -0.02, scale: 1.62, rotY: -0.22, rotX: -0.06, spin: 0, warm: 0.72, opacity: 1, size: 0.95 },
    { x: 0, y: 0.05, scale: 1.2, opacity: 0.32 },
  );

  return (
    <section id="impact" ref={root} className="relative py-[16vh]">
      <div className="wrap">
        <div className="max-w-[62rem] lg:w-[56%]">
          <Eyebrow n="02" className="mb-8 text-mute">Impact, so far</Eyebrow>
          <Reveal as="h2" className="display t-h2">
            A movement the size of <span className="serif text-signal">a country.</span>
          </Reveal>
          <Reveal as="p" className="t-lead mt-8 max-w-xl text-bone/75" delay={0.1}>
            From Tier-1 B-schools to small-town colleges, the same thing keeps happening: someone who was afraid to raise a hand ends up holding the mic.
          </Reveal>

          <div className="mt-14">
            {STATS.map((s) => (
              <div key={s.label} className="group">
                <Rule />
                <div className="grid grid-cols-12 items-baseline gap-4 py-5 transition-[padding] duration-700 ease-[var(--ease-out-expo)] group-hover:pl-3">
                  <div className="display col-span-12 text-[clamp(3.4rem,7.5vw,7.4rem)] sm:col-span-6">
                    <Counter to={s.value} suffix={s.suffix} />
                  </div>
                  <div className="col-span-12 sm:col-span-6">
                    <p className="display-soft t-h4">{s.label}</p>
                    <p className="label mt-1.5 text-mute">{s.note}</p>
                  </div>
                </div>
              </div>
            ))}
            <Rule />
          </div>
        </div>

        <Fade as="ul" stagger={0.1} className="mt-[12vh] grid gap-4 md:grid-cols-3">
          {MILESTONES.map((m) => (
            <li key={m.title} className="group relative overflow-hidden rounded-[1.75rem] border border-line bg-ink/60 p-7 backdrop-blur-md transition-colors duration-500 hover:border-signal/60">
              <div className="flex items-center justify-between">
                <span className="label text-mute">{m.tag}</span>
                <span className="display text-3xl text-signal">{m.figure}</span>
              </div>
              <h3 className="display-soft t-h4 mt-14 max-w-[18ch]">{m.title}</h3>
              <p className="t-body mt-3 text-bone/65">{m.body}</p>
              <span className="pointer-events-none absolute -bottom-24 -right-24 h-56 w-56 rounded-full bg-signal/0 blur-3xl transition-colors duration-700 group-hover:bg-signal/25" />
            </li>
          ))}
        </Fade>
      </div>
    </section>
  );
}
