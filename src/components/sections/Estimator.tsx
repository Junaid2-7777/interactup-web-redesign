"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/app";
import { IMMERSION, inr, waMessage } from "@/lib/site";
import { Btn } from "@/components/ui";

/** Cohort budget estimator for the University Immersion Program. */
export default function Estimator({ compact = false }: { compact?: boolean }) {
  const [students, setStudents] = useState(40);
  const [days, setDays] = useState(2);
  const total = students * days * IMMERSION.rate;
  const out = useRef<HTMLSpanElement>(null);
  const shown = useRef({ v: total });

  useEffect(() => {
    const tween = gsap.to(shown.current, {
      v: total,
      duration: 0.8,
      ease: "expo.out",
      onUpdate: () => {
        if (out.current) out.current.textContent = inr(Math.round(shown.current.v / 100) * 100);
      },
    });
    return () => {
      tween.kill();
    };
  }, [total]);

  const message = `Hello InteractUp, we'd like a tailored proposal for the University Immersion Program.\n\nCohort: ${students} students\nDuration: ${days} days\nStarting estimate: ${inr(total)}`;

  return (
    <div id="estimate" className="rounded-[2rem] bg-ink p-6 text-bone sm:p-9">
      <div className="flex items-center justify-between">
        <span className="label text-mute">Cohort budget estimator</span>
        <span className="label text-mute">From {inr(IMMERSION.rate)} / student / day</span>
      </div>

      <div className="mt-9 space-y-9">
        <label className="block">
          <span className="flex items-baseline justify-between">
            <span className="label">Cohort size</span>
            <span className="display text-4xl">{students} <span className="label align-middle text-mute">students</span></span>
          </span>
          <input type="range" className="range mt-5" min={20} max={300} step={5} value={students} onChange={(e) => setStudents(+e.target.value)} aria-label="Cohort size" />
        </label>

        <div>
          <span className="flex items-baseline justify-between">
            <span className="label">Duration</span>
            <span className="display text-4xl">{days} <span className="label align-middle text-mute">days</span></span>
          </span>
          <div className="mt-4 grid grid-cols-6 gap-1.5" role="radiogroup" aria-label="Immersion duration in days">
            {[2, 3, 4, 5, 6, 7].map((d) => (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={days === d}
                onClick={() => setDays(d)}
                className={`label h-11 rounded-full transition-colors duration-300 ${days === d ? "bg-signal text-ink" : "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)] hover:bg-white/10"}`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-9 border-t border-line pt-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label text-mute">Estimated cohort total · starting</p>
            <p className="display mt-2 text-[clamp(2.8rem,6vw,5.2rem)] text-signal">
              <span ref={out} className="tabular-nums">{inr(total)}</span>
            </p>
            <p className="label mt-2 text-mute">{inr(days * IMMERSION.rate)} per student · all-inclusive</p>
          </div>
          <Btn href={waMessage(message)} variant="bone" cursor="Send">Request proposal</Btn>
        </div>
        {!compact && (
          <p className="t-body mt-6 max-w-lg text-bone/50">
            Final quotes scale with accommodation tier, custom technical workshops and extended Delhi-NCR industry visits.
          </p>
        )}
      </div>
    </div>
  );
}
