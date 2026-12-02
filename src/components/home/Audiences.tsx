"use client";

import { useRef } from "react";
import clsx from "clsx";
import { PERSONAS } from "@/lib/site";
import { useShell } from "@/components/core/Shell";
import { Btn, Eyebrow, Fade, Reveal, useStageOff } from "@/components/ui";

const TONES = ["bg-ink text-bone", "bg-signal text-ink", "bg-violet text-ink", "bg-paper text-ink"];

/**
 * Four audiences, four doors. On desktop the active panel expands; picking one
 * re-tunes the whole site (hero copy, CTAs) for that visitor.
 */
export default function Audiences() {
  const root = useRef<HTMLElement>(null);
  const { persona, setPersona } = useShell();
  useStageOff(root);

  return (
    <section id="for-you" ref={root} className="sheet py-[14vh]">
      <div className="wrap">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <Eyebrow n="03" className="mb-8 opacity-70">Who it&apos;s for</Eyebrow>
            <Reveal as="h2" className="display t-h2">
              One movement. <span className="serif text-signal">Four</span> ways in.
            </Reveal>
          </div>
          <Reveal as="p" className="t-body max-w-sm text-ink/70 md:col-span-4" delay={0.1}>
            Pick the door that fits. The site remembers your choice and points everything at what you came for.
          </Reveal>
        </div>

        <Fade className="mt-14 flex flex-col gap-3 lg:h-[34rem] lg:flex-row">
          {PERSONAS.map((p, i) => {
            const active = persona === p.id;
            return (
              <article
                key={p.id}
                onMouseEnter={() => setPersona(p.id)}
                onFocus={() => setPersona(p.id)}
                onClick={() => setPersona(p.id)}
                className={clsx(
                  "group relative cursor-pointer overflow-hidden rounded-[2rem] p-7 transition-[flex-grow,flex-basis] duration-[900ms] ease-[var(--ease-out-expo)] lg:p-8",
                  TONES[i],
                  i === 3 && "shadow-[inset_0_0_0_1px_rgba(8,8,10,0.14)]",
                  active ? "lg:flex-[3.2_1_0%]" : "lg:flex-[1_1_0%]",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="label opacity-70">0{i + 1}</span>
                  <span className={clsx("label rounded-full px-3 py-1.5 transition-opacity duration-500", active ? "opacity-100" : "opacity-0")} style={{ background: "color-mix(in srgb, currentColor 12%, transparent)" }}>
                    Viewing as
                  </span>
                </div>

                <h3 className={clsx("display mt-10 text-[clamp(2.2rem,3.6vw,3.8rem)] transition-all duration-700", !active && "lg:[writing-mode:vertical-rl] lg:mt-16 lg:rotate-180 lg:text-[2.6rem]")}>
                  {p.short === "Community" ? "Communities" : p.short === "Company" ? "Companies" : p.short + "s"}
                </h3>

                <div className={clsx("grid transition-[grid-template-rows,opacity] duration-[900ms] ease-[var(--ease-out-expo)]", active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                  <div className="overflow-hidden">
                    <div className="lg:w-[34rem] lg:max-w-[46vw]">
                      <p className="display-soft t-h3 mt-8 max-w-[16ch]">{p.headline}</p>
                      <p className="t-body mt-4 max-w-md opacity-75">{p.lead}</p>
                      <ul className="mt-6 grid max-w-md grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                        {p.points.map((pt) => (
                          <li key={pt} className="label flex items-start gap-2 opacity-80">
                            <span className="mt-[0.3em] inline-block h-1 w-1 shrink-0 rounded-full bg-current" />
                            {pt}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-8 flex flex-wrap gap-2.5">
                        <Btn href={p.primary.href} variant={i === 0 ? "signal" : "ink"} magnetic={false}>{p.primary.label}</Btn>
                        <Btn href={p.secondary.href} variant="ghost" magnetic={false}>{p.secondary.label}</Btn>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </Fade>
      </div>
    </section>
  );
}
