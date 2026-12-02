"use client";

import { useRef, useState } from "react";
import clsx from "clsx";
import { gsap } from "@/lib/app";
import { LADDER } from "@/lib/site";
import { Mark } from "@/components/core/Logo";
import { Eyebrow, Fade, Reveal, useStageOff } from "@/components/ui";

const METAL: Record<string, string> = {
  bronze: "conic-gradient(from 210deg, #f3c39a, #8a4b22, #eab083, #6d3a18, #d99766, #f3c39a)",
  silver: "conic-gradient(from 210deg, #ffffff, #8b8f96, #ececee, #6f7379, #d5d7da, #ffffff)",
  gold: "conic-gradient(from 210deg, #fff0b8, #b8860b, #ffdc73, #8a6508, #f2c84b, #fff0b8)",
};

export function Medal({ metal, tier, earned, current, size = "h-20 w-20" }: { metal: string; tier: string; earned: boolean; current: boolean; size?: string }) {
  return (
    <div
      className={clsx("relative rounded-full transition-[filter,opacity,transform] duration-700 ease-[var(--ease-out-expo)]", size, earned ? "opacity-100" : "opacity-45 grayscale brightness-[0.55]", current && "scale-110")}
      style={{ background: METAL[metal], boxShadow: earned ? "0 18px 40px -14px rgba(8,8,10,0.55), inset 0 2px 3px rgba(255,255,255,0.7), inset 0 -3px 6px rgba(0,0,0,0.35)" : "inset 0 0 0 1px rgba(8,8,10,0.2)" }}
    >
      <div className="absolute inset-[9%] rounded-full" style={{ background: METAL[metal], transform: "rotate(140deg)", boxShadow: "inset 0 2px 6px rgba(0,0,0,0.4), inset 0 -1px 2px rgba(255,255,255,0.6)" }} />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-ink/80">
        <Mark className="h-[38%] w-[38%]" />
        <span className="label -mt-0.5 text-[0.56rem] font-semibold">{tier}</span>
      </div>
      {current && <span className="absolute -inset-2 animate-ping rounded-full border border-signal/60" />}
    </div>
  );
}

/**
 * The streak ladder, playable. A loss pauses the streak — it never drops a rank.
 */
export default function Ladder({ eyebrow = "06" }: { eyebrow?: string }) {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState(0);
  const [streak, setStreak] = useState(0);
  const [log, setLog] = useState<{ t: string; kind: "win" | "loss" | "info" }[]>([
    { t: "Welcome to the ladder. Win a round to earn Bronze II.", kind: "info" },
  ]);
  useStageOff(root);

  const push = (t: string, kind: "win" | "loss" | "info") => setLog((l) => [{ t, kind }, ...l].slice(0, 5));

  const win = () => {
    if (level >= LADDER.length - 1) {
      push("Gold I is the summit. You're a legend here. Keep defending it.", "info");
      return;
    }
    const next = level + 1;
    setLevel(next);
    setStreak((s) => s + 1);
    push(`Win. Certificate unlocked: ${LADDER[next].name}. Verification ID issued.`, "win");
    const el = rail.current?.querySelector(`[data-rung="${next}"]`);
    if (el) gsap.fromTo(el, { scale: 0.6, rotate: -25 }, { scale: 1, rotate: 0, duration: 1.1, ease: "elastic.out(1, 0.5)" });
  };
  const lose = () => {
    setStreak(0);
    push(level === 0 ? "A loss. Nothing to lose yet, so go again." : `A loss. Streak paused, rank kept: you stay ${LADDER[level].name}.`, "loss");
    if (rail.current) gsap.fromTo(rail.current, { x: -8 }, { x: 0, duration: 0.6, ease: "elastic.out(1, 0.3)" });
  };
  const reset = () => {
    setLevel(0);
    setStreak(0);
    setLog([{ t: "Fresh start. Win a round to earn Bronze II.", kind: "info" }]);
  };

  return (
    <section id="streak" ref={root} className="sheet py-[14vh]">
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow n={eyebrow} className="mb-8 opacity-70">The streak ladder</Eyebrow>
            <Reveal as="h2" className="display t-h2">
              Lose a round. <span className="serif text-signal">Keep</span> your rank.
            </Reveal>
            <Reveal as="p" className="t-lead mt-8 max-w-md text-ink/70" delay={0.1}>
              Six rungs from Bronze to Gold. Every win earns a certificate with a verification ID for your résumé and LinkedIn. A loss pauses your streak. It never resets your level.
            </Reveal>
            <Fade as="ul" stagger={0.08} className="mt-10 space-y-3" delay={0.15}>
              {[
                ["Pauses on loss", "Your level is saved the moment you earn it."],
                ["Resume anytime", "Your next win picks up exactly where you paused."],
                ["Verifiable", "Each certificate carries a secure database ID."],
              ].map(([a, b]) => (
                <li key={a} className="flex items-baseline gap-4 border-t border-line-ink pt-3">
                  <span className="label w-32 shrink-0">{a}</span>
                  <span className="t-body text-ink/70">{b}</span>
                </li>
              ))}
            </Fade>
          </div>

          <Fade className="lg:col-span-7" delay={0.1}>
            <div className="rounded-[2rem] bg-ink p-6 text-bone sm:p-9">
              <div className="flex items-center justify-between">
                <span className="label text-mute">Streak simulator</span>
                <span className="label">
                  Level <span className="text-signal">{LADDER[level].name}</span> · Streak {streak}
                </span>
              </div>

              <div ref={rail} className="relative mt-10">
                <div className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-line" />
                <div
                  className="absolute left-0 top-1/2 h-px -translate-y-1/2 bg-signal transition-[width] duration-1000 ease-[var(--ease-out-expo)]"
                  style={{ width: `${(Math.max(0, level - 1) / 5) * 100}%` }}
                />
                <div className="relative flex items-center justify-between">
                  {LADDER.slice(1).map((r, idx) => {
                    const n = idx + 1;
                    return (
                      <div key={r.id} data-rung={n} className="flex flex-col items-center">
                        <Medal metal={r.metal} tier={r.name.split(" ")[1]} earned={level >= n} current={level === n} size="h-11 w-11 sm:h-16 sm:w-16 lg:h-20 lg:w-20" />
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 flex justify-between">
                  {LADDER.slice(1).map((r) => (
                    <span key={r.id} className="label w-11 text-center text-[0.55rem] text-mute sm:w-16 sm:text-[0.625rem] lg:w-20">
                      <span className="sm:hidden">{r.name[0]} {r.name.split(" ")[1]}</span>
                      <span className="hidden sm:inline">{r.name}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-10 flex flex-wrap gap-2.5">
                <button type="button" onClick={win} className="btn btn-signal" data-cursor="Win">Win a round</button>
                <button type="button" onClick={lose} className="btn btn-ghost">Lose a round</button>
                <button type="button" onClick={reset} className="label ulink ml-auto self-center text-mute">Reset</button>
              </div>

              <ul className="mt-8 space-y-2 border-t border-line pt-5" aria-live="polite">
                {log.map((l, i) => (
                  <li key={l.t + i} className={clsx("t-body flex gap-3 transition-opacity", i === 0 ? "opacity-100" : "opacity-40")}>
                    <span className={clsx("mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full", l.kind === "win" ? "bg-signal" : l.kind === "loss" ? "bg-violet" : "bg-mute")} />
                    {l.t}
                  </li>
                ))}
              </ul>
            </div>
          </Fade>
        </div>
      </div>
    </section>
  );
}
