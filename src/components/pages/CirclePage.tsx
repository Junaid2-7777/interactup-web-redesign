"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { app, gsap } from "@/lib/app";
import { burst, setStage } from "@/lib/stage";
import { ensureVoiceTicker } from "@/lib/voice";
import { LINKS, matchPrograms, PROGRAMS, QUIZ } from "@/lib/site";
import { Btn, Eyebrow, useStage } from "@/components/ui";
import { ProgramCard } from "@/components/home/Programs";

const STAGE = { shape: "bubbles" as const, x: 0.5, y: 0, scale: 1.4, spin: 0.14, opacity: 0.9 };

export default function CirclePage() {
  const root = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const done = step >= QUIZ.length;
  const matches = done ? matchPrograms(answers).map((s) => PROGRAMS.find((p) => p.slug === s)!) : [];

  useStage(root, { ...STAGE, warm: 0.25 }, { x: 0.2, y: 0.34, scale: 0.85, opacity: 0.3 });

  useEffect(() => {
    ensureVoiceTicker();
  }, []);

  // each answer warms the sculpture; the result resolves it
  useEffect(() => {
    if (step === 0) return;
    const mobile = window.innerWidth < 820;
    setStage({
      ...STAGE,
      ...(mobile ? { x: 0.2, y: 0.34, scale: 0.85, opacity: 0.3 } : {}),
      warm: 0.25 + step * 0.25,
      shape: done ? "orb" : "bubbles",
      ...(done && !mobile ? { x: 0.62, scale: 0.95 } : {}),
    });
    const el = body.current;
    if (el && !app.reduced) {
      gsap.fromTo(el.querySelectorAll("[data-q]"), { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.9, ease: "expo", stagger: 0.06 });
    }
  }, [step, done]);

  const pick = (id: string) => {
    burst(0.6);
    setAnswers((a) => [...a.slice(0, step), id]);
    setStep((s) => s + 1);
  };
  const restart = () => {
    setAnswers([]);
    setStep(0);
    burst(0.8);
    setStage({ ...STAGE, warm: 0.25, ...(window.innerWidth < 820 ? { x: 0.2, y: 0.34, scale: 0.85, opacity: 0.3 } : {}) });
  };

  return (
    <section ref={root} className="relative flex min-h-[100svh] flex-col justify-center pb-16 pt-[calc(var(--nav-h)+2rem)]">
      <div className="wrap">
        <div className="mb-10 flex items-center gap-5">
          <Eyebrow className="text-mute">Find your circle</Eyebrow>
          <div className="flex flex-1 items-center gap-1.5 sm:max-w-xs" aria-hidden>
            {QUIZ.map((_, i) => (
              <span key={i} className="h-px flex-1 bg-line">
                <span className={clsx("block h-px origin-left bg-signal transition-transform duration-700 ease-[var(--ease-out-expo)]", i < step ? "scale-x-100" : "scale-x-0")} />
              </span>
            ))}
          </div>
          <span className="label tabular-nums text-mute">{Math.min(step + 1, QUIZ.length)} / {QUIZ.length}</span>
        </div>

        <div ref={body}>
          {!done ? (
            <div key={step} className="lg:w-[62%]">
              <h1 data-q className="display t-h1 max-w-[13ch]">{QUIZ[step].q}</h1>
              <ul className="mt-10 border-t border-line" role="radiogroup" aria-label={QUIZ[step].q}>
                {QUIZ[step].options.map((o, i) => (
                  <li key={o.id} data-q className="border-b border-line">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={answers[step] === o.id}
                      onClick={() => pick(o.id)}
                      className="group flex w-full items-center justify-between gap-6 py-[clamp(0.9rem,2.2vh,1.4rem)] text-left transition-[padding] duration-700 ease-[var(--ease-out-expo)] hover:pl-4"
                      data-cursor="Pick"
                    >
                      <span className="flex items-baseline gap-5">
                        <span className="label text-mute">{String.fromCharCode(65 + i)}</span>
                        <span className="display-soft text-[clamp(1.4rem,2.8vw,2.6rem)] leading-[1.05] transition-colors duration-500 group-hover:text-signal">{o.label}</span>
                      </span>
                      <span className="h-3 w-3 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.4)] transition-all duration-500 group-hover:scale-150 group-hover:bg-signal group-hover:shadow-none" />
                    </button>
                  </li>
                ))}
              </ul>
              {step > 0 && (
                <button type="button" onClick={() => setStep((s) => s - 1)} className="label ulink mt-8 text-mute">← Back</button>
              )}
            </div>
          ) : (
            <div key="result">
              <h1 data-q className="display t-h1 max-w-[14ch]">
                Your circle is <span className="serif text-signal">waiting.</span>
              </h1>
              <p data-q className="t-lead mt-6 max-w-lg text-bone/80">
                Based on your answers, start with these three. The first is your best match.
              </p>
              <div className="mt-10 grid gap-3 md:grid-cols-3 lg:w-[78%]">
                {matches.map((p, i) => (
                  <div key={p.slug} data-q>
                    <ProgramCard p={p} index={i} className="h-[24rem] w-full" />
                  </div>
                ))}
              </div>
              <div data-q className="mt-8 flex flex-wrap items-center gap-2.5">
                <Btn href={LINKS.whatsappCommunity} variant="signal">Join the community first</Btn>
                <Btn href="/programs" variant="ghost">See all programmes</Btn>
                <button type="button" onClick={restart} className="label ulink ml-2 text-mute">Start over ↻</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
