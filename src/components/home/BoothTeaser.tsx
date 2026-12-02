"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { burst } from "@/lib/stage";
import { TOPICS } from "@/lib/site";
import { Btn, Eyebrow, Fade, Reveal, useStage } from "@/components/ui";
import { MicToggle } from "./Hero";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ?!/—";

/** Decode-style text swap. */
export function useScramble(initial: string) {
  const ref = useRef<HTMLElement | null>(null);
  const raf = useRef(0);
  const set = useCallback((next: string) => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const dur = 650;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const shown = Math.floor(next.length * t);
      let out = next.slice(0, shown);
      for (let i = shown; i < next.length; i++) out += next[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = out;
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return { ref, set, initial };
}

export default function BoothTeaser() {
  const root = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const { ref, set } = useScramble(TOPICS[0]);

  useStage(
    root,
    { shape: "mic", x: 0.5, y: 0, scale: 1.75, rotZ: -0.32, rotX: 0.1, spin: 0.22, warm: 0.86, opacity: 1, size: 1 },
    { x: 0.3, y: 0.28, scale: 1.1, opacity: 0.4 },
  );

  const shuffle = () => {
    let next = i;
    while (next === i) next = (Math.random() * TOPICS.length) | 0;
    setI(next);
    set(TOPICS[next]);
    burst(0.4);
  };

  return (
    <section id="booth" ref={root} className="relative py-[18vh]">
      <div className="wrap">
        <div className="lg:w-[58%]">
          <Eyebrow n="05" className="mb-8 text-mute">The Speaker Booth</Eyebrow>
          <Reveal as="h2" className="display t-h2">
            30 seconds. One topic. <span className="serif text-signal">No script.</span>
          </Reveal>
          <Reveal as="p" className="t-lead mt-8 max-w-lg text-bone/75" delay={0.1}>
            The fastest way to stop fearing the mic is to pick one up. Get a surprise topic, speak for half a minute, and see your pace, filler words and fluency score.
          </Reveal>

          <Fade className="mt-12 max-w-2xl rounded-[1.75rem] border border-line bg-ink/60 p-7 backdrop-blur-md" delay={0.15}>
            <div className="flex items-center justify-between">
              <span className="label text-mute">Your impromptu topic</span>
              <span className="label tabular-nums text-signal">00:30</span>
            </div>
            <p className="display-soft mt-6 min-h-[3.2em] text-[clamp(1.5rem,2.6vw,2.4rem)] leading-[1.08]">
              <span ref={ref as React.RefObject<HTMLSpanElement>}>{TOPICS[0]}</span>
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-2.5 border-t border-line pt-6">
              <Btn href="/booth" variant="signal" cursor="Go">Start the challenge</Btn>
              <Btn onClick={shuffle} variant="ghost">Shuffle topic</Btn>
            </div>
          </Fade>

          <Fade className="mt-8" delay={0.2}>
            <MicToggle labelOff="Make the microphone listen" />
          </Fade>
        </div>
      </div>
    </section>
  );
}
