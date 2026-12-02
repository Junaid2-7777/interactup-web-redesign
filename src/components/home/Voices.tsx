"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { app, gsap, SplitText } from "@/lib/app";
import { VOICES } from "@/lib/site";
import { Eyebrow, Fade, useStageOff } from "@/components/ui";

export default function Voices() {
  const root = useRef<HTMLElement>(null);
  const quote = useRef<HTMLQuoteElement>(null);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useStageOff(root);

  // re-split and animate whenever the quote changes
  useEffect(() => {
    const el = quote.current;
    if (!el || app.reduced) return;
    const ctx = gsap.context(() => {
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, { yPercent: 115, duration: 1.1, ease: "expo", stagger: 0.07 }),
      });
    }, el);
    return () => ctx.revert();
  }, [i]);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % VOICES.length), 6500);
    return () => window.clearInterval(id);
  }, [paused]);

  const v = VOICES[i];
  return (
    <section id="voices" ref={root} className="sheet py-[14vh]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="wrap">
        <Eyebrow n="09" className="mb-10 opacity-70">In their words</Eyebrow>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <span className="serif block text-[clamp(5rem,10vw,10rem)] leading-[0.5] text-signal" aria-hidden>“</span>
            <blockquote key={i} ref={quote} className="display-soft mt-2 min-h-[6.5em] text-[clamp(1.7rem,4vw,4rem)] leading-[1.06] sm:min-h-[5.4em]">
              {v.quote}
            </blockquote>
          </div>
          <Fade className="flex flex-col justify-end gap-2 lg:col-span-3" stagger={0.08}>
            {VOICES.map((x, n) => (
              <button
                key={x.name}
                type="button"
                onClick={() => setI(n)}
                aria-pressed={n === i}
                className={clsx("group relative overflow-hidden rounded-2xl p-4 text-left transition-colors duration-500", n === i ? "bg-ink text-bone" : "shadow-[inset_0_0_0_1px_rgba(8,8,10,0.14)] hover:bg-ink/5")}
              >
                <span className="display-soft block text-xl">{x.name}</span>
                <span className="label mt-1 block opacity-60">{x.role}</span>
                {n === i && !paused && <span key={i} className="absolute bottom-0 left-0 h-0.5 w-full origin-left animate-[fill_6.5s_linear] bg-signal" />}
              </button>
            ))}
          </Fade>
        </div>
      </div>
      <style>{`@keyframes fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>
    </section>
  );
}
