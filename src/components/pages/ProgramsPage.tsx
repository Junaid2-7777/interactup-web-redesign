"use client";

import { useRef, useState } from "react";
import clsx from "clsx";
import { LIVE_NOW, PROGRAMS, TRACKS, type Track } from "@/lib/site";
import { burst } from "@/lib/stage";
import { Arrow, Btn, Eyebrow, Fade, Reveal, Rule, useStage } from "@/components/ui";
import PageHero from "@/components/sections/PageHero";
import Ladder from "@/components/sections/Ladder";

function Row({ slug, open, onToggle, index }: { slug: string; open: boolean; onToggle: () => void; index: number }) {
  const p = PROGRAMS.find((x) => x.slug === slug)!;
  const href = p.internal ?? p.href!;
  return (
    <li className="border-b border-line">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="group grid w-full grid-cols-12 items-baseline gap-4 py-6 text-left transition-[padding] duration-700 ease-[var(--ease-out-expo)] hover:pl-3"
        data-cursor={open ? "Close" : "Open"}
      >
        <span className="label col-span-2 text-mute md:col-span-1">{String(index + 1).padStart(2, "0")}</span>
        <span className={clsx("display-soft col-span-10 text-[clamp(1.6rem,3.2vw,3rem)] leading-[1] transition-colors duration-500 md:col-span-6", open ? "text-signal" : "group-hover:text-signal")}>
          {p.name}
        </span>
        <span className="t-body col-span-10 col-start-3 text-bone/60 md:col-span-3 md:col-start-auto">{p.blurb}</span>
        <span className="col-span-12 flex items-center justify-between md:col-span-2 md:justify-end md:gap-4">
          <span className="label rounded-full px-3 py-1.5 text-mute shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)]">{p.tag}</span>
          <span className={clsx("flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)] transition-transform duration-500", open && "rotate-[135deg] bg-signal text-ink shadow-none")}>
            <Arrow />
          </span>
        </span>
      </button>
      <div className={clsx("grid transition-[grid-template-rows] duration-700 ease-[var(--ease-out-expo)]", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <div className="grid grid-cols-12 gap-4 pb-8">
            <div className="col-span-12 md:col-span-6 md:col-start-2">
              <p className="t-lead text-bone/85">{p.detail}</p>
              <p className="label mt-4 text-mute">{p.format}</p>
            </div>
            <div className="col-span-12 flex items-end md:col-span-4 md:col-start-9 md:justify-end">
              <Btn href={href} variant="signal" magnetic={false}>{p.cta}</Btn>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

export default function ProgramsPage() {
  const list = useRef<HTMLElement>(null);
  const live = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<Track | "All">("All");
  const [open, setOpen] = useState<string | null>("orators-arena");

  useStage(list, { shape: "field", spin: 0.03, warm: 0.4, opacity: 0.5, size: 0.9 }, { opacity: 0.35 });
  useStage(live, { shape: "wave", y: -0.45, rotX: 0.42, spin: 0, warm: 0.7, opacity: 0.8, size: 0.9 }, { opacity: 0.5 });

  const tracks = TRACKS.filter((t) => filter === "All" || t.id === filter);
  const order = TRACKS.flatMap((t) => PROGRAMS.filter((p) => p.track === t.id));

  return (
    <>
      <PageHero
        eyebrow="Programmes"
        title={<>Seventeen ways to <span className="serif text-signal">begin.</span></>}
        lead="Competitions, leadership tenures, founder circles and wellness rooms, sorted into four tracks. Open any one to see how it works and how to get in."
        stage={{ shape: "bubbles", x: 0.5, y: -0.02, scale: 1.45, spin: 0.14, warm: 0.5, opacity: 1 }}
        facts={[
          { k: "Programmes", v: `${PROGRAMS.length} and growing` },
          { k: "Tracks", v: "Speak · Lead · Build · Belong" },
          { k: "Cost", v: "Almost all free" },
          { k: "Open to", v: "Students & young professionals" },
        ]}
      >
        <Btn href="/circle" variant="signal">Match me in 3 questions</Btn>
        <Btn href="/booth" variant="ghost">Try the Speaker Booth</Btn>
      </PageHero>

      <section ref={list} className="relative pb-[14vh] pt-[8vh]">
        <div className="wrap">
          <div className="sticky top-[calc(var(--nav-h)+0.5rem)] z-20 -mx-2 mb-10 flex flex-wrap gap-2 rounded-full bg-ink/70 p-2 backdrop-blur-xl" role="tablist" aria-label="Filter by track">
            {(["All", ...TRACKS.map((t) => t.id)] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={filter === t}
                onClick={() => {
                  setFilter(t);
                  burst(0.35);
                }}
                className={clsx("label rounded-full px-5 py-3 transition-colors duration-300", filter === t ? "bg-bone text-ink" : "hover:bg-white/10")}
              >
                {t}
                <span className="ml-2 opacity-50">{t === "All" ? PROGRAMS.length : PROGRAMS.filter((p) => p.track === t).length}</span>
              </button>
            ))}
          </div>

          {tracks.map((t) => (
            <div key={t.id} id={t.id.toLowerCase()} className="grid scroll-mt-32 gap-6 py-10 lg:grid-cols-12">
              <div className="lg:col-span-3">
                <div className="lg:sticky lg:top-[calc(var(--nav-h)+5.5rem)]">
                  <Reveal as="h2" className="display t-h2 text-signal">{t.id}</Reveal>
                  <p className="t-body mt-3 text-bone/65">{t.line}</p>
                </div>
              </div>
              <ul className="border-t border-line lg:col-span-9">
                {PROGRAMS.filter((p) => p.track === t.id).map((p) => (
                  <Row key={p.slug} slug={p.slug} index={order.indexOf(p)} open={open === p.slug} onToggle={() => setOpen(open === p.slug ? null : p.slug)} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <Ladder eyebrow="02" />

      <section ref={live} className="relative py-[16vh]">
        <div className="wrap">
          <Eyebrow n="03" className="mb-8 text-mute">Open right now</Eyebrow>
          <Reveal as="h2" className="display t-h2 max-w-[14ch]">
            Don&apos;t just watch. <span className="serif text-signal">Jump in.</span>
          </Reveal>
          <div className="mt-12">
            <Rule />
            <Fade as="ul" stagger={0.08}>
              {LIVE_NOW.map((l) => (
                <li key={l.title} className="border-b border-line">
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="group grid grid-cols-12 items-center gap-4 py-7 transition-[padding] duration-700 ease-[var(--ease-out-expo)] hover:pl-3" data-cursor="Apply">
                    <span className="label col-span-12 flex items-center gap-2 text-signal md:col-span-2">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-70" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
                      </span>
                      {l.status}
                    </span>
                    <span className="display-soft t-h3 col-span-12 transition-colors duration-500 group-hover:text-signal md:col-span-5">{l.title}</span>
                    <span className="t-body col-span-10 text-bone/65 md:col-span-4">{l.blurb}</span>
                    <span className="col-span-2 flex justify-end md:col-span-1">
                      <Arrow className="h-5 w-5 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
                    </span>
                  </a>
                </li>
              ))}
            </Fade>
          </div>
        </div>
      </section>
    </>
  );
}
