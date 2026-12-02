"use client";

import { useEffect, useRef, useState } from "react";
import { app, gsap, reveal } from "@/lib/app";
import { stageLive } from "@/lib/stage";

const WORDS = ["Speak", "Lead", "Build", "Belong"];

/**
 * First-load curtain. Progress is real: it waits on fonts and the first
 * WebGL frame, then eases the counter home and lifts.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const state = { v: 0 };
    let target = 12;
    let done = false;
    let wi = 0;
    const started = performance.now();
    let lastTick = started;

    const fonts = document.fonts?.ready ?? Promise.resolve();
    fonts.then(() => (target = Math.max(target, 55)));

    const wordTimer = window.setInterval(() => {
      wi = (wi + 1) % WORDS.length;
      if (!word.current) return;
      gsap.fromTo(word.current, { yPercent: 0 }, {
        yPercent: -110,
        duration: 0.28,
        ease: "quart",
        onComplete: () => {
          if (!word.current) return;
          word.current.textContent = WORDS[wi];
          gsap.fromTo(word.current, { yPercent: 110 }, { yPercent: 0, duration: 0.45, ease: "expo" });
        },
      });
    }, 950);

    const finish = () => {
      if (done) return;
      done = true;
      window.clearInterval(wordTimer);
      const tl = gsap.timeline({
        onComplete: () => setGone(true),
      });
      tl.to(el.querySelectorAll("[data-out]"), { yPercent: -120, duration: 0.7, ease: "quart", stagger: 0.04 })
        .call(() => {
          app.lenis?.start();
          reveal();
        }, [], 0.35)
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: app.reduced ? 0.01 : 1.05, ease: "quart" }, 0.35);
    };

    const tick = () => {
      const elapsed = performance.now() - started;
      if (stageLive.ready) target = 100;
      else if (elapsed > 6500) target = 100; // never trap a visitor behind a slow GPU
      else target = Math.max(target, Math.min(88, 12 + elapsed / 45));
      const now = performance.now();
      const dt = Math.min((now - lastTick) / 1000, 1);
      lastTick = now;
      state.v += (target - state.v) * (1 - Math.exp(-dt * 4.6)); // frame-rate independent
      if (target === 100 && state.v > 99.4) state.v = 100;
      const v = Math.round(state.v);
      if (num.current) num.current.textContent = String(v).padStart(3, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${state.v / 100})`;
      if (state.v >= 100 && elapsed > 1500) finish();
    };
    gsap.ticker.add(tick);
    gsap.from(el.querySelectorAll("[data-in]"), { yPercent: 110, duration: 1, ease: "expo", stagger: 0.06, delay: 0.1 });

    return () => {
      gsap.ticker.remove(tick);
      window.clearInterval(wordTimer);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-ink text-bone"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      role="status"
      aria-label="Loading InteractUp"
    >
      <div className="wrap flex items-start justify-between pt-6">
        <div className="overflow-hidden">
          <span data-in data-out className="label block">InteractUp · Est. India</span>
        </div>
        <div className="overflow-hidden">
          <span data-in data-out className="label block text-mute">A national youth NGO</span>
        </div>
      </div>

      <div className="wrap">
        <div className="flex items-baseline gap-[0.25em] display t-h2">
          <div className="overflow-hidden pb-[0.08em] pt-[0.1em]">
            <span data-in data-out className="block text-mute-2">Learn to</span>
          </div>
          <div className="overflow-hidden pb-[0.08em] pt-[0.1em]">
            <span data-out className="block">
              <span ref={word} className="block text-signal">Speak</span>
            </span>
          </div>
        </div>
      </div>

      <div className="wrap pb-6">
        <div className="flex items-end justify-between">
          <div className="overflow-hidden">
            <span data-in data-out className="label block text-mute">Tuning the room</span>
          </div>
          <div className="overflow-hidden">
            <span ref={num} data-in data-out className="display block text-[clamp(4rem,14vw,12rem)] tabular-nums leading-[0.95]">
              000
            </span>
          </div>
        </div>
        <div className="mt-4 h-px w-full bg-line">
          <div ref={bar} className="h-px w-full origin-left bg-signal" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>
    </div>
  );
}
