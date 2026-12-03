"use client";

import { useRef, type KeyboardEvent } from "react";
import clsx from "clsx";
import { PERSONAS } from "@/lib/site";
import { useShell } from "@/components/core/Shell";
import { Btn, Eyebrow, Fade, Reveal, useStageOff } from "@/components/ui";

const PLURAL: Record<string, string> = { Student: "Students", College: "Colleges", Company: "Companies", Community: "Communities" };

/**
 * Four audiences, one index. Choosing a row re-tunes the whole site (hero
 * copy, calls to action) for that visitor.
 */
export default function Audiences() {
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const { persona, setPersona } = useShell();
  useStageOff(root);

  const index = Math.max(0, PERSONAS.findIndex((p) => p.id === persona));
  const active = PERSONAS[index];

  const onKey = (e: KeyboardEvent) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + PERSONAS.length) % PERSONAS.length;
    setPersona(PERSONAS[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <section id="for-you" ref={root} className="sheet py-[14vh]">
      <div className="wrap">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <Eyebrow n="03" className="mb-6 opacity-70">Who it&apos;s for</Eyebrow>
            <Reveal as="h2" className="display t-h2">
              One movement. Four ways in.
            </Reveal>
          </div>
          <Reveal as="p" className="t-body max-w-sm text-ink/70 md:col-span-4" delay={0.1}>
            Pick the one that fits. The site remembers and points everything at what you came for.
          </Reveal>
        </div>

        <Fade className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          <div role="tablist" aria-label="Who are you?" aria-orientation="vertical" onKeyDown={onKey} className="border-t border-line-ink lg:col-span-5">
            {PERSONAS.map((p, i) => {
              const on = i === index;
              return (
                <button
                  key={p.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  type="button"
                  id={`aud-tab-${p.id}`}
                  aria-selected={on}
                  aria-controls="aud-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setPersona(p.id)}
                  className="group flex w-full items-center justify-between gap-4 border-b border-line-ink py-4 text-left lg:py-6"
                >
                  <span
                    className={clsx(
                      "display text-[clamp(1.9rem,3.6vw,3.5rem)] leading-[1.05] transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)]",
                      on ? "translate-x-0 opacity-100" : "opacity-[0.46] group-hover:translate-x-1.5 group-hover:opacity-80",
                    )}
                  >
                    {PLURAL[p.short] ?? p.short}
                  </span>
                  <span
                    aria-hidden
                    className={clsx("h-2.5 w-2.5 shrink-0 rounded-full bg-signal transition-transform duration-500 ease-[var(--ease-out-expo)]", on ? "scale-100" : "scale-0")}
                  />
                </button>
              );
            })}
          </div>

          <div
            id="aud-panel"
            role="tabpanel"
            aria-labelledby={`aud-tab-${active.id}`}
            className="rounded-card bg-ink p-7 text-bone sm:p-10 lg:col-span-7 lg:p-12"
          >
            <div key={active.id} className="flex h-full animate-[aud_0.6s_var(--ease-out-expo)_both] flex-col">
              <p className="label text-bone/55">{active.label}</p>
              <p className="display t-h3 mt-4 max-w-[18ch]">{active.headline}</p>
              <p className="t-body mt-4 max-w-[52ch] text-bone/75">{active.lead}</p>
              <ul className="mt-8 grid gap-x-8 sm:grid-cols-2">
                {active.points.map((pt) => (
                  <li key={pt} className="border-t border-white/12 py-3 text-[0.9375rem] leading-[1.45] text-bone/85">
                    {pt}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap gap-2.5 pt-8">
                <Btn href={active.primary.href} variant="signal" magnetic={false}>{active.primary.label}</Btn>
                <Btn href={active.secondary.href} variant="ghost" magnetic={false}>{active.secondary.label}</Btn>
              </div>
            </div>
          </div>
        </Fade>
      </div>
      <style>{`@keyframes aud{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){#aud-panel>div{animation:none}}`}</style>
    </section>
  );
}
