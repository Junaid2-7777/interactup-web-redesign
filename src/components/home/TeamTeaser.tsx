"use client";

import { useRef } from "react";
import { COMMITTEE } from "@/lib/site";
import { Btn, Eyebrow, Fade, Marquee, Reveal, useStageOff } from "@/components/ui";
import { Photo } from "./Archive";

export function Avatar({ name, img, className }: { name: string; img?: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-ink ${className ?? ""}`}>
      {img ? (
        <Photo src={img} alt={name} sizes="(max-width: 768px) 45vw, 22vw" className="grayscale transition-[filter,transform] duration-700 ease-[var(--ease-out-expo)] group-hover:scale-105 group-hover:grayscale-0" />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet to-signal">
          <span className="display text-6xl text-ink">{name[0]}</span>
        </div>
      )}
    </div>
  );
}

export default function TeamTeaser() {
  const root = useRef<HTMLElement>(null);
  useStageOff(root);
  return (
    <section id="committee" ref={root} className="sheet overflow-hidden py-[14vh]">
      <div className="wrap grid gap-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <Eyebrow n="11" className="mb-8 opacity-70">National Core Committee · 2026–27</Eyebrow>
          <Reveal as="h2" className="display t-h2">
            Run a national NGO <span className="serif text-signal">before</span> you graduate.
          </Reveal>
        </div>
        <Fade className="md:col-span-4 md:justify-self-end" delay={0.1}>
          <Btn href="/team" variant="ink">Meet the committee</Btn>
        </Fade>
      </div>

      <Marquee speed={46} className="mt-14">
        {COMMITTEE.map((m) => (
          <figure key={m.name} className="group mx-2 w-[62vw] shrink-0 sm:w-[19rem]">
            <Avatar name={m.name} img={m.img} className="aspect-[4/5] rounded-[1.5rem]" />
            <figcaption className="mt-3 flex items-baseline justify-between">
              <span className="display-soft text-xl">{m.name}</span>
              <span className="label opacity-55">{m.role}</span>
            </figcaption>
          </figure>
        ))}
      </Marquee>
    </section>
  );
}
