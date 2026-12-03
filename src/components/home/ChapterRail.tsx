"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { app, gsap, onReveal, registerGsap, ScrollTrigger } from "@/lib/app";

const CHAPTERS = [
  { id: "top", label: "Speak up" },
  { id: "manifesto", label: "Why we exist" },
  { id: "impact", label: "Impact" },
  { id: "for-you", label: "Who it's for" },
  { id: "programs", label: "Programmes" },
  { id: "booth", label: "The booth" },
  { id: "streak", label: "The ladder" },
  { id: "colleges", label: "Colleges" },
  { id: "partners", label: "Partners" },
  { id: "voices", label: "Voices" },
  { id: "archive", label: "Archive" },
  { id: "committee", label: "Team" },
];

/**
 * A quiet index of the story. It lives entirely inside the page gutter, so it
 * never sits on top of content, and only the tick under the pointer names its
 * chapter.
 */
export default function ChapterRail() {
  const root = useRef<HTMLElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    registerGsap();
    const triggers = CHAPTERS.map((c, i) => {
      const el = document.getElementById(c.id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) => self.isActive && setActive(i),
      });
    });
    const footer = document.querySelector("footer");
    const hide = footer
      ? ScrollTrigger.create({
          trigger: footer,
          start: "top 60%",
          onToggle: (self) => gsap.to(root.current, { autoAlpha: self.isActive ? 0 : 1, duration: 0.4 }),
        })
      : null;
    gsap.set(root.current, { autoAlpha: 0 });
    const off = onReveal(() => gsap.to(root.current, { autoAlpha: 1, duration: 1, delay: 1.2 }));
    return () => {
      off();
      triggers.forEach((t) => t?.kill());
      hide?.kill();
    };
  }, []);

  const show = (i: number, target: HTMLElement) => {
    const b = target.getBoundingClientRect();
    if (tip.current) tip.current.style.top = `${b.top + b.height / 2}px`;
    setHover(i);
  };

  return (
    <>
      <nav
        ref={root}
        aria-label="Chapters"
        className="pointer-events-none invisible fixed right-0 top-1/2 z-[60] hidden -translate-y-1/2 text-white mix-blend-difference xl:block"
      >
        <ol className="flex flex-col items-end" onMouseLeave={() => setHover(null)}>
          {CHAPTERS.map((c, i) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => app.lenis?.scrollTo(`#${c.id}`, { duration: 1.6, offset: c.id === "top" ? 0 : 2 })}
                onMouseEnter={(e) => show(i, e.currentTarget)}
                onFocus={(e) => show(i, e.currentTarget)}
                onBlur={() => setHover(null)}
                aria-label={`${c.label}, chapter ${i + 1} of ${CHAPTERS.length}`}
                aria-current={i === active ? "step" : undefined}
                className="group pointer-events-auto flex h-5 w-[calc(var(--gutter)*0.9)] items-center justify-end pr-[calc(var(--gutter)*0.3)]"
              >
                <span
                  className={clsx(
                    "block h-px bg-current transition-[width,opacity] duration-500 ease-[var(--ease-out-expo)]",
                    i === active ? "w-5 opacity-100" : "w-2.5 opacity-45 group-hover:w-4 group-hover:opacity-100",
                  )}
                />
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div
        ref={tip}
        aria-hidden
        className={clsx(
          "pointer-events-none fixed right-[calc(var(--gutter)*0.95)] z-[61] hidden -translate-y-1/2 items-center gap-2.5 rounded-md bg-ink px-3 py-1.5 text-bone shadow-[0_0_0_1px_rgba(255,255,255,0.14)] transition-opacity duration-200 xl:flex",
          hover === null ? "opacity-0" : "opacity-100",
        )}
      >
        <span className="num text-mute">{String((hover ?? 0) + 1).padStart(2, "0")}</span>
        <span className="label whitespace-nowrap">{CHAPTERS[hover ?? 0].label}</span>
      </div>
    </>
  );
}
