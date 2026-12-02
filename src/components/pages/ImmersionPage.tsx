"use client";

import { useRef, useState } from "react";
import clsx from "clsx";
import { IMMERSION, waMessage } from "@/lib/site";
import { Btn, Eyebrow, Fade, Marquee, Reveal, Rule, useStage, useStageOff } from "@/components/ui";
import PageHero from "@/components/sections/PageHero";
import Estimator from "@/components/sections/Estimator";

const CATS = ["All", "Strategy", "Technical", "Leadership"] as const;

export default function ImmersionPage() {
  const pedagogy = useRef<HTMLElement>(null);
  const market = useRef<HTMLElement>(null);
  const games = useRef<HTMLElement>(null);
  const city = useRef<HTMLElement>(null);
  const invest = useRef<HTMLElement>(null);
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [game, setGame] = useState(0);
  const [day, setDay] = useState(0);

  useStageOff(pedagogy);
  useStage(market, { shape: "india", x: 0.5, y: 0, scale: 1.5, rotY: -0.25, spin: 0, warm: 0.9, opacity: 1 }, { x: 0, scale: 1.1, opacity: 0.28 });
  useStageOff(games);
  useStage(city, { shape: "field", spin: 0.03, warm: 0.75, opacity: 0.55 }, { opacity: 0.4 });
  useStageOff(invest);

  const list = IMMERSION.games.map((g, i) => ({ ...g, i })).filter((g) => cat === "All" || g.cat === cat);
  const active = IMMERSION.games[game];
  const proposal = waMessage("Hello InteractUp, we'd like to discuss the University Immersion Program for our institution.");

  return (
    <>
      <PageHero
        eyebrow="University Immersion Program · New Delhi"
        title={<>Where academic theory meets <span className="serif text-signal">real-world</span> execution.</>}
        lead="InteractUp partners with universities and colleges to deliver customisable, multi-day immersions in New Delhi: live market challenges, strategic mind games and structured behavioural observation."
        stage={{ shape: "podium", x: 0.56, y: -0.02, scale: 1.5, spin: 0.16, rotX: 0.08, warm: 0.62, opacity: 1 }}
        facts={IMMERSION.facts}
      >
        <Btn href={proposal} variant="signal" cursor="Talk">Partner with us</Btn>
        <Btn href="/immersion#estimate" variant="ghost">Estimate your cohort</Btn>
      </PageHero>

      {/* 01 Pedagogy */}
      <section ref={pedagogy} className="sheet py-[14vh]">
        <div className="wrap">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <Eyebrow n="01" className="mb-8 opacity-70">Pedagogical architecture</Eyebrow>
              <Reveal as="h2" className="display t-h2">
                Designed for Deans, IQAC & <span className="serif text-signal">placement cells.</span>
              </Reveal>
            </div>
            <Reveal as="p" className="t-body max-w-sm text-ink/70 md:col-span-4" delay={0.1}>
              Every module follows a four-stage experiential learning cycle, so students don&apos;t just take part in activities. They internalise habits of leadership and rigour.
            </Reveal>
          </div>

          <Fade as="ol" stagger={0.1} className="mt-14 grid gap-3 md:grid-cols-4">
            {IMMERSION.cycle.map((c, i) => (
              <li key={c.n} className={clsx("group relative flex min-h-[19rem] flex-col justify-between overflow-hidden rounded-[1.75rem] p-7 transition-colors duration-500", i === 0 ? "bg-ink text-bone" : "bg-paper shadow-[inset_0_0_0_1px_rgba(8,8,10,0.12)] hover:bg-ink hover:text-bone")}>
                <span className="display text-6xl text-signal">{c.n}</span>
                <div>
                  <h3 className="display-soft t-h4">{c.title}</h3>
                  <p className="t-body mt-3 opacity-70">{c.body}</p>
                </div>
              </li>
            ))}
          </Fade>
        </div>

        <div className="mt-[10vh]">
          <p className="label wrap mb-5 opacity-60">Core competencies · calibrated for Management, Engineering, Law & Liberal Arts cohorts</p>
          <Marquee speed={48} className="border-y border-line-ink py-5">
            {IMMERSION.competencies.map((c) => (
              <span key={c} className="display-soft flex items-center text-[clamp(1.4rem,2.6vw,2.4rem)]">
                <span className="px-6">{c}</span>
                <span className="serif text-signal">✳</span>
              </span>
            ))}
          </Marquee>
        </div>

        <div className="wrap mt-[10vh] grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow n="02" className="mb-8 opacity-70">Workshops & performance arenas</Eyebrow>
            <Reveal as="h2" className="display t-h3">High-accountability stages.</Reveal>
            <Reveal as="p" className="t-body mt-5 max-w-sm text-ink/70" delay={0.1}>
              Expert-led sessions on personality development, youth empowerment, soft skills and personal effectiveness, paired with competitive formats. Performance in every round earns InteractUp Credits: a fictional currency that drives resource allocation, accountability and final honours.
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            {IMMERSION.arenas.map((a, i) => (
              <div key={a.title} className="group">
                <Rule />
                <div className="grid grid-cols-12 items-baseline gap-4 py-6 transition-[padding] duration-700 ease-[var(--ease-out-expo)] group-hover:pl-3">
                  <span className="label col-span-2 opacity-50 sm:col-span-1">0{i + 1}</span>
                  <h3 className="display-soft t-h4 col-span-10 sm:col-span-5">{a.title}</h3>
                  <p className="t-body col-span-10 col-start-3 text-ink/70 sm:col-span-6 sm:col-start-auto">{a.body}</p>
                </div>
              </div>
            ))}
            <Rule />
          </div>
        </div>
      </section>

      {/* 03 Market challenge */}
      <section ref={market} className="relative py-[18vh]">
        <div className="wrap">
          <div className="lg:w-[56%]">
            <Eyebrow n="03" className="mb-8 text-mute">Flagship field simulation</Eyebrow>
            <Reveal as="h2" className="display t-h2">
              The Real Delhi <span className="serif text-signal">Market</span> Challenge.
            </Reveal>
            <Reveal as="p" className="t-lead mt-8 max-w-lg text-bone/75" delay={0.1}>
              Teams receive a seed amount and are challenged to multiply it through real tasks in a live market: unit economics, customer discovery, technical problem-solving and negotiation with people who owe them nothing.
            </Reveal>
            <Fade as="ul" stagger={0.06} className="mt-12 grid gap-x-8 sm:grid-cols-2">
              {IMMERSION.market.map((m, i) => (
                <li key={m} className="flex items-baseline gap-4 border-t border-line py-4">
                  <span className="label text-signal">0{i + 1}</span>
                  <span className="display-soft text-xl">{m}</span>
                </li>
              ))}
            </Fade>
          </div>
        </div>
      </section>

      {/* 04 Mind games */}
      <section id="games" ref={games} className="sheet scroll-mt-10 py-[14vh]">
        <div className="wrap">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <Eyebrow n="04" className="mb-8 opacity-70">Strategic & technical competitions</Eyebrow>
              <Reveal as="h2" className="display t-h2">
                Ten curated <span className="serif text-signal">mind games.</span>
              </Reveal>
            </div>
            <div className="flex flex-wrap gap-2 md:col-span-5 md:justify-end" role="tablist" aria-label="Filter mind games">
              {CATS.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={c === cat}
                  onClick={() => {
                    setCat(c);
                    const first = IMMERSION.games.findIndex((g) => c === "All" || g.cat === c);
                    setGame(first);
                  }}
                  className={clsx("label rounded-full px-4 py-2.5 transition-colors duration-300", c === cat ? "bg-ink text-bone" : "shadow-[inset_0_0_0_1px_rgba(8,8,10,0.18)] hover:bg-ink/5")}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <Fade className="mt-12 grid gap-4 lg:grid-cols-12">
            <ul className="lg:col-span-6">
              {list.map((g) => (
                <li key={g.title} className="border-t border-line-ink last:border-b">
                  <button
                    type="button"
                    onClick={() => setGame(g.i)}
                    onMouseEnter={() => setGame(g.i)}
                    aria-pressed={game === g.i}
                    className={clsx("flex w-full items-baseline justify-between gap-4 py-4 text-left transition-[padding,color] duration-500 ease-[var(--ease-out-expo)]", game === g.i ? "pl-4 text-signal" : "hover:pl-2")}
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="label opacity-50">{String(g.i + 1).padStart(2, "0")}</span>
                      <span className="display-soft text-[clamp(1.3rem,2.2vw,2rem)] leading-none">{g.title}</span>
                    </span>
                    <span className="label hidden text-ink/50 sm:block">{g.focus}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="lg:col-span-6 lg:pl-6">
              <div key={game} className="sticky top-[calc(var(--nav-h)+1rem)] flex min-h-[24rem] animate-[rise_0.7s_var(--ease-out-expo)] flex-col justify-between rounded-[2rem] bg-ink p-8 text-bone">
                <div className="flex items-center justify-between">
                  <span className="label rounded-full px-3 py-1.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)]">{active.cat}</span>
                  <span className="display text-6xl text-signal">{String(game + 1).padStart(2, "0")}</span>
                </div>
                <div>
                  <h3 className="display t-h3">{active.title}</h3>
                  <p className="t-lead mt-5 text-bone/80">{active.desc}</p>
                  <div className="mt-7 grid grid-cols-2 gap-4 border-t border-line pt-5">
                    <div>
                      <p className="label text-mute">Tests</p>
                      <p className="t-body mt-1">{active.focus}</p>
                    </div>
                    <div>
                      <p className="label text-mute">Best fit</p>
                      <p className="t-body mt-1">{active.fit}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Fade>
          <p className="label mt-8 opacity-60">And many more custom formats, calibrated to your department&apos;s academic goals before the cohort arrives.</p>
        </div>
        <style>{`@keyframes rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}`}</style>
      </section>

      {/* 05 City + itinerary */}
      <section ref={city} className="relative py-[18vh]">
        <div className="wrap">
          <Eyebrow n="05" className="mb-8 text-mute">City & cultural exposure</Eyebrow>
          <Reveal as="h2" className="display t-h2 max-w-[16ch]">
            Delhi is the <span className="serif text-signal">classroom.</span>
          </Reveal>

          <Fade as="ul" stagger={0.07} className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {IMMERSION.landmarks.map((l, i) => (
              <li key={l.name} className="group flex min-h-[17rem] flex-col justify-between rounded-[1.5rem] border border-line bg-ink/60 p-6 backdrop-blur-md transition-colors duration-500 hover:border-signal/70">
                <div className="flex items-center justify-between">
                  <span className="label text-mute">{l.tag}</span>
                  <span className="label text-signal">0{i + 1}</span>
                </div>
                <div>
                  <h3 className="display t-h4 transition-colors duration-500 group-hover:text-signal">{l.name}</h3>
                  <p className="t-body mt-3 text-bone/65">{l.body}</p>
                </div>
              </li>
            ))}
          </Fade>
          <p className="label mt-5 text-mute">+ 7 more destinations, tailored to your cohort&apos;s academic focus and total immersion days.</p>

          <div className="mt-[14vh] grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Eyebrow n="06" className="mb-8 text-mute">Modular schedule</Eyebrow>
              <Reveal as="h2" className="display t-h3">Two days at its core. Seven at its fullest.</Reveal>
              <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Itinerary day">
                {IMMERSION.itinerary.map((d, i) => (
                  <button
                    key={d.tab}
                    type="button"
                    role="tab"
                    aria-selected={day === i}
                    onClick={() => setDay(i)}
                    className={clsx("label rounded-full px-4 py-2.5 transition-colors duration-300", day === i ? "bg-signal text-ink" : "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)] hover:bg-white/10")}
                  >
                    {d.tab}
                  </button>
                ))}
              </div>
            </div>
            <div key={day} className="animate-[rise_0.7s_var(--ease-out-expo)] lg:col-span-7 lg:col-start-6">
              <h3 className="display-soft t-h3">{IMMERSION.itinerary[day].title}</h3>
              <ol className="mt-6">
                {IMMERSION.itinerary[day].items.map((it, i) => (
                  <li key={it} className="flex items-baseline gap-5 border-t border-line py-4 last:border-b">
                    <span className="label text-signal">{String(i + 1).padStart(2, "0")}</span>
                    <span className="t-lead text-bone/85">{it}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="mt-[12vh] grid gap-3 md:grid-cols-2">
            {[
              { t: "Evenings & celebration", items: ["Live singer & jamming: an invited artist, then a student sing-along.", "Open-stage showcase for expression and cross-team bonding.", "Grand Finale & awards with InteractUp Credit honours."] },
              { t: "Beyond the immersion", items: ["International Youth Summit (December edition): global themes and cross-university collaboration.", "Special Winners' Arena: top performers compete with winners from other InteractUp platforms.", "Subject to respective event eligibility & selection."] },
            ].map((b) => (
              <Fade key={b.t} className="rounded-[1.75rem] border border-line bg-ink/60 p-7 backdrop-blur-md">
                <h3 className="display-soft t-h4">{b.t}</h3>
                <ul className="mt-5 space-y-3">
                  {b.items.map((x) => (
                    <li key={x} className="t-body flex gap-3 text-bone/70">
                      <span className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-signal" />
                      {x}
                    </li>
                  ))}
                </ul>
              </Fade>
            ))}
          </div>
        </div>
      </section>

      {/* 07 Investment */}
      <section ref={invest} className="sheet py-[14vh]">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Eyebrow n="07" className="mb-8 opacity-70">Institutional investment</Eyebrow>
            <Reveal as="h2" className="display t-h2">
              All-inclusive. <span className="serif text-signal">Transparent.</span>
            </Reveal>
            <Reveal as="p" className="t-lead mt-8 max-w-md text-ink/70" delay={0.1}>
              Programmes start from ₹3,000 per student per day. Move the sliders for a starting figure, then ask us for a proposal tailored to your department.
            </Reveal>

            <div className="mt-12 grid gap-10 sm:grid-cols-2">
              <div>
                <p className="label mb-4 opacity-60">What&apos;s covered</p>
                <ul>
                  {IMMERSION.included.map((x) => (
                    <li key={x} className="t-body flex items-baseline gap-3 border-t border-line-ink py-2.5">
                      <span className="text-signal">✓</span>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="label mb-4 opacity-60">Learning outcomes</p>
                <ol>
                  {IMMERSION.outcomes.map((x, i) => (
                    <li key={x} className="t-body flex items-baseline gap-3 border-t border-line-ink py-2.5">
                      <span className="label opacity-50">{String(i + 1).padStart(2, "0")}</span>
                      {x}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
          <Fade className="lg:col-span-6 lg:pl-6" delay={0.1}>
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+1rem)]">
              <Estimator />
            </div>
          </Fade>
        </div>
      </section>
    </>
  );
}
