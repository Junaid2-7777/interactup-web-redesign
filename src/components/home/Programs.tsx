"use client";

import { useEffect, useRef } from "react";
import { gsap, registerGsap } from "@/lib/app";
import { PROGRAMS, TRACKS, type Program } from "@/lib/site";
import { Arrow, Btn, Eyebrow, TLink, useStage } from "@/components/ui";
import { Photo } from "./Archive";

/**
 * Programme card. The photograph sits in greyscale and warms to colour when
 * the card is hovered or focused; on touch screens it is always in colour.
 */
export function ProgramCard({ p, className }: { p: Program; className?: string }) {
  const href = p.internal ?? p.href ?? "/programs";
  return (
    <TLink
      href={href}
      data-cursor={p.internal ? "Open" : "Apply"}
      className={`group relative flex shrink-0 flex-col overflow-hidden rounded-card bg-ink-2 text-bone shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] transition-transform duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1.5 ${className ?? ""}`}
    >
      <div className="relative min-h-0 flex-1 overflow-hidden bg-ink-3">
        <Photo
          src={`/photos/programs/${p.slug}.webp`}
          alt=""
          sizes="(max-width: 640px) 78vw, 24rem"
          className="grayscale transition-[filter,transform] duration-700 ease-out group-hover:scale-[1.04] group-hover:grayscale-0 group-focus-visible:grayscale-0 [@media(hover:none)]:grayscale-0"
        />
        <span className="label absolute left-3 top-3 rounded-full bg-ink/85 px-3 py-1.5 text-[0.75rem] text-bone">{p.tag}</span>
      </div>
      <div className="p-5 lg:p-6">
        <h3 className="display-soft text-[clamp(1.3rem,1.65vw,1.65rem)] leading-[1.12]">{p.name}</h3>
        <p className="mt-2 line-clamp-2 text-[0.9375rem] leading-[1.5] text-bone/70">{p.blurb}</p>
        <div className="mt-4 flex items-center justify-between gap-4 border-t border-white/12 pt-3.5">
          <span className="label font-normal text-bone/60">{p.format}</span>
          <Arrow className="transition-[transform,color] duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal" />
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
          },
        },
      });
      return () => gsap.set(t, { clearProps: "transform" });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="programs" ref={root} className="relative">
      <div ref={pin} className="relative flex flex-col justify-center overflow-hidden py-[12vh] lg:h-[100svh] lg:py-0">
        <div className="wrap mb-6 flex items-end justify-between gap-6 lg:absolute lg:inset-x-0 lg:top-[calc(var(--nav-h)+1.5rem)] lg:mb-0">
          <Eyebrow n="04" className="text-mute">Programmes</Eyebrow>
          <span className="label hidden font-normal text-mute lg:block">Keep scrolling</span>
        </div>

        <div className="wrap mb-8 lg:hidden">
          <h2 className="display t-h2 max-w-[11ch]">{PROGRAMS.length} ways to raise your voice.</h2>
          <p className="t-lead mt-4 max-w-md text-bone/75">
            National competitions, leadership tenures, founder circles and wellness rooms. Almost all of it is free.
          </p>
        </div>

        <div
          ref={track}
          className="no-scrollbar flex snap-x snap-mandatory scroll-px-[var(--gutter)] items-stretch gap-4 overflow-x-auto px-[var(--gutter)] will-change-transform lg:snap-none lg:overflow-visible"
          data-lenis-prevent-touch
        >
          <div className="hidden w-[46vw] shrink-0 flex-col justify-center pr-10 lg:flex">
            <h2 className="display t-h2 max-w-[11ch]">
              {PROGRAMS.length} ways to raise your voice.
            </h2>
            <p className="t-lead mt-6 max-w-md text-bone/75">
              National competitions, leadership tenures, founder circles and wellness rooms. Almost all of it is free.
            </p>
          </div>

          {TRACKS.map((t) => (
            <div key={t.id} className="flex shrink-0 items-stretch gap-4">
              <div className="flex w-[9.5rem] shrink-0 snap-start flex-col justify-end py-2 lg:w-[13rem] lg:pl-6">
                <p className="display t-h3">{t.id}</p>
                <p className="mt-2 text-[0.9375rem] leading-[1.45] text-bone/60">{t.line}</p>
              </div>
              {PROGRAMS.filter((p) => p.track === t.id).map((p) => (
                <ProgramCard key={p.slug} p={p} className="h-[27rem] w-[78vw] snap-start sm:w-[22rem] lg:h-[60vh] lg:max-h-[33rem] lg:min-h-[25rem]" />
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
