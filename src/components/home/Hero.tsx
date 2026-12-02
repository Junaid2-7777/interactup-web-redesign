"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import clsx from "clsx";
import { app, gsap, isTouch, onReveal, registerGsap, scrollTo } from "@/lib/app";
import { burst } from "@/lib/stage";
import { PERSONAS } from "@/lib/site";
import { ensureVoiceTicker, onVoiceChange, startMic, stopMic, voice } from "@/lib/voice";
import { useShell } from "@/components/core/Shell";
import { Btn, useStage } from "@/components/ui";

export function MicToggle({ className, labelOff = "Let it hear you", labelOn = "Listening — say something" }: { className?: string; labelOff?: string; labelOn?: string }) {
  const active = useSyncExternalStore(onVoiceChange, () => voice.active, () => false);
  const [denied, setDenied] = useState(false);
  return (
    <button
      type="button"
      data-cursor={active ? "Stop" : "Speak"}
      aria-pressed={active}
      onClick={async () => {
        if (active) return stopMic();
        const ok = await startMic();
        setDenied(!ok);
        if (ok) burst(0.7);
      }}
      className={clsx("group flex items-center gap-3 text-left", className)}
    >
      <span className={clsx("relative flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-500", active ? "bg-signal text-ink" : "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)] group-hover:bg-white/10")}>
        {active && <span className="absolute inset-0 animate-ping rounded-full bg-signal/40" />}
        <svg viewBox="0 0 20 20" className="relative h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <rect x="7" y="2" width="6" height="10" rx="3" />
          <path d="M4 9.5a6 6 0 0 0 12 0M10 15.5V18" />
        </svg>
      </span>
      <span>
        <span className="label block">{denied ? "Mic blocked — check permissions" : active ? labelOn : labelOff}</span>
        <span className="label block text-mute">{active ? "Audio stays on your device" : "The sculpture reacts to your voice"}</span>
      </span>
    </button>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const { persona, setPersona } = useShell();
  const p = PERSONAS.find((x) => x.id === persona)!;

  useStage(
    root,
    { shape: "orb", x: 0.4, y: 0.06, scale: 1.2, spin: 0.14, warm: 0.42, opacity: 1 },
    { x: 0.18, y: 0.46, scale: 0.7, opacity: 0.75 },
  );

  useEffect(() => {
    registerGsap();
    ensureVoiceTicker();
    const el = root.current!;
    let off = () => {};
    const ctx = gsap.context(() => {
      const chars = el.querySelectorAll("[data-ch]");
      const fades = el.querySelectorAll("[data-in]");
      if (app.reduced) {
        gsap.set([chars, fades], { clearProps: "all" });
        gsap.set(el.querySelectorAll("[data-hide]"), { visibility: "visible" });
        return;
      }
      gsap.set(el.querySelectorAll("[data-hide]"), { visibility: "visible" });
      gsap.set(chars, { yPercent: 118, rotate: 6 });
      gsap.set(fades, { opacity: 0, y: 28 });
      const tl = gsap
        .timeline({ paused: true, delay: 0.15 })
        .to(chars, { yPercent: 0, rotate: 0, duration: 1.5, ease: "expo", stagger: 0.055 })
        .to(fades, { opacity: 1, y: 0, duration: 1.2, ease: "expo", stagger: 0.07 }, 0.55);
      off = onReveal(() => tl.play());

      // leave: headline drifts and thins as the story takes over
      gsap.to(head.current, {
        yPercent: -22,
        opacity: 0.12,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(el.querySelectorAll("[data-out]"), {
        opacity: 0,
        y: -40,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "55% top", scrub: true },
      });
    }, el);
    return () => {
      off();
      ctx.revert();
    };
  }, []);

  // kinetic headline: the grotesque letters widen toward the cursor
  useEffect(() => {
    const h = head.current;
    if (!h || isTouch() || app.reduced) return;
    const letters = Array.from(h.querySelectorAll<HTMLElement>("[data-vf]"));
    const state = letters.map(() => ({ s: 78, w: 700 }));
    const apply = letters.map((l, i) => () => {
      l.style.fontStretch = `${state[i].s.toFixed(1)}%`;
      l.style.fontWeight = state[i].w.toFixed(0);
    });
    const move = (e: PointerEvent) => {
      letters.forEach((l, i) => {
        const b = l.getBoundingClientRect();
        const dx = (e.clientX - (b.left + b.width / 2)) / (window.innerWidth * 0.22);
        const dy = (e.clientY - (b.top + b.height / 2)) / (window.innerHeight * 0.45);
        const k = Math.max(0, 1 - Math.hypot(dx, dy));
        gsap.to(state[i], { s: 78 + k * 22, w: 700 + k * 100, duration: 0.6, ease: "power3.out", onUpdate: apply[i], overwrite: true });
      });
    };
    const leave = () => letters.forEach((_, i) => gsap.to(state[i], { s: 78, w: 700, duration: 1.1, ease: "expo.out", onUpdate: apply[i], overwrite: true }));
    const sec = root.current!;
    sec.addEventListener("pointermove", move);
    sec.addEventListener("pointerleave", leave);
    return () => {
      sec.removeEventListener("pointermove", move);
      sec.removeEventListener("pointerleave", leave);
    };
  }, []);

  // persona swap
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = panel.current;
    if (!el || app.reduced) return;
    gsap.fromTo(el.querySelectorAll("[data-swap]"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.8, ease: "expo", stagger: 0.06 });
    burst(0.35);
  }, [persona]);

  return (
    <section id="top" ref={root} className="relative flex min-h-[100svh] flex-col justify-end overflow-clip pb-8 pt-[calc(var(--nav-h)+1rem)]">
      <div className="wrap">
        <div data-in data-out data-hide className="mb-[2vh] flex items-center gap-3" style={{ visibility: "hidden" }}>
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
          </span>
          <span className="label text-bone/80">Registered national youth NGO · 5,000+ voices · 45+ campuses</span>
        </div>

        <h1 ref={head} data-hide className="display t-mega -ml-[0.04em] will-change-transform" style={{ visibility: "hidden" }} aria-label="Speak up.">
          <span className="block overflow-hidden pb-[0.06em] pt-[0.04em]" aria-hidden>
            {"Speak".split("").map((c, i) => (
              <span key={i} data-ch data-vf className="inline-block origin-bottom-left will-change-transform">{c}</span>
            ))}
          </span>
          <span className="-mt-[0.1em] block overflow-hidden pb-[0.14em] pl-[0.02em] text-signal" aria-hidden>
            {"Up.".split("").map((c, i) => (
              <span key={i} data-ch className="serif inline-block origin-bottom-left pr-[0.04em] text-[1.08em] leading-[0.8] will-change-transform">{c}</span>
            ))}
          </span>
        </h1>

        <div data-out className="mt-[3vh] grid gap-8 border-t border-line pt-6 md:grid-cols-12 md:gap-6">
          <div data-in data-hide className="md:col-span-5" style={{ visibility: "hidden" }}>
            <p className="t-lead max-w-[34ch] text-bone/85">
              InteractUp is where <span className="serif text-[1.12em] text-bone">nervous talkers</span> become national leaders. Competitions, leadership, entrepreneurship and a community that shows up for you.
            </p>
          </div>

          <div ref={panel} data-in data-hide className="md:col-span-7 md:pl-8" style={{ visibility: "hidden" }}>
            <div role="tablist" aria-label="Who are you?" className="flex flex-wrap items-center gap-2">
              <span className="label mr-2 text-mute">I&apos;m a</span>
              {PERSONAS.map((x) => (
                <button
                  key={x.id}
                  role="tab"
                  type="button"
                  aria-selected={persona === x.id}
                  onClick={() => setPersona(x.id)}
                  className={clsx(
                    "label rounded-full px-4 py-2.5 transition-[background,color,box-shadow] duration-400",
                    persona === x.id ? "bg-bone text-ink" : "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22)] hover:bg-white/10",
                  )}
                >
                  {x.short}
                </button>
              ))}
            </div>
            <div role="tabpanel" className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-md">
                <p data-swap className="display-soft t-h4">{p.headline}</p>
                <p data-swap className="t-body mt-2 text-bone/70">{p.lead}</p>
              </div>
              <div data-swap className="flex shrink-0 flex-wrap gap-2.5">
                <Btn href={p.primary.href} variant="signal">{p.primary.label}</Btn>
              </div>
            </div>
          </div>
        </div>

        <div data-in data-out data-hide className="mt-8 flex items-end justify-between gap-6" style={{ visibility: "hidden" }}>
          <button type="button" onClick={() => scrollTo("#manifesto", { offset: 0 })} className="group flex items-center gap-3">
            <span className="relative block h-10 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[drip_1.8s_var(--ease-in-out-quart)_infinite] bg-signal" />
            </span>
            <span className="label text-mute transition-colors group-hover:text-bone">Scroll — it starts as a whisper</span>
          </button>
          <MicToggle className="hidden sm:flex" />
        </div>
      </div>
      <style>{`@keyframes drip{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
    </section>
  );
}
