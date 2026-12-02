"use client";

import { useRef } from "react";
import { IMMERSION } from "@/lib/site";
import { Btn, Eyebrow, Fade, Reveal, Rule, useStageOff } from "@/components/ui";
import Estimator from "@/components/sections/Estimator";

export default function Colleges() {
  const root = useRef<HTMLElement>(null);
  useStageOff(root);
  return (
    <section id="colleges" ref={root} className="sheet -mt-[var(--sheet-r)] bg-paper pb-[14vh] pt-[calc(14vh+var(--sheet-r))]" style={{ background: "var(--color-paper)" }}>
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Eyebrow n="07" className="mb-8 opacity-70">For colleges · University Immersion Program</Eyebrow>
            <Reveal as="h2" className="display t-h2">
              Where theory meets a <span className="serif text-signal">live market.</span>
            </Reveal>
            <Reveal as="p" className="t-lead mt-8 max-w-lg text-ink/70" delay={0.1}>
              A customisable 2–7 day programme in New Delhi for your cohort. Students get a seed amount and a real market to multiply it in, then ten strategic mind games, expert workshops and a grand finale.
            </Reveal>

            <div className="mt-12">
              {IMMERSION.cycle.map((c) => (
                <div key={c.n}>
                  <Rule />
                  <div className="grid grid-cols-12 gap-4 py-4">
                    <span className="label col-span-2 pt-1 opacity-50">{c.n}</span>
                    <p className="display-soft col-span-10 text-xl sm:col-span-4">{c.title}</p>
                    <p className="t-body col-span-10 col-start-3 text-ink/65 sm:col-span-6 sm:col-start-auto">{c.body}</p>
                  </div>
                </div>
              ))}
              <Rule />
            </div>

            <Fade className="mt-10 flex flex-wrap gap-2.5" delay={0.1}>
              <Btn href="/immersion" variant="ink">Explore the immersion</Btn>
              <Btn href="/immersion#games" variant="ghost">See the mind games</Btn>
            </Fade>
          </div>

          <Fade className="lg:col-span-6 lg:pl-6" delay={0.15}>
            <Estimator compact />
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {IMMERSION.facts.map((f) => (
                <li key={f.k} className="rounded-2xl p-4 shadow-[inset_0_0_0_1px_rgba(8,8,10,0.12)]">
                  <p className="label opacity-50">{f.k}</p>
                  <p className="display-soft mt-2 text-lg leading-tight">{f.v}</p>
                </li>
              ))}
            </ul>
          </Fade>
        </div>
      </div>
    </section>
  );
}
