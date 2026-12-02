"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { app, gsap, onReveal, registerGsap, ScrollTrigger } from "@/lib/app";

const CHAPTERS = [
  { id: "top", label: "Speak up" },
  { id: "manifesto", label: "Why" },
  { id: "impact", label: "Impact" },
  { id: "for-you", label: "For you" },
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
 * A quiet index of the story, pinned to the right edge. Shows where you are,
 * and jumps anywhere. Blend-mode keeps it legible over dark and light chapters.
 */
export default function ChapterRail() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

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
    // hide once the footer takes over
    const footer = document.querySelector("footer");
    const hide = footer
      ? ScrollTrigger.create({
          trigger: footer,
          start: "top 60%",
          onToggle: (self) => gsap.to(root.current, { autoAlpha: self.isActive ? 0 : 1, duration: 0.4 }),
        })
      : null;
    gsap.set(root.current, { autoAlpha: 0, x: 20 });
    const off = onReveal(() => gsap.to(root.current, { autoAlpha: 1, x: 0, duration: 1.2, ease: "expo", delay: 1.4 }));
    return () => {
      off();
      triggers.forEach((t) => t?.kill());
      hide?.kill();
    };
  }, []);

  return (
    <nav
      ref={root}
      aria-label="Chapters"
      className="group/rail invisible fixed right-[calc(var(--gutter)*0.45)] top-1/2 z-[60] hidden -translate-y-1/2 text-white mix-blend-difference xl:block"
    >
      <ol className="flex flex-col items-end">
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => app.lenis?.scrollTo(`#${c.id}`, { duration: 1.6, offset: c.id === "top" ? 0 : 2 })}
              aria-current={i === active ? "step" : undefined}
              className="group flex h-[1.15rem] items-center justify-end gap-3"
            >
              <span
                className={clsx(
                  "label translate-x-2 whitespace-nowrap text-[0.6rem] opacity-0 transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] group-hover/rail:translate-x-0",
                  i === active ? "group-hover/rail:opacity-100" : "group-hover/rail:opacity-45 group-hover:!opacity-100",
                )}
              >
                {String(i + 1).padStart(2, "0")} {c.label}
              </span>
              <span
                className={clsx(
                  "block h-px bg-current transition-[width,opacity] duration-500 ease-[var(--ease-out-expo)]",
                  i === active ? "w-7 opacity-100" : "w-3 opacity-40 group-hover:w-5 group-hover:opacity-80",
                )}
              />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
