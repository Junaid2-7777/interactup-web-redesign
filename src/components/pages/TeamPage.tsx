"use client";

import { useRef } from "react";
import { COMMITTEE, COMMITTEE_BENEFITS, waMessage } from "@/lib/site";
import { Btn, Eyebrow, Fade, Reveal, Rule, useStage, useStageOff } from "@/components/ui";
import PageHero from "@/components/sections/PageHero";
import { Avatar } from "@/components/home/TeamTeaser";

export default function TeamPage() {
  const grid = useRef<HTMLElement>(null);
  const perks = useRef<HTMLElement>(null);
  useStageOff(grid);
  useStage(perks, { shape: "podium", x: -0.54, y: -0.02, scale: 1.45, spin: 0.14, rotX: 0.08, warm: 0.85, opacity: 1 }, { x: 0, y: 0.1, scale: 1, opacity: 0.22 });

  const volunteer = waMessage("Hello InteractUp, I'd like to volunteer and apply for the National Core Committee.");

  return (
    <>
      <PageHero
        eyebrow="Leadership & governance · Tenure 2026–27"
        title={<>The people who <span className="serif text-signal">make</span> it happen.</>}
        lead="The National Core Committee is a team of students and alumni united by one purpose: empowering individuals, nurturing talent and creating opportunities for growth."
        stage={{ shape: "orb", x: 0.52, y: 0, scale: 1.15, spin: 0.14, warm: 0.6, opacity: 1 }}
        facts={[
          { k: "Tenure", v: "2026 – 2027" },
          { k: "Members", v: `${COMMITTEE.length} core leaders` },
          { k: "Led by", v: "Students & alumni" },
          { k: "Open to", v: "Volunteers nationwide" },
        ]}
      >
        <Btn href={volunteer} variant="signal">Volunteer with us</Btn>
        <Btn href="/team#benefits" variant="ghost">What members receive</Btn>
      </PageHero>

      <section ref={grid} className="sheet py-[14vh]">
        <div className="wrap">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <Eyebrow n="01" className="mb-8 opacity-70">National Core Committee</Eyebrow>
              <Reveal as="h2" className="display t-h2">
                Ten leaders. One <span className="serif text-signal">tenure.</span>
              </Reveal>
            </div>
            <Reveal as="p" className="t-body max-w-sm text-ink/70 md:col-span-4" delay={0.1}>
              Recognising the student and alumni leadership steering InteractUp this year.
            </Reveal>
          </div>

          <Fade as="ul" stagger={0.06} className="mt-14 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-5">
            {COMMITTEE.map((m, i) => (
              <li key={m.name} className="group" data-cursor={m.name}>
                <div className="relative">
                  <Avatar name={m.name} img={m.img} className="aspect-[4/5] rounded-[1.5rem]" />
                  <span className="label absolute left-3 top-3 rounded-full bg-bone/90 px-2.5 py-1 text-ink">{String(i + 1).padStart(2, "0")}</span>
                  {m.role === "President" && <span className="label absolute right-3 top-3 rounded-full bg-signal px-2.5 py-1 text-ink">President</span>}
                </div>
                <h3 className="display-soft mt-4 text-2xl leading-none transition-colors duration-500 group-hover:text-signal">{m.name}</h3>
                <p className="label mt-2 opacity-55">{m.role}</p>
                <p className="t-body mt-2 text-ink/65">{m.traits}</p>
              </li>
            ))}
          </Fade>
        </div>
      </section>

      <section id="benefits" ref={perks} className="relative scroll-mt-10 py-[18vh]">
        <div className="wrap">
          <div className="lg:ml-auto lg:w-[56%]">
            <Eyebrow n="02" className="mb-8 text-mute">Executive & volunteer privilege charter</Eyebrow>
            <Reveal as="h2" className="display t-h2">
              Lead here. Leave with <span className="serif text-signal">more.</span>
            </Reveal>
            <Reveal as="p" className="t-lead mt-8 max-w-lg text-bone/75" delay={0.1}>
              If you serve on the National Core Committee and volunteer for the NGO, this is what your tenure earns you.
            </Reveal>

            <div className="mt-12">
              {COMMITTEE_BENEFITS.map((b, i) => (
                <div key={b.title} className="group">
                  <Rule />
                  <div className="grid grid-cols-12 items-baseline gap-4 py-6 transition-[padding] duration-700 ease-[var(--ease-out-expo)] group-hover:pl-3">
                    <span className="label col-span-2 text-signal sm:col-span-1">0{i + 1}</span>
                    <div className="col-span-10 sm:col-span-5">
                      <p className="label text-mute">{b.k}</p>
                      <h3 className="display-soft t-h4 mt-1.5 transition-colors duration-500 group-hover:text-signal">{b.title}</h3>
                    </div>
                    <p className="t-body col-span-10 col-start-3 text-bone/65 sm:col-span-6 sm:col-start-auto">{b.body}</p>
                  </div>
                </div>
              ))}
              <Rule />
            </div>
            <p className="label mt-5 text-mute">More privileges unlock as the committee hits its impact milestones.</p>

            <Fade className="mt-10 flex flex-wrap gap-2.5" delay={0.1}>
              <Btn href={volunteer} variant="signal">Apply to the committee</Btn>
            </Fade>
          </div>
        </div>
      </section>
    </>
  );
}
