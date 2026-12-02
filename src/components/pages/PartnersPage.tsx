"use client";

import { useRef, useState } from "react";
import clsx from "clsx";
import { MILESTONES, PARTNER_FORMATS, STATS, waMessage } from "@/lib/site";
import { Arrow, Btn, Counter, Eyebrow, Fade, Reveal, Rule, useStage, useStageOff } from "@/components/ui";
import PageHero from "@/components/sections/PageHero";

const INTERESTS = ["Title a competition", "Leader talk", "Campus activation", "CSR / fellowship", "Youth Summit", "Hiring", "Start a chapter", "Something else"];

function Enquiry() {
  const [name, setName] = useState("");
  const [org, setOrg] = useState("");
  const [interest, setInterest] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const ready = name.trim().length > 1 && org.trim().length > 1;
  const message =
    `Hello InteractUp, I'd like to explore a partnership.\n\nName: ${name}\nOrganisation: ${org}` +
    (interest.length ? `\nInterested in: ${interest.join(", ")}` : "") +
    (note.trim() ? `\n\n${note.trim()}` : "");

  const field = "w-full border-0 border-b border-line bg-transparent py-4 font-[family-name:var(--font-display)] text-[clamp(1.4rem,2.4vw,2.2rem)] tracking-[-0.03em] text-bone placeholder:text-mute-2 focus:border-signal focus:outline-none transition-colors";

  return (
    <form
      className="rounded-[2rem] bg-ink p-6 text-bone sm:p-10"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) window.open(waMessage(message), "_blank", "noopener,noreferrer");
      }}
    >
      <div className="grid gap-x-8 gap-y-2 md:grid-cols-2">
        <label className="block">
          <span className="label text-mute">Your name</span>
          <input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" autoComplete="name" required />
        </label>
        <label className="block">
          <span className="label text-mute">Organisation</span>
          <input className={field} value={org} onChange={(e) => setOrg(e.target.value)} placeholder="Company or college" autoComplete="organization" required />
        </label>
      </div>

      <fieldset className="mt-8">
        <legend className="label mb-4 text-mute">I&apos;m interested in</legend>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((i) => {
            const on = interest.includes(i);
            return (
              <button
                key={i}
                type="button"
                aria-pressed={on}
                onClick={() => setInterest((v) => (on ? v.filter((x) => x !== i) : [...v, i]))}
                className={clsx("label rounded-full px-4 py-2.5 transition-colors duration-300", on ? "bg-signal text-ink" : "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)] hover:bg-white/10")}
              >
                {i}
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="mt-8 block">
        <span className="label text-mute">Anything we should know</span>
        <textarea className={clsx(field, "min-h-[4.5rem] resize-none !text-xl")} rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Timeline, audience, budget…" />
      </label>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="label max-w-xs text-mute">This opens WhatsApp with your message pre-written. Nothing is stored on this site.</p>
        <button type="submit" disabled={!ready} className={clsx("btn btn-signal", !ready && "pointer-events-none opacity-40")} data-cursor="Send">
          <span>Send on WhatsApp</span>
          <Arrow />
        </button>
      </div>
    </form>
  );
}

export default function PartnersPage() {
  const numbers = useRef<HTMLElement>(null);
  const formats = useRef<HTMLElement>(null);
  const chapter = useRef<HTMLElement>(null);
  const enquire = useRef<HTMLElement>(null);

  useStageOff(numbers);
  useStage(formats, { shape: "field", spin: 0.03, warm: 0.45, opacity: 0.5 }, { opacity: 0.35 });
  useStage(chapter, { shape: "india", x: -0.5, y: 0, scale: 1.5, rotY: 0.22, spin: 0, warm: 0.7, opacity: 1 }, { x: 0, scale: 1.1, opacity: 0.25 });
  useStageOff(enquire);

  return (
    <>
      <PageHero
        eyebrow="For companies, brands & institutions"
        title={<>Meet India&apos;s next leaders <span className="serif text-signal">early.</span></>}
        lead="InteractUp is a registered national NGO with a growing network of students and young professionals across India. Bring your brand, your leaders or your cause into the rooms where they learn to lead."
        stage={{ shape: "globe", x: 0.52, y: 0, scale: 1.12, spin: 0.12, rotX: 0.28, warm: 0.45, opacity: 1 }}
      >
        <Btn href="/partners#enquire" variant="signal">Start a conversation</Btn>
        <Btn href="/partners#formats" variant="ghost">See how to partner</Btn>
      </PageHero>

      <section ref={numbers} className="sheet py-[14vh]">
        <div className="wrap">
          <Eyebrow n="01" className="mb-8 opacity-70">The audience</Eyebrow>
          <Reveal as="h2" className="display t-h2 max-w-[18ch]">
            Ambitious, vocal and <span className="serif text-signal">paying attention.</span>
          </Reveal>
          <Fade as="ul" stagger={0.07} className="mt-14 grid grid-cols-2 gap-3 lg:grid-cols-5">
            {STATS.map((s, i) => (
              <li key={s.label} className={clsx("flex min-h-[15rem] flex-col justify-between rounded-[1.5rem] p-6", i === 0 ? "bg-signal" : i === 4 ? "bg-ink text-bone" : "bg-paper shadow-[inset_0_0_0_1px_rgba(8,8,10,0.12)]", i === 0 && "col-span-2 lg:col-span-1")}>
                <p className="display text-[clamp(2.8rem,5vw,4.6rem)]"><Counter to={s.value} suffix={s.suffix} /></p>
                <div>
                  <p className="display-soft text-xl">{s.label}</p>
                  <p className="label mt-1.5 opacity-60">{s.note}</p>
                </div>
              </li>
            ))}
          </Fade>

          <div className="mt-[10vh] grid gap-10 lg:grid-cols-12">
            <Reveal as="h3" className="display t-h3 lg:col-span-4">Proof of work.</Reveal>
            <div className="lg:col-span-8">
              {MILESTONES.map((m) => (
                <div key={m.title}>
                  <Rule />
                  <div className="grid grid-cols-12 items-baseline gap-4 py-6">
                    <p className="display col-span-12 text-4xl text-signal sm:col-span-3">{m.figure}</p>
                    <div className="col-span-12 sm:col-span-9">
                      <p className="label opacity-55">{m.tag}</p>
                      <h4 className="display-soft t-h4 mt-2">{m.title}</h4>
                      <p className="t-body mt-2 max-w-xl text-ink/70">{m.body}</p>
                    </div>
                  </div>
                </div>
              ))}
              <Rule />
            </div>
          </div>
        </div>
      </section>

      <section id="formats" ref={formats} className="relative scroll-mt-10 py-[16vh]">
        <div className="wrap">
          <Eyebrow n="02" className="mb-8 text-mute">Ways to work together</Eyebrow>
          <Reveal as="h2" className="display t-h2 max-w-[16ch]">
            Six formats. <span className="serif text-signal">Or</span> invent a seventh.
          </Reveal>
          <Fade as="ul" stagger={0.07} className="mt-14 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {PARTNER_FORMATS.map((f) => (
              <li key={f.n} className="group relative flex min-h-[20rem] flex-col justify-between overflow-hidden rounded-[1.75rem] border border-line bg-ink-2/80 p-7 backdrop-blur-md">
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-signal transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-y-100" />
                <div className="relative flex items-center justify-between transition-colors duration-500 group-hover:text-ink">
                  <span className="display text-5xl text-signal transition-colors duration-500 group-hover:text-ink">{f.n}</span>
                  <span className="label opacity-70">{f.fit}</span>
                </div>
                <div className="relative transition-colors duration-500 group-hover:text-ink">
                  <h3 className="display-soft t-h3">{f.title}</h3>
                  <p className="t-body mt-3 opacity-75">{f.body}</p>
                </div>
              </li>
            ))}
          </Fade>
        </div>
      </section>

      <section id="chapter" ref={chapter} className="relative scroll-mt-10 py-[18vh]">
        <div className="wrap">
          <div className="lg:ml-auto lg:w-[54%]">
            <Eyebrow n="03" className="mb-8 text-mute">For colleges & student leaders</Eyebrow>
            <Reveal as="h2" className="display t-h2">
              Bring a chapter to <span className="serif text-signal">your campus.</span>
            </Reveal>
            <Reveal as="p" className="t-lead mt-8 max-w-lg text-bone/75" delay={0.1}>
              45+ campuses already run InteractUp formats, from Tier-1 B-schools to regional universities. We bring the playbook, the competitions and the national network. You bring the room.
            </Reveal>
            <Fade as="ol" stagger={0.08} className="mt-12">
              {[
                ["Raise your hand", "A faculty member or student lead messages the team."],
                ["Pick your formats", "Speaking battles, casing rounds, wellness circles, or the full Immersion."],
                ["Go national", "Your winners move up the ladder to inter-college showcases and the Youth Summit."],
              ].map(([a, b], i) => (
                <li key={a} className="grid grid-cols-12 items-baseline gap-4 border-t border-line py-5 last:border-b">
                  <span className="label col-span-2 text-signal sm:col-span-1">0{i + 1}</span>
                  <span className="display-soft t-h4 col-span-10 sm:col-span-4">{a}</span>
                  <span className="t-body col-span-10 col-start-3 text-bone/65 sm:col-span-7 sm:col-start-auto">{b}</span>
                </li>
              ))}
            </Fade>
            <Fade className="mt-10 flex flex-wrap gap-2.5" delay={0.1}>
              <Btn href={waMessage("Hello InteractUp, we'd like to start a chapter on our campus.")} variant="signal">Start a chapter</Btn>
              <Btn href="/immersion" variant="ghost">Explore Immersion</Btn>
            </Fade>
          </div>
        </div>
      </section>

      <section id="enquire" ref={enquire} className="sheet scroll-mt-10 py-[14vh]">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow n="04" className="mb-8 opacity-70">Partnership enquiry</Eyebrow>
            <Reveal as="h2" className="display t-h2">
              Tell us what you&apos;re <span className="serif text-signal">building.</span>
            </Reveal>
            <Reveal as="p" className="t-lead mt-8 max-w-md text-ink/70" delay={0.1}>
              Two lines is enough. A real person from the team replies, usually within a day.
            </Reveal>
          </div>
          <Fade className="lg:col-span-7" delay={0.1}>
            <Enquiry />
          </Fade>
        </div>
      </section>
    </>
  );
}
