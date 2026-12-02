"use client";

import { useEffect, useRef } from "react";
import { gsap, registerGsap } from "@/lib/app";
import { PROGRAMS, TRACKS, type Program } from "@/lib/site";
import { Arrow, Btn, Eyebrow, TLink, useStage } from "@/components/ui";

export function ProgramCard({ p, index, className }: { p: Program; index: number; className?: string }) {
  const href = p.internal ?? p.href ?? "/programs";
  return (
    <TLink
      href={href}
      data-cursor={p.internal ? "Open" : "Apply"}
      className={`group relative flex shrink-0 flex-col justify-between overflow-hidden rounded-[1.75rem] border border-line bg-ink-2/80 p-7 text-bone backdrop-blur-md transition-[transform,border-color] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-2 hover:border-transparent ${className ?? ""}`}
    >
      <span className="absolute inset-0 origin-bottom scale-y-0 bg-signal transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-y-100" />
      <div className="relative flex items-center justify-between transition-colors duration-500 group-hover:text-ink">
        <span className="label rounded-full px-3 py-1.5 shadow-[inset_0_0_0_1px_currentColor] opacity-80">{p.tag}</span>
        <span className="label opacity-50">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="relative transition-colors duration-500 group-hover:text-ink">
        <h3 className="display-soft text-[clamp(1.7rem,2.4vw,2.5rem)] leading-[0.98]">{p.name}</h3>
        <p className="t-body mt-4 opacity-75">{p.blurb}</p>
        <div className="mt-7 flex items-center justify-between border-t border-current/20 pt-4" style={{ borderColor: "color-mix(in srgb, currentColor 22%, transparent)" }}>
          <span className="label opacity-70">{p.format}</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_currentColor] transition-transform duration-500 group-hover:rotate-45">
            <Arrow />
          </span>
        </div>
      </div>
    </TLink>
  );
}

export default function Programs() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useStage(
    root,
    { shape: "bubbles", x: 0.1, y: 0.02, scale: 1.5, spin: 0.09, warm: 0.5, opacity: 0.42, size: 0.9, pointer: 0.5 },
    { scale: 1, opacity: 0.3 },
  );

  useEffect(() => {
    registerGsap();
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const t = track.current!;
      const dist = () => t.scrollWidth - window.innerWidth;
      const skew = gsap.quickTo(t, "skewX", { duration: 0.5, ease: "power3" });
      gsap.to(t, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: pin.current,
          start: "top top",
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            skew(gsap.utils.clamp(-5, 5, self.getVelocity() / -420));
          },
        },
      });
      return () => gsap.set(t, { clearProps: "transform" });
    });
    return () => mm.revert();
  }, []);

  const order = TRACKS.flatMap((t) => PROGRAMS.filter((p) => p.track === t.id));
  return (
    <section id="programs" ref={root} className="relative">
      <div ref={pin} className="relative flex flex-col justify-center overflow-hidden py-[12vh] lg:h-[100svh] lg:py-0">
        <div className="wrap mb-10 flex items-end justify-between gap-6 lg:absolute lg:inset-x-0 lg:top-[calc(var(--nav-h)+1.5rem)] lg:mb-0">
          <Eyebrow n="04" className="text-mute">Programmes</Eyebrow>
          <span className="label hidden text-mute lg:block">Keep scrolling →</span>
        </div>

        <div
          ref={track}
          className="no-scrollbar flex snap-x snap-mandatory scroll-px-[var(--gutter)] items-stretch gap-4 overflow-x-auto px-[var(--gutter)] will-change-transform lg:snap-none lg:overflow-visible"
          data-lenis-prevent-touch
        >
          <div className="flex w-[82vw] shrink-0 snap-start flex-col justify-center pr-10 sm:w-[60vw] lg:w-[46vw]">
            <h2 className="display t-h2">
              {PROGRAMS.length} ways to raise your <span className="serif text-signal">voice.</span>
            </h2>
            <p className="t-lead mt-6 max-w-md text-bone/75">
              National competitions, leadership tenures, founder circles and wellness rooms. Almost all of it is free.
            </p>
          </div>

          {TRACKS.map((t) => (
            <div key={t.id} className="flex shrink-0 items-stretch gap-4">
              <div className="flex w-[11rem] shrink-0 snap-start flex-col justify-between py-2 lg:w-[14rem]">
                <span className="label text-mute">Track</span>
                <div>
                  <p className="display text-[clamp(3rem,5.4vw,5.6rem)] text-signal">{t.id}</p>
                  <p className="label mt-3 text-mute">{t.line}</p>
                </div>
              </div>
              {PROGRAMS.filter((p) => p.track === t.id).map((p) => (
                <ProgramCard key={p.slug} p={p} index={order.indexOf(p)} className="h-[27rem] w-[78vw] snap-start sm:w-[23rem] lg:h-[58vh] lg:max-h-[34rem] lg:min-h-[25rem]" />
              ))}
            </div>
          ))}

          <div className="flex w-[80vw] shrink-0 snap-start flex-col items-start justify-center gap-6 pl-6 sm:w-[32rem]">
            <p className="display t-h3">Not sure where to start?</p>
            <p className="t-body max-w-xs text-bone/70">Answer three questions and we&apos;ll match you with the right circle.</p>
            <div className="flex flex-wrap gap-2.5">
              <Btn href="/circle" variant="signal">Find your circle</Btn>
              <Btn href="/programs" variant="ghost">Browse all</Btn>
            </div>
          </div>
        </div>

        <div className="wrap mt-10 hidden lg:absolute lg:inset-x-0 lg:bottom-8 lg:mt-0 lg:block">
          <div className="h-px w-full bg-line">
            <div ref={bar} className="h-px w-full origin-left bg-signal" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>
    </section>
  );
}
